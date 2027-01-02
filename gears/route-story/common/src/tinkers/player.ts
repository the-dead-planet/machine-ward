import { clampZeroOne, formatTimeMsAsStandard, GeoJson, LngLat } from "@tinker-chest";
import { PlaybackPacing } from "../animatrix";
import { RoutePositionReadoutValues, RouteTimes } from "../model";
import { getRouteLngLatAtDistanceFraction, getRoutePlacement, getRouteSplitIndex, RouteGeometryData, RoutePlacement } from "./source-layers";

export const getPlayerSliderStep = (playbackPacing: PlaybackPacing): number => playbackPacing === 'distance' ? 1 : 1000;

/**
 * Current progress as percentage of total duration.
 * @returns Value between 0 and 100.
 */
export const getProgressPercentage = (progressMs: number, routeTimes?: RouteTimes | null): number => {
    if (!routeTimes) {
        return 0;
    }
    return (progressMs / routeTimes.duration * 100);
};

export const getRouteDistanceFraction = (
    progressMs: number,
    geojson?: GeoJson,
    routeTimes?: RouteTimes | null,
    routeGeometryData?: RouteGeometryData | null,
): number => {
    if (!geojson || !routeTimes || !routeGeometryData) {
        return 0;
    }
    const currentTime = routeTimes.startTimeEpoch + progressMs;
    const followingIndex = getRouteSplitIndex(geojson, currentTime);
    if (followingIndex === geojson.features.length) {
        return 1;
    }
    if (followingIndex === 0) {
        return 0;
    }
    const previousIndex = followingIndex - 1;
    const previousTime = new Date(geojson.features[previousIndex].properties.time).valueOf();
    const followingTime = new Date(geojson.features[followingIndex].properties.time).valueOf();
    const fraction = (currentTime - previousTime) / (followingTime - previousTime);
    const previousDistance = routeGeometryData.lookup[previousIndex].lineProgress;
    const followingDistance = routeGeometryData.lookup[followingIndex].lineProgress;

    return previousDistance + (followingDistance - previousDistance) * fraction;
};

export const getRoutePlacementAtPercent = (
    positionPercent: number,
    geojson: GeoJson | undefined,
    routeTimes: RouteTimes | null,
    routeGeometryData: RouteGeometryData | null,
    playbackPacing: PlaybackPacing,
): RoutePlacement | null => {
    if (!geojson || !routeTimes || !routeGeometryData) {
        return null;
    }
    const percent = clampZeroOne(positionPercent / 100);
    const distanceFraction = playbackPacing === 'distance'
        ? percent
        : getRouteDistanceFraction(percent * routeTimes.duration, geojson, routeTimes, routeGeometryData);

    return {
        distanceFraction,
        lngLat: getRouteLngLatAtDistanceFraction(geojson, routeGeometryData, distanceFraction),
    };
};

export const formatCurrentTimestamp = (progressMs: number, progressPercentage: number): string => {
    return `${formatTimeMsAsStandard(progressMs)} (${progressPercentage.toFixed(0)}%)`;
};

export const ROUTE_READOUT_SEPARATOR = " · ";

export const formatRoutePositionReadout = ({ elapsed, distance, timestamp }: RoutePositionReadoutValues): string =>
    [elapsed, distance, timestamp].filter(Boolean).join(ROUTE_READOUT_SEPARATOR);

export const getImageRoutePlacement = (
    lngLat: LngLat | undefined,
    photoTime: number | undefined,
    geojson: GeoJson | undefined,
    routeTimes: RouteTimes | null,
    routeGeometryData: RouteGeometryData | null,
): RoutePlacement | null => {
    const firstPoint = geojson?.features[0];
    if (!firstPoint) {
        return null;
    }
    const timeHint = routeTimes?.generated ? undefined : photoTime;
    if (lngLat && routeGeometryData) {
        return getRoutePlacement(lngLat, geojson, routeGeometryData, timeHint);
    }
    if (routeTimes && routeTimes.duration > 0 && timeHint !== undefined &&
        timeHint >= routeTimes.startTimeEpoch && timeHint <= routeTimes.endTimeEpoch) {
        const progressPercent = getProgressPercentage(timeHint - routeTimes.startTimeEpoch, routeTimes);
        const placement = getRoutePlacementAtPercent(progressPercent, geojson, routeTimes, routeGeometryData, 'timeline');
        if (placement) {
            return placement;
        }
    }
    const [lng, lat] = firstPoint.geometry.coordinates;
    return { lngLat: { lng, lat }, distanceFraction: 0 };
};
