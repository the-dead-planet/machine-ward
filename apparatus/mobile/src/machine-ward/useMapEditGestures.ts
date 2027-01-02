import { useEffect, useRef } from "react";
import type { BehaviorSubject } from "rxjs";
import { hitEditableLine, type MapEditDocument, type MapEditPreview, type MapEditTarget, type MapEditPoint, type MapEditTool } from "@apparatus";
import type { MobileMap } from "../model";

export const useMapEditGestures = (
    handlerId: string,
    map: MobileMap,
    editor: MapEditDocument,
    tool: MapEditTool | null,
    openOnMap: (() => boolean) | undefined,
    setPreview: (preview: MapEditPreview | null) => void,
) => {
    const projected = useRef<(MapEditPoint | null)[]>([]);

    useEffect(() => {
        let revision = 0;
        const refresh = async () => {
            const version = ++revision;
            const native = map.map$.value;
            projected.current = [];
            if (!native || !editor.editTool$.value || map.cameraMoving$.value) {
                return;
            }

            const points = await Promise.all(editor.draft$.value.points.map(point => native.project(point).catch(() => null)));
            if (version === revision) {
                projected.current = points;
            }
        };
        const subscriptions = [
            map.map$.subscribe(() => { void refresh(); }),
            map.mapSize$.subscribe(() => { void refresh(); }),
            map.cameraMoving$.subscribe(() => { void refresh(); }),
            editor.draft$.subscribe(() => { void refresh(); }),
            editor.editTool$.subscribe(() => { void refresh(); }),
        ];

        return () => {
            revision++;
            subscriptions.forEach(subscription => subscription.unsubscribe());
        };
    }, [map, editor]);

    useEffect(() => {
        if (!openOnMap) {
            return;
        }

        const longPress = new Map(map.onLongPressHandlers$.value);
        longPress.set(handlerId, async ({ lngLat }) => {
            if (!editor.editTool$.value && !editor.draft$.value.points.length && openOnMap()) {
                editor.append(lngLat);
            }
        });
        map.onLongPressHandlers$.next(longPress);

        return () => {
            const handlers = new Map(map.onLongPressHandlers$.value);
            handlers.delete(handlerId);
            map.onLongPressHandlers$.next(handlers);
        };
    }, [handlerId, map, editor, openOnMap]);

    useEffect(() => {
        if (!tool) {
            return;
        }

        let alive = true;
        let gesture: { target: MapEditTarget; start: MapEditPoint; moved: boolean } | null = null;
        const cancellation = editor.cancelGesture$.subscribe(() => {
            gesture = null;
            setPreview(null);
        });
        let suppressPress = false;
        const find = (point: MapEditPoint) => hitEditableLine(projected.current, point, 24);
        const shouldStart = new Map(map.onPanResponderShouldStartHandlers$.value);
        const start = new Map(map.onPanResponderStartHandlers$.value);
        const move = new Map(map.onPanResponderMoveHandlers$.value);
        const end = new Map(map.onPanResponderEndHandlers$.value);
        const press = new Map(map.onPressHandlers$.value);
        shouldStart.set(handlerId, ({ nativeEvent }) => (
            nativeEvent.touches.length === 1 && !!find([nativeEvent.locationX, nativeEvent.locationY])
        ));
        start.set(handlerId, async ({ nativeEvent }) => {
            const origin: MapEditPoint = [nativeEvent.locationX, nativeEvent.locationY];
            const hit = find(origin);
            gesture = hit ? { target: hit.target, start: origin, moved: false } : null;
            if (hit && "edge" in hit.target) {
                const point = await map.map$.value?.unproject(hit.position);
                if (alive && gesture && point) {
                    setPreview({ target: hit.target, point, provisional: true });
                }
            }
        });
        move.set(handlerId, async ({ nativeEvent }) => {
            const current = gesture;
            if (nativeEvent.touches.length !== 1) {
                gesture = null;
                setPreview(null);
                return;
            }
            if (!current) {
                return;
            }

            const position: MapEditPoint = [nativeEvent.locationX, nativeEvent.locationY];
            current.moved ||= Math.hypot(position[0] - current.start[0], position[1] - current.start[1]) >= 5;
            if (current.moved) {
                const point = await map.map$.value?.unproject(position);
                if (alive && gesture === current && point) {
                    setPreview({ target: current.target, point });
                }
            }
        });
        end.set(handlerId, async ({ nativeEvent }, cancelled) => {
            const current = gesture;
            gesture = null;
            setPreview(null);
            if (!current || cancelled) {
                return;
            }

            const { target, moved } = current;
            if (moved) {
                const point = await map.map$.value?.unproject([nativeEvent.locationX, nativeEvent.locationY]);
                if (alive && point) {
                    editor.place(target, point);
                }
                suppressPress = true;
                setTimeout(() => { suppressPress = false; }, 0);
            } else if ("point" in target) {
                editor.selected$.next(target.point);
            }
        });
        press.set(handlerId, async ({ lngLat, point }) => {
            if (gesture || suppressPress) {
                return;
            }

            const hit = find(point);
            if (hit && "point" in hit.target) {
                editor.selected$.next(hit.target.point);
            } else if (!hit && tool === "draw") {
                editor.append(lngLat);
            } else {
                editor.selected$.next(null);
            }
        });
        map.onPanResponderShouldStartHandlers$.next(shouldStart);
        map.onPanResponderStartHandlers$.next(start);
        map.onPanResponderMoveHandlers$.next(move);
        map.onPanResponderEndHandlers$.next(end);
        map.onPressHandlers$.next(press);

        return () => {
            alive = false;
            cancellation.unsubscribe();
            const remove = <T>(subject: BehaviorSubject<Map<string, T>>) => {
                const handlers = new Map(subject.value);
                handlers.delete(handlerId);
                subject.next(handlers);
            };
            remove(map.onPanResponderShouldStartHandlers$);
            remove(map.onPanResponderStartHandlers$);
            remove(map.onPanResponderMoveHandlers$);
            remove(map.onPanResponderEndHandlers$);
            remove(map.onPressHandlers$);
            setPreview(null);
        };
    }, [handlerId, map, editor, tool, setPreview]);
};
