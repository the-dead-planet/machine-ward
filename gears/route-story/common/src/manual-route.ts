import { EditableLine, isMapEditPoint, type EditableLineDraft } from "@apparatus";
import type { ParsingResultWithError } from "@tinker-chest";

export interface ManualRouteDraft extends EditableLineDraft {
    name?: string;
}

export class ManualRoute extends EditableLine<ManualRouteDraft> {
    public constructor() {
        super(() => ({ points: [] }));
    }
}

export const readManualDraft = (value: unknown): ManualRouteDraft | undefined => {
    if (!value || typeof value !== "object" || !("points" in value) ||
        !Array.isArray(value.points) || !value.points.length || !value.points.every(isMapEditPoint)) {
        return;
    }

    return { points: value.points, name: "name" in value && typeof value.name === "string" ? value.name : undefined };
};

export const manualRouteData = ({ points, name }: ManualRouteDraft): ParsingResultWithError => {
    if (!points.length) {
        return {};
    }

    const boundingBox: GeoJSON.BBox = [points[0][0], points[0][1], points[0][0], points[0][1]];
    const features = points.map(([longitude, latitude], id): NonNullable<ParsingResultWithError["geojson"]>["features"][number] => {
        boundingBox[0] = Math.min(boundingBox[0], longitude);
        boundingBox[1] = Math.min(boundingBox[1], latitude);
        boundingBox[2] = Math.max(boundingBox[2], longitude);
        boundingBox[3] = Math.max(boundingBox[3], latitude);

        return {
            type: "Feature",
            geometry: { type: "Point", coordinates: [longitude, latitude] },
            properties: { id, time: new Date(id * 1_000).toISOString() },
        };
    });

    return { routeName: name, geojson: { type: "FeatureCollection", features }, boundingBox };
};
