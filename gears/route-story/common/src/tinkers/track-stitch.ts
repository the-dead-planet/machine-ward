import { GeoJson } from "@tinker-chest";

type TrackTimeRange = { start: number; end: number };
type TrackStitchPlan = { incomingFirst: boolean; sharedEndpoint: boolean };

export const getTrackTimeRange = ({ features }: GeoJson): TrackTimeRange | null => {
    const start = Date.parse(features[0]?.properties.time ?? '');
    if (!Number.isFinite(start)) {
        return null;
    }

    let end = start;
    for (let index = 1; index < features.length; index++) {
        const time = Date.parse(features[index].properties.time);
        if (!Number.isFinite(time) || time < end) {
            return null;
        }
        end = time;
    }
    return { start, end };
};

export const getTrackStitchPlan = (
    current: GeoJson,
    incoming: GeoJson,
    incomingTimes = getTrackTimeRange(incoming),
): TrackStitchPlan | null => {
    const currentTimes = getTrackTimeRange(current);
    if (!currentTimes || !incomingTimes) {
        return null;
    }

    const planJoin = (first: GeoJson, second: GeoJson, end: number, start: number, incomingFirst: boolean): TrackStitchPlan | null => {
        if (end < start) {
            return { incomingFirst, sharedEndpoint: false };
        }
        if (end === start) {
            const before = first.features.at(-1)!.geometry.coordinates;
            const after = second.features[0].geometry.coordinates;
            if (before[0] === after[0] && before[1] === after[1]) {
                return { incomingFirst, sharedEndpoint: true };
            }
        }
        return null;
    };

    return planJoin(current, incoming, currentTimes.end, incomingTimes.start, false)
        ?? planJoin(incoming, current, incomingTimes.end, currentTimes.start, true);
};

export const stitchTracks = (current: GeoJson, incoming: GeoJson, { incomingFirst, sharedEndpoint }: TrackStitchPlan) => {
    const [first, second] = incomingFirst ? [incoming, current] : [current, incoming];
    const boundingBox: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    const appendPoint = (point: GeoJson['features'][number], id: number) => {
        const [longitude, latitude] = point.geometry.coordinates;
        boundingBox[0] = Math.min(boundingBox[0], longitude);
        boundingBox[1] = Math.min(boundingBox[1], latitude);
        boundingBox[2] = Math.max(boundingBox[2], longitude);
        boundingBox[3] = Math.max(boundingBox[3], latitude);
        return { ...point, id, properties: { ...point.properties, id } };
    };
    const features = first.features.map(appendPoint);
    for (let index = sharedEndpoint ? 1 : 0; index < second.features.length; index++) {
        features.push(appendPoint(second.features[index], features.length));
    }
    const geojson: GeoJson = { type: 'FeatureCollection', features };
    return { geojson, boundingBox };
};
