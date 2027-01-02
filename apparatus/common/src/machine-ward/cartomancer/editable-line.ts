import { BehaviorSubject, Subject } from "rxjs";
import type { MapEditTool } from "./model";

export type MapEditPoint = [number, number];
export const formatMapEditPoint = ([longitude, latitude]: MapEditPoint) => `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
export type MapEditTarget = { point: number } | { edge: number };
export interface MapEditPreview {
    target: MapEditTarget;
    point: MapEditPoint;
    provisional?: boolean;
}

export const previewEditableLine = (points: MapEditPoint[], preview: MapEditPreview | null) => {
    if (!preview) {
        return points;
    }

    const { target, point } = preview;
    const result = points.slice();
    result.splice("point" in target ? target.point : target.edge + 1, "point" in target ? 1 : 0, point);

    return result;
};

export const editableLineGeoJson = (points: MapEditPoint[]): GeoJSON.FeatureCollection<GeoJSON.LineString> => ({
    type: "FeatureCollection",
    features: points.length > 1 ? [{
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: points },
    }] : [],
});

export interface EditableLineDraft {
    points: MapEditPoint[];
}

export const isMapEditPoint = (value: unknown): value is MapEditPoint =>
    Array.isArray(value) && value.length === 2 &&
    typeof value[0] === "number" && Number.isFinite(value[0]) &&
    typeof value[1] === "number" && Math.abs(value[1]) <= 90;

export const hitEditableLine = (positions: (MapEditPoint | null)[], [x, y]: MapEditPoint, radius: number) => {
    let best = radius;
    let result: { target: MapEditTarget; position: MapEditPoint } | undefined;

    positions.forEach((position, point) => {
        if (position) {
            const distance = Math.hypot(x - position[0], y - position[1]);
            if (distance < best) {
                best = distance;
                result = { target: { point }, position };
            }
        }
    });

    if (result) {
        return result;
    }

    positions.forEach((start, edge) => {
        const end = positions[edge + 1];
        if (!start || !end) {
            return;
        }

        const dx = end[0] - start[0];
        const dy = end[1] - start[1];
        const lengthSquared = dx * dx + dy * dy;
        if (!lengthSquared) {
            return;
        }

        const fraction = ((x - start[0]) * dx + (y - start[1]) * dy) / lengthSquared;
        if (fraction <= 0 || fraction >= 1) {
            return;
        }

        const position: MapEditPoint = [start[0] + dx * fraction, start[1] + dy * fraction];
        const distance = Math.hypot(x - position[0], y - position[1]);
        if (distance < best) {
            best = distance;
            result = { target: { edge }, position };
        }
    });

    return result;
};

export class EditableLine<TDraft extends EditableLineDraft = EditableLineDraft> {
    public readonly draft$: BehaviorSubject<TDraft>;
    public readonly editTool$ = new BehaviorSubject<MapEditTool | null>(null);
    public readonly selected$ = new BehaviorSubject<number | null>(null);
    public readonly historyAvailability$ = new BehaviorSubject({ canUndo: false, canRedo: false });
    public readonly cancelGesture$ = new Subject<void>();
    private undoStack: MapEditPoint[][] = [];
    private redoStack: MapEditPoint[][] = [];

    public constructor(private readonly createDraft: () => TDraft) {
        this.draft$ = new BehaviorSubject(createDraft());
    }

    public close = () => {
        this.cancelGesture$.next();
        this.editTool$.next(null);
        this.selected$.next(null);
    };

    public reset = () => {
        this.close();
        this.undoStack = [];
        this.redoStack = [];
        this.publishHistoryAvailability();
        this.draft$.next(this.createDraft());
    };

    public append = (point: MapEditPoint) => {
        const points = this.draft$.value.points;
        this.apply([...points, point]);
    };

    public place = (target: MapEditTarget, point: MapEditPoint) => {
        const points = this.draft$.value.points.slice();
        const targetIndex = "point" in target ? target.point : target.edge;
        if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= points.length - ("edge" in target ? 1 : 0)) {
            return;
        }
        const index = "point" in target ? target.point : target.edge + 1;
        if ("point" in target && points[index]?.[0] === point[0] && points[index]?.[1] === point[1]) {
            this.selected$.next(null);
            return;
        }

        points.splice(index, "point" in target ? 1 : 0, point);
        this.apply(points);
    };

    public removeSelected = () => {
        const selected = this.selected$.value;
        if (selected !== null && Number.isInteger(selected) && selected >= 0 && selected < this.draft$.value.points.length) {
            this.apply(this.draft$.value.points.filter((_, index) => index !== selected));
        }
    };

    public undo = () => this.restore(this.undoStack, this.redoStack);
    public redo = () => this.restore(this.redoStack, this.undoStack);

    private apply = (points: MapEditPoint[]) => {
        if (this.editTool$.value === null || !points.every(isMapEditPoint)) {
            return;
        }

        this.cancelGesture$.next();
        this.undoStack.push(this.draft$.value.points);
        if (this.undoStack.length > 50) {
            this.undoStack.shift();
        }
        this.redoStack = [];
        this.draft$.next({ ...this.draft$.value, points });
        this.selected$.next(null);
        this.publishHistoryAvailability();
    };

    private restore = (from: MapEditPoint[][], to: MapEditPoint[][]) => {
        if (this.editTool$.value === null || !from.length) {
            return;
        }

        this.cancelGesture$.next();
        to.push(this.draft$.value.points);
        this.draft$.next({ ...this.draft$.value, points: from.pop()! });
        this.selected$.next(null);
        this.publishHistoryAvailability();
    };

    private publishHistoryAvailability = () => {
        this.historyAvailability$.next({ canUndo: this.undoStack.length > 0, canRedo: this.redoStack.length > 0 });
    };
}
