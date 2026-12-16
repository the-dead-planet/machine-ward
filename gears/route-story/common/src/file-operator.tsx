import { BehaviorSubject } from "rxjs";
import { parsers, FileToGeoJSONParser, ChronoLens, MarkerImage } from "@apparatus";
import { GeoJson, getExifTimeEpoch, ParsingResultWithError } from "@tinker-chest";
import { RouteStoryGear } from "./route-story-gear";
import { RouteStoryFile } from "./model";
import { getImageRoutePlacement } from "./tinkers/player";

const IMAGE_PLACEMENT_BATCH_MS = 8;

const readTrackTimes = ({ features }: GeoJson) => {
    const times = features.map(({ properties }) => Date.parse(properties.time));
    return times.length && times.every((time, index) => Number.isFinite(time) && (!index || time >= times[index - 1])) ? times : null;
};

export const getTrackStitch = (current: GeoJson, incoming: GeoJson) => {
    const currentTimes = readTrackTimes(current);
    const incomingTimes = readTrackTimes(incoming);
    if (!currentTimes || !incomingTimes) {
        return null;
    }
    const join = (first: GeoJson, second: GeoJson, end: number, start: number, incomingFirst: boolean) => {
        const before = first.features.at(-1)!.geometry.coordinates;
        const after = second.features[0].geometry.coordinates;
        const samePlace = before[0] === after[0] && before[1] === after[1];
        if (end > start || (end === start && !samePlace)) {
            return null;
        }
        const features = [...first.features, ...second.features.slice(end === start ? 1 : 0)]
            .map((point, id) => ({ ...point, id, properties: { ...point.properties, id } }));
        return { features, incomingFirst };
    };
    return join(current, incoming, currentTimes.at(-1)!, incomingTimes[0], false)
        ?? join(incoming, current, incomingTimes.at(-1)!, currentTimes[0], true);
};

export class FileOperator<TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData> {
    private gear: RouteStoryGear<TMap, TChronoLens, TFile, TImageData>;
    private nextImageId = 0;
    public isLoading$ = new BehaviorSubject(false);
    public pendingTrack$ = new BehaviorSubject<{
        current: GeoJson;
        incoming: ParsingResultWithError & { geojson: GeoJson };
        stitch: ReturnType<typeof getTrackStitch>;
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
                if (!result || !geojson || result.error || !readTrackTimes(geojson)) {
                    throw result?.error ?? new Error('The track must contain valid, chronological timestamps.');
                }
                if (currentGeojson) {
                    this.pendingTrack$.next({ current: currentGeojson, incoming: { ...result, geojson }, stitch: getTrackStitch(currentGeojson, geojson) });
                } else {
                    await this.applyTrack(result, map);
                    currentGeojson = geojson;
                }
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
        this.gear.data$.next(result);
        if (map !== undefined) {
            this.gear.fitBoundsHandler(map, result.boundingBox);
        }
        await this.restoreImagePlacement();
    };

    public resolveTrack = async (choice: 'stitch' | 'replace' | 'cancel', map: TMap) => {
        const pending = this.pendingTrack$.value;
        this.pendingTrack$.next(null);
        const current = this.gear.data$.value;
        if (!pending || pending.current !== current.geojson || choice === 'cancel') {
            return;
        }
        try {
            if (choice === 'replace') {
                await this.applyTrack(pending.incoming, map);
            } else if (pending.stitch) {
                const { features } = pending.stitch;
                const bounds: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
                for (const { geometry: { coordinates: [longitude, latitude] } } of features) {
                    bounds[0] = Math.min(bounds[0], longitude);
                    bounds[1] = Math.min(bounds[1], latitude);
                    bounds[2] = Math.max(bounds[2], longitude);
                    bounds[3] = Math.max(bounds[3], latitude);
                }
                await this.applyTrack({ ...current, geojson: { type: 'FeatureCollection', features }, boundingBox: bounds }, map);
            }
        } catch (error) {
            this.onError(error instanceof Error ? error : new Error(String(error)));
        }
    };

    public restoreImagePlacement = async () => {
        const { data$, routeTimes$, routeGeometryData$, images$ } = this.gear;
        const { geojson } = data$.value;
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
