import { BehaviorSubject } from "rxjs";
import { parsers, FileToGeoJSONParser, ChronoLens, MarkerImage } from "@apparatus";
import { GeoJson, getExifTimeEpoch, ParsingResultWithError } from "@tinker-chest";
import { RouteStoryGear } from "./route-story-gear";
import { RouteStoryFile, TrackImportChoice } from "./model";
import { getImageRoutePlacement } from "./tinkers/player";
import { getTrackStitchPlan, getTrackTimeRange, stitchTracks } from "./tinkers/track-stitch";

const IMAGE_PLACEMENT_BATCH_MS = 8;

export class FileOperator<TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData> {
    private gear: RouteStoryGear<TMap, TChronoLens, TFile, TImageData>;
    private nextImageId = 0;
    public isLoading$ = new BehaviorSubject(false);
    public pendingTrack$ = new BehaviorSubject<{
        current: GeoJson;
        incoming: ParsingResultWithError & { geojson: GeoJson };
        stitch: ReturnType<typeof getTrackStitchPlan>;
    } | null>(null);

    public constructor(
        gear: RouteStoryGear<TMap, TChronoLens, TFile, TImageData>,
    ) {
        this.gear = gear;
    }

    public onError = (error: Error) => {
        const id = 'file-upload';
        this.gear.apparatus.signaliumBureau.addNotice({
            id,
            type: 'glitch',
            text: 'File upload failed',
            error,
        });
    };

    public uploadFile = async (files: TFile[], map: TMap | undefined, kind?: 'track' | 'image') => {
        if (!files.length || this.isLoading$.value || this.pendingTrack$.value) {
            return;
        }
        try {
            this.isLoading$.next(true);
            let currentGeojson: GeoJson | undefined = this.gear.data$.value.geojson;
            let geojsonFile: TFile | undefined = undefined;
            const imageFiles: TFile[] = [];
            const geoExtensions = [...parsers.values()].flatMap((p) => p.acceptedFileExtensions);

            for (const file of files) {
                if (!file.name) {
                    continue;
                }
                if (kind !== 'track' && (file.type?.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name))) {
                    imageFiles.push(file);
                } else if (kind !== 'image' && geoExtensions.some((ext) => file.name!.toLowerCase().endsWith(ext))) {
                    geojsonFile = file;
                } else {
                    this.onError(new Error(`Unsupported file: ${file.name}`));
                }
            }

            if (geojsonFile) {
                const text = await this.gear.fileToText(geojsonFile);
                const result = await parsers
                    .get(FileToGeoJSONParser.getFileExtension(geojsonFile.name!.toLowerCase()))
                    ?.parse(text);
                const geojson = result?.geojson;
                const incomingTimes = geojson && getTrackTimeRange(geojson);
                if (!result || !geojson || result.error || !incomingTimes) {
                    throw result?.error ?? new Error('The track must contain valid, chronological timestamps.');
                }
                if (currentGeojson) {
                    this.pendingTrack$.next({
                        current: currentGeojson,
                        incoming: { ...result, geojson },
                        stitch: this.gear.routeSource === 'manual' ? null : getTrackStitchPlan(currentGeojson, geojson, incomingTimes),
                    });
                } else {
                    await this.applyTrack(result, map);
                    currentGeojson = geojson;
                }
            }

            if (currentGeojson && currentGeojson.features.length < 2) {
                return;
            }
            for (const file of imageFiles) {
                const imageId = this.nextImageId++;
                const { images$ } = this.gear;
                images$.next([...images$.value, { id: imageId, name: file.name!, progress: 0 }]);
                try {
                    await this.gear.readImage(file, imageId, currentGeojson);
                } catch (error) {
                    this.updateImageError(imageId, error instanceof Error ? error.message : String(error));
                    this.onError(error instanceof Error ? error : new Error(String(error)));
                }
            }
        } catch (err) {
            this.onError(err as Error);
        } finally {
            this.isLoading$.next(false);
        }
    };

    private applyTrack = async (result: ParsingResultWithError, map: TMap | undefined) => {
        await this.gear.setImportedTrack(result);
        if (map !== undefined) {
            this.gear.fitBoundsHandler(map, result.boundingBox);
        }
        await this.restoreImagePlacement();
    };

    public resolveTrack = async (choice: TrackImportChoice, map: TMap) => {
        const pending = this.pendingTrack$.value;
        this.pendingTrack$.next(null);
        const current = this.gear.data$.value;
        if (!pending || pending.current !== current.geojson || choice === 'cancel') {
            return;
        }
        this.isLoading$.next(true);
        try {
            if (choice === 'replace') {
                await this.applyTrack(pending.incoming, map);
            } else if (pending.stitch) {
                await this.applyTrack({ ...current, ...stitchTracks(pending.current, pending.incoming.geojson, pending.stitch) }, map);
            }
        } catch (error) {
            this.onError(error instanceof Error ? error : new Error(String(error)));
        } finally {
            this.isLoading$.next(false);
        }
    };

    public restoreImagePlacement = async () => {
        const { data$, routeTimes$, routeGeometryData$, images$ } = this.gear;
        const { geojson } = data$.value;
        if (!geojson || geojson.features.length < 2) {
            return;
        }
        const routeTimes = routeTimes$.value;
        const routeGeometry = routeGeometryData$.value;
        const loadedImages = images$.value.filter((image) => image.data);
        const placements = new Map<MarkerImage<TImageData>, number | undefined>();
        let batchDeadline = 0;
        for (const image of loadedImages) {
            if (Date.now() >= batchDeadline) {
                await new Promise<void>((resolve) => setTimeout(resolve, 0));
                if (data$.value.geojson !== geojson) {
                    return;
                }
                batchDeadline = Date.now() + IMAGE_PLACEMENT_BATCH_MS;
            }
            const placement = getImageRoutePlacement(image.lngLat, getExifTimeEpoch(image.exif), geojson, routeTimes, routeGeometry);
            placements.set(image, placement?.distanceFraction);
        }
        if (placements.size) {
            images$.next(images$.value.map((image) => placements.has(image) ? { ...image, distanceFraction: placements.get(image) } : image));
        }
    };

    public updateImageProgress = (imageId: number, progress: number) =>
        this.updateImage(imageId, { progress: Math.round(progress) });

    public updateImageError = (imageId: number, message = 'Cannot read file') =>
        this.updateImage(imageId, { error: message });

    private updateImage = (imageId: number, update: { progress?: number; error?: string }) => {
        const current = this.gear.images$.value;
        const index = current.findIndex((image) => image.id === imageId);
        if (index < 0) {
            return;
        }
        const nextImages = current.slice();
        nextImages[index] = { ...current[index], ...update };
        this.gear.images$.next(nextImages);
    }
}
