import { useEffect, useMemo, useState } from "react";
import { BehaviorSubject, distinctUntilChanged, map, Observable, of, shareReplay, switchMap } from "rxjs";
import { MarkerImage, useTranslate } from "@apparatus";
import { GeoJson, ParsingResultWithError, useObservableState, useSubjectState } from "@tinker-chest";
import { millisecondsToDurationParts } from "@ui";
import type { RouteTimes } from "../model";
import { Animatrix } from "./animatrix";
import { AnimatrixTranslationKey, PlaybackPacing } from "./model";

const formatRecordingTime = (milliseconds: number): string => {
    const { minutes, seconds } = millisecondsToDurationParts(milliseconds);
    return `${minutes}min ${String(seconds).padStart(2, '0')}s`;
};

export const getDisplayedImageCount$ = <T>(images$: Observable<MarkerImage<T>[]>) => images$.pipe(
    map((images) => images.reduce((count, image) => count + Number(image.distanceFraction !== undefined), 0)),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
);

const mercatorY = (latitude: number) => {
    const radians = Math.max(-85.051129, Math.min(85.051129, latitude)) * Math.PI / 180;
    return Math.asinh(Math.tan(radians)) / (2 * Math.PI);
};

const getProjectedRouteLength = (route: GeoJson) => route.features.reduce((length, feature, index) => {
    if (index === 0) {
        return length;
    }
    const [longitude, latitude] = feature.geometry.coordinates;
    const [previousLongitude, previousLatitude] = route.features[index - 1].geometry.coordinates;
    const deltaLongitude = Math.abs(longitude - previousLongitude) % 360;
    return length + Math.hypot(Math.min(deltaLongitude, 360 - deltaLongitude) / 360, mercatorY(latitude) - mercatorY(previousLatitude));
}, 0);

export const getPlaybackSpeed = (
    pacing: PlaybackPacing,
    playbackDuration: number,
    recordedDuration: number,
    projectedRouteLength: number,
    zoom: number,
) => pacing === 'timeline'
    ? recordedDuration / playbackDuration
    : projectedRouteLength * 512 * 2 ** zoom / (playbackDuration / 1000);

export const usePlaybackSpeed = (
    animatrix: Animatrix,
    data$: BehaviorSubject<ParsingResultWithError>,
    routeTimes$: BehaviorSubject<RouteTimes | null>,
    zoom$: BehaviorSubject<number>,
) => {
    const [{ geojson }] = useSubjectState(data$);
    const [routeTimes] = useSubjectState(routeTimes$);
    const playback$ = useMemo(() => animatrix.controls$.pipe(
        switchMap(({ playbackPacing, routePlaybackDuration, followCurrentPoint, cameraZoom }) => {
            const zoomSource$ = playbackPacing === 'distance' && !followCurrentPoint ? zoom$ : of(cameraZoom);
            return zoomSource$.pipe(map((playbackZoom) => ({ playbackPacing, routePlaybackDuration, playbackZoom })));
        }),
    ), [animatrix, zoom$]);
    const playback = useObservableState(playback$, undefined);
    const translate = useTranslate();
    if (!playback || !geojson || !routeTimes || playback.routePlaybackDuration <= 0) {
        return undefined;
    }
    const { playbackPacing, routePlaybackDuration, playbackZoom } = playback;
    const isTimeline = playbackPacing === 'timeline';
    const projectedRouteLength = isTimeline ? 0 : getProjectedRouteLength(geojson);
    const speedAtOneSecond = getPlaybackSpeed(playbackPacing, 1_000, routeTimes.duration, projectedRouteLength, playbackZoom);
    if (!Number.isFinite(speedAtOneSecond) || speedAtOneSecond <= 0) {
        return undefined;
    }
    const value = speedAtOneSecond / (routePlaybackDuration / 1000);
    const displayValue = isTimeline && value < 10
        ? Number(value < 0.05 ? value.toPrecision(1) : value.toFixed(1))
        : Math.round(value);
    return {
        value,
        displayValue,
        min: Number.MIN_VALUE,
        max: speedAtOneSecond / (Animatrix.routePlaybackDurationRange[0] / 1000),
        unit: isTimeline ? '×' : 'px/s',
        onChange: (requestedSpeed: number) => {
            if (Number.isFinite(requestedSpeed) && requestedSpeed > 0) {
                getRecordingDurationInput(animatrix, 'routePlaybackDuration', routePlaybackDuration).onChange(speedAtOneSecond / requestedSpeed);
            }
        },
        hint: translate({
            n: animatrix.namespace,
            t: isTimeline ? AnimatrixTranslationKey.TimelinePlaybackSpeed : AnimatrixTranslationKey.ConstantPlaybackSpeed,
            p: { speed: displayValue.toLocaleString(undefined, { maximumSignificantDigits: 21 }) },
        }),
    };
};

export type PlaybackSpeed = ReturnType<typeof usePlaybackSpeed>;

export const useRecordingTiming = (
    animatrix: Animatrix,
    displayedImageCount$: Observable<number>,
) => {
    const [animationControls] = useSubjectState(animatrix.controls$);
    const [displayedImageCount, setDisplayedImageCount] = useState<number>();
    useEffect(() => {
        const subscription = displayedImageCount$.subscribe(setDisplayedImageCount);
        return () => subscription.unsubscribe();
    }, [displayedImageCount$]);
    const totalRecordingDuration = displayedImageCount !== undefined
        ? animationControls.routePlaybackDuration + displayedImageCount * animationControls.displayImageDuration
        : undefined;
    return {
        animationControls,
        displayedImageCount,
        totalRecordingDuration,
        formattedTotal: totalRecordingDuration === undefined ? '–' : formatRecordingTime(totalRecordingDuration),
    };
};

const recordingDurationRanges = {
    routePlaybackDuration: Animatrix.routePlaybackDurationRange,
    displayImageDuration: Animatrix.displayImageDurationRange,
};

export const getRecordingDurationInput = (
    animatrix: Animatrix,
    field: keyof typeof recordingDurationRanges,
    milliseconds: number,
) => {
    const [min, max] = recordingDurationRanges[field];
    return {
        value: milliseconds / 1000,
        displayValue: Math.round(milliseconds / 1000),
        step: 1,
        min: min / 1000,
        max: Number.isFinite(max) ? max / 1000 : undefined,
        onChange: (seconds: number) => {
            const nextDuration = Math.round(seconds * 1000);
            if (Number.isFinite(nextDuration)) {
                const controls = animatrix.controls$.value;
                animatrix.controls$.next({ ...controls, [field]: Math.max(min, Math.min(max, nextDuration)) });
            }
        },
    };
};
