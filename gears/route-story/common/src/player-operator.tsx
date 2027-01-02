import { BehaviorSubject, combineLatest, distinctUntilChanged, first, map } from "rxjs";
import { SurveillanceState, LoadedImageData, ChronoLens } from "@apparatus";
import { getRoutePose, getRouteSourceData, getRouteTimelinePositionForDistanceFraction } from "./tinkers";
import { getImageIconSize, FULL_SIZE_IMAGE_SIZE, THUMBNAIL_IMAGE_SIZE } from "./tinkers/images";
import { RouteStoryGear } from "./route-story-gear";
import { IMAGE_ANIMATION_DURATION } from "./layer-specification";
import { RouteStoryFile, RouteStoryProps, RouteStoryState } from "./model";
import { ColorVariant } from "@ui";

export class PlayerOperator<TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData> {
    private gear: RouteStoryGear<TMap, TChronoLens, TFile, TImageData>;
    private heading: number | undefined;
    private headingRouteGeometryData: object | undefined;

    public isLoading$ = new BehaviorSubject(false);
    public readonly playbackBlocked$;

    public currentHeading = () => {
        const { data$, routeTimes$, routeGeometryData$, progressMs$, apparatus } = this.gear;
        const { geojson } = data$.value;
        const times = routeTimes$.value;
        const geometry = routeGeometryData$.value;

        if (apparatus.chronoLens.isPlaying$.value && this.heading !== undefined && this.headingRouteGeometryData === geometry) {
            return this.heading;
        }

        return geojson && times && geometry
            ? getRoutePose(geojson, times.startTimeEpoch + progressMs$.value, geometry).heading
            : 0;
    };

    public constructor(
        gear: RouteStoryGear<TMap, TChronoLens, TFile, TImageData>,
    ) {
        this.gear = gear;
        this.playbackBlocked$ = combineLatest([gear.manualRoute.editTool$, gear.manualRoute.draft$]).pipe(
            map(() => this.playbackBlocked),
            distinctUntilChanged(),
        );
    }

    public get playbackBlocked(): boolean {
        const { editTool$, draft$ } = this.gear.manualRoute;

        return editTool$.value !== null || draft$.value.points.length === 1;
    }

    public getBlinkingColor = (surveillanceState: SurveillanceState): ColorVariant => {
        return surveillanceState === SurveillanceState.InProgress ? 'glitch' : 'neutral';
    }

    public onDestroy = () => {
        this.gear.apparatus.chronoLens.destroyRecording();
        this.onStop();
    };

    public onPlay = () => {
        if (this.playbackBlocked) {
            return;
        }
        const isPlaying = this.gear.apparatus.chronoLens.isPlaying$.value;
        if (!isPlaying) {
            this.resetIfAtEnd();
        }
        this.gear.apparatus.chronoLens.isPlaying$.next(!isPlaying);
    };

    public onStart = () => {
        if (this.playbackBlocked) {
            return;
        }
        this.resetIfAtEnd();
        const nextState = SurveillanceState.InProgress;
        const { chronoLens, cartomancer, toolsStation } = this.gear.apparatus;
        chronoLens.isPlaying$.next(true);
        chronoLens.surveillanceState$.next(nextState);
        cartomancer.mapBorder$.next({ color: this.getBlinkingColor(nextState), animation: "blinking" });
        toolsStation.addTopBarTool(this.gear.recTopBarToolId, this.gear.wrapProps<RouteStoryProps<TMap, TChronoLens, TFile, TImageData>, {}>(this.gear.topBarChipComponent, this.gear.getProps()));
        chronoLens.surveillanceState$.pipe(first((state) => state === SurveillanceState.Stopped)).subscribe(() => {
            cartomancer.mapBorder$.next(null);
            toolsStation.removeTopBarTool(this.gear.recTopBarToolId);
        });
    };

    private resetIfAtEnd = () => {
        const routeTimes = this.gear.routeTimes$.value;

        if (routeTimes && this.gear.progressMs$.value >= routeTimes.duration) {
            this.gear.progressMs$.next(0);
            this.heading = undefined;
        }
    };

    public onStop = () => {
        const chronoLens = this.gear.apparatus.chronoLens;
        chronoLens.isPlaying$.next(false);

        if (chronoLens.surveillanceState$.value !== SurveillanceState.Stopped) {
            chronoLens.surveillanceState$.next(SurveillanceState.Stopped);
        }
    };

    public onPause = () => {
        this.gear.apparatus.chronoLens.surveillanceState$.next(SurveillanceState.Paused);
        this.gear.apparatus.cartomancer.mapBorder$.next({ color: "neutral", animation: "blinking" });
    };

    public onResume = () => {
        this.gear.apparatus.chronoLens.surveillanceState$.next(SurveillanceState.InProgress);
        this.gear.apparatus.cartomancer.mapBorder$.next({ color: "glitch", animation: "blinking" });
    };

    public stopForRouteChange = () => {
        const chronoLens = this.gear.apparatus.chronoLens;

        if (chronoLens.isPlaying$.value || chronoLens.surveillanceState$.value !== SurveillanceState.Stopped) {
            this.onStop();
        }

        this.cleanupAnimateRoute();
        this.heading = undefined;
        this.headingRouteGeometryData = undefined;
    };

    public seekSlider = (
        value: number,
        updateLayer?: (
            line: GeoJSON.GeoJSON,
            currentPoint: GeoJSON.Feature<GeoJSON.Point>,
            state: RouteStoryState,
        ) => void,
    ) => {
        const routeTimes = this.gear.routeTimes$.value;

        if (!routeTimes || !Number.isFinite(value)) {
            return;
        }

        const { geojson } = this.gear.data$.value;
        const routeGeometryData = this.gear.routeGeometryData$.value;
        const progressMs = this.gear.animatrix.controls$.value.playbackPacing === 'distance' && geojson && routeGeometryData
            ? getRouteTimelinePositionForDistanceFraction(geojson, routeGeometryData, routeTimes.startTimeEpoch, value / Math.max(routeGeometryData.totalDistanceMeters, 1))
            : value;

        if (this.gear.apparatus.chronoLens.isPlaying$.value) {
            this.gear.apparatus.chronoLens.isPlaying$.next(false);
        }

        this.gear.progressMs$.next(progressMs);

        if (geojson && routeGeometryData) {
            if (this.headingRouteGeometryData !== routeGeometryData) {
                this.heading = undefined;
                this.headingRouteGeometryData = routeGeometryData;
            }

            const { currentPoint, line } = getRouteSourceData(
                this.gear.state$.value,
                geojson,
                routeTimes.startTimeEpoch,
                progressMs,
                routeGeometryData,
            );
            const rawHeading = currentPoint.properties?.heading;

            if (typeof rawHeading === 'number') {
                this.heading = unwrapHeading(this.heading, rawHeading);
                currentPoint.properties = { ...currentPoint.properties, heading: this.heading };
            }

            updateLayer?.(line, currentPoint, this.gear.state$.value);
        }
        if (this.gear.apparatus.chronoLens.isPlaying$.value) {
            setTimeout(() => this.gear.apparatus.chronoLens.isPlaying$.next(true), 0);
        }
    };

    private animation: number | undefined;
    private displayImageTimeout: Timer | undefined;
    private endOfRouteTimeout: Timer | undefined;

    public animateRoute = (
        loadedImages: LoadedImageData<TImageData>[],
        onUpdateLayer: (currentPoint: GeoJSON.Feature<GeoJSON.Point>, lines: GeoJSON.GeoJSON) => void,
        onUpdateMapCamera: (position: GeoJSON.Position, bearing: number) => void,
    ) => {
        const isPlaying = this.gear.apparatus.chronoLens.isPlaying$.value;
        const geojson = this.gear.data$.value.geojson;
        const routeTimes = this.gear.routeTimes$.value;

        if (!isPlaying || !geojson || !routeTimes) {
            return;
        }

        const routeGeometryData = this.gear.routeGeometryData$.value;

        if (!routeGeometryData) {
            return;
        }

        if (this.headingRouteGeometryData !== routeGeometryData) {
            this.heading = undefined;
            this.headingRouteGeometryData = routeGeometryData;
        }

        const { startTimeEpoch } = routeTimes;
        const routeDuration = routeTimes.duration;
        const sortedImageFeatures = [...loadedImages].sort((a, b) => a.distanceFraction - b.distanceFraction);
        const nextImageTimes = sortedImageFeatures.map((image) =>
            getRouteTimelinePositionForDistanceFraction(
                geojson,
                routeGeometryData,
                startTimeEpoch,
                image.distanceFraction,
            )
        );
        let last = performance.now();
        let currentProgressMs = this.gear.progressMs$.value;
        const initialRouteDistanceFraction = getRouteSourceData(
            this.gear.state$.value,
            geojson,
            startTimeEpoch,
            currentProgressMs,
            routeGeometryData,
        ).routeDistanceFraction;
        let routePlaybackFraction = this.gear.animatrix.controls$.value.playbackPacing === 'distance'
            ? initialRouteDistanceFraction
            : currentProgressMs / routeDuration;
        let nextImageIndex = nextImageTimes.findIndex((time) => time >= currentProgressMs);

        const animate = () => {
            const {
                routePlaybackDuration,
                playbackPacing,
                displayImageDuration,
                cameraTrackingEnabled,
                cameraBearing,
                easeDuration,
                rotateCameraWithRoute,
            } = this.gear.animatrix.liveControls;

            const now = performance.now();
            const dt = now - last;

            last = now;
            routePlaybackFraction = Math.min(1, routePlaybackFraction + dt / routePlaybackDuration);
            currentProgressMs = playbackPacing === 'distance'
                ? getRouteTimelinePositionForDistanceFraction(geojson, routeGeometryData, startTimeEpoch, routePlaybackFraction)
                : routePlaybackFraction * routeDuration;
            const nextImage: LoadedImageData<TImageData> | undefined = sortedImageFeatures[nextImageIndex];
            const nextImageTime = nextImageIndex >= 0 ? nextImageTimes[nextImageIndex] : null;
            const { currentPoint, line, heading: rawHeading } = getRouteSourceData(this.gear.state$.value, geojson, startTimeEpoch, currentProgressMs, routeGeometryData);
            this.heading = easeHeading(this.heading, rawHeading, dt, easeDuration);
            currentPoint.properties = { ...currentPoint.properties, heading: this.heading };

            onUpdateLayer(currentPoint, line);

            const bearing = cameraBearing + (rotateCameraWithRoute ? this.heading : 0);

            if (this.animation !== undefined && nextImage && nextImageTime !== null && nextImageTime <= currentProgressMs) {
                nextImageIndex = nextImageIndex + 1;
                cancelAnimationFrame(this.animation);

                if (cameraTrackingEnabled) {
                    onUpdateMapCamera(currentPoint.geometry.coordinates, bearing);
                }

                const showImage = () => {
                    this.gear.animatrix.displayImageId$.next(nextImage.id);
                    this.displayImageTimeout = setTimeout(() => {
                        last = performance.now();
                        this.gear.animatrix.displayImageId$.next(null);
                        this.animation = requestAnimationFrame(animate);
                    }, displayImageDuration);
                };

                if (cameraTrackingEnabled && easeDuration > 0) {
                    this.displayImageTimeout = setTimeout(showImage, easeDuration);
                } else {
                    showImage();
                }

                return;
            }

            if (routePlaybackFraction >= 1) {
                this.gear.progressMs$.next(routeDuration);
                this.handleRouteEnd();

                return;
            }

            if (cameraTrackingEnabled) {
                onUpdateMapCamera(currentPoint.geometry.coordinates, bearing);
            }

            // TODO: Calculate % of geometry done based on current progressMs and update paint property line gradient instead of all data.
            this.gear.progressMs$.next(currentProgressMs);
            this.animation = requestAnimationFrame(animate);
        };

        this.animation = requestAnimationFrame(animate);
    };

    public cleanupAnimateRoute = () => {
        clearTimeout(this.displayImageTimeout);
        clearTimeout(this.endOfRouteTimeout);
        this.gear.animatrix.displayImageId$.next(null);

        if (this.animation !== undefined) {
            cancelAnimationFrame(this.animation);
            this.animation = undefined;
        }
    };

    private handleRouteEnd = () => {
        if (this.animation !== undefined) {
            cancelAnimationFrame(this.animation);
            this.animation = undefined;
        }

        this.gear.animatrix.displayImageId$.next(null);

        if (this.gear.animatrix.controls$.value.panToWholeRouteAtEnd) {
            const map = this.gear.apparatus.cartomancer.map;
            if (map) {
                this.gear.fitBoundsHandler(map, this.gear.data$.value.boundingBox);
            }
        }

        const { displayImageDuration } = this.gear.animatrix.controls$.value;
        this.endOfRouteTimeout = setTimeout(() => {
            this.onStop();
        }, displayImageDuration);
    };

    private easeInOut(t: number) {
        return t < 0.5
            ? 2 * t * t
            : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    private animateIconSize = (
        from: number,
        to: number,
        updateIconSize: (value: number) => void,
    ): void => {
        const start = performance.now();

        const frame = () => {
            const progress = Math.min((performance.now() - start) / IMAGE_ANIMATION_DURATION, 1);
            const value = from + (to - from) * this.easeInOut(progress);

            updateIconSize(value);

            if (progress < 1) {
                requestAnimationFrame(frame);
            }
        };

        requestAnimationFrame(frame);
    };

    private inDisplayImageTimeout: Timer | undefined;

    public animateDisplayImage = (
        mapSize: {
            width: number;
            height: number;
            devicePixelRatio?: number;
        },
        updateIconSize: (value: number) => void,
    ) => {
        const { width, height, devicePixelRatio = 1 } = mapSize;
        const from = getImageIconSize(FULL_SIZE_IMAGE_SIZE, THUMBNAIL_IMAGE_SIZE);
        const to = getImageIconSize(FULL_SIZE_IMAGE_SIZE, Math.min(width / devicePixelRatio, height / devicePixelRatio));
        this.animateIconSize(from, to, updateIconSize);
        const animationControls = this.gear.animatrix.controls$.value;
        this.inDisplayImageTimeout = setTimeout(() => this.animateIconSize(to, from, updateIconSize), animationControls.displayImageDuration - IMAGE_ANIMATION_DURATION)
    };

    public cleanupAnimateDisplayImage = (updateIconSize: (value: number) => void) => {
        clearTimeout(this.inDisplayImageTimeout);
        updateIconSize(getImageIconSize(FULL_SIZE_IMAGE_SIZE, THUMBNAIL_IMAGE_SIZE));
    };
};

export const unwrapHeading = (current: number | undefined, target: number): number =>
    current === undefined ? target : current + ((((target - current) % 360) + 540) % 360 - 180);

export const easeHeading = (current: number | undefined, target: number, frameTime: number, duration: number): number => {
    const unwrappedTarget = unwrapHeading(current, target);

    return current === undefined || duration <= 0
        ? unwrappedTarget
        : current + (unwrappedTarget - current) * Math.min(frameTime / duration, 1);
};
