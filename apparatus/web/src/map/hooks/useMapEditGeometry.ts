import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { GeoJSONSource, Map, MapMouseEvent, MapTouchEvent } from "maplibre-gl";
import { editableLineGeoJson, hitEditableLine, previewEditableLine, type MapEditorProps, type MapEditPoint, type MapEditPreview, type MapEditTarget } from "@apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";

export const useMapEditGeometry = ({
    id,
    map,
    editor,
    openOnMap,
}: MapEditorProps<Map>) => {
    const [tool] = useSubjectState(editor.editTool$);
    const { points } = useObservableState(editor.draft$, editor.draft$.value);
    const [preview, setPreview] = useState<MapEditPreview | null>(null);
    const [insertion, setInsertion] = useState<MapEditPoint | null>(null);
    const [hoveredPoint, setHoveredPoint] = useState<MapEditPoint | null>(null);
    const suppressClick = useRef(false);
    const theme = useTheme();
    const shown = previewEditableLine(points, preview);
    const color = theme.color("tertiary");
    const casing = theme.color("neutral", 900);
    const source = editableLineGeoJson(shown);
    const lineId = `${id}-editing-line`;
    const pendingLineId = `${id}-pending-line`;
    const initialLine = useEffectEvent(() => ({ source, color, casing }));
    const editing = tool !== null;

    useEffect(() => {
        if (!editing) {
            return;
        }

        const { source, color, casing } = initialLine();
        map.addSource(lineId, { type: "geojson", data: source });
        map.addLayer({ id: `${lineId}-casing`, type: "line", source: lineId, paint: { "line-color": casing, "line-width": 5 } });
        map.addLayer({ id: lineId, type: "line", source: lineId, paint: { "line-color": color, "line-width": 3 } });
        map.addSource(pendingLineId, { type: "geojson", data: editableLineGeoJson([]) });
        map.addLayer({
            id: pendingLineId,
            type: "line",
            source: pendingLineId,
            paint: {
                "line-color": color,
                "line-width": 2,
                "line-opacity": 0.75,
                "line-dasharray": [3, 2],
            },
        });

        return () => {
            if (map.getLayer(pendingLineId)) {
                map.removeLayer(pendingLineId);
            }
            if (map.getSource(pendingLineId)) {
                map.removeSource(pendingLineId);
            }
            if (map.getLayer(lineId)) {
                map.removeLayer(lineId);
                map.removeLayer(`${lineId}-casing`);
            }
            if (map.getSource(lineId)) {
                map.removeSource(lineId);
            }
        };
    }, [map, editing, lineId, pendingLineId]);

    useEffect(() => {
        map.getSource<GeoJSONSource>(lineId)?.setData(source);
        if (map.getLayer(lineId)) {
            map.setPaintProperty(lineId, "line-color", color);
            map.setPaintProperty(`${lineId}-casing`, "line-color", casing);
            map.setPaintProperty(pendingLineId, "line-color", color);
        }
    }, [map, source, color, casing, lineId, pendingLineId]);

    useEffect(() => {
        if (!openOnMap) {
            return;
        }

        let hold: ReturnType<typeof setTimeout> | undefined;
        const cancel = () => { clearTimeout(hold); };
        const insertFirst = (event: MapMouseEvent | MapTouchEvent) => {
            if (!editor.draft$.value.points.length && !editor.editTool$.value && openOnMap()) {
                event.preventDefault();
                editor.append(event.lngLat.toArray());
            }
        };
        const start = (event: MapTouchEvent) => {
            cancel();
            if (event.points.length === 1 && !editor.editTool$.value && !editor.draft$.value.points.length) {
                hold = setTimeout(() => insertFirst(event), 500);
            }
        };
        map.on("contextmenu", insertFirst);
        map.on("touchstart", start);
        map.on("touchmove", cancel);
        map.on("touchend", cancel);
        map.on("touchcancel", cancel);

        return () => {
            cancel();
            map.off("contextmenu", insertFirst);
            map.off("touchstart", start);
            map.off("touchmove", cancel);
            map.off("touchend", cancel);
            map.off("touchcancel", cancel);
        };
    }, [map, editor, openOnMap]);

    useEffect(() => {
        if (!tool) {
            return;
        }

        const canvas = map.getCanvas();
        const canvasContainer = map.getCanvasContainer();
        const originalCursor = canvas.style.cursor;
        let pendingLineVisible = false;
        const updatePendingLine = (end?: MapEditPoint) => {
            const start = editor.draft$.value.points.at(-1);
            const show = !!(start && end);
            if (show || pendingLineVisible) {
                map.getSource<GeoJSONSource>(pendingLineId)?.setData(editableLineGeoJson(start && end ? [start, end] : []));
                pendingLineVisible = show;
            }
        };
        const clearPendingLine = () => updatePendingLine();
        const clearHover = () => {
            setHoveredPoint(null);
            clearPendingLine();
        };
        let drag: { target: MapEditTarget; start: MapEditPoint; moved: boolean } | null = null;
        const cancel = () => {
            if (drag) {
                suppressClick.current = true;
            }
            drag = null;
            setPreview(null);
            setInsertion(null);
            clearPendingLine();
        };
        const cancellation = editor.cancelGesture$.subscribe(cancel);
        const hit = ({ point }: MapMouseEvent) => hitEditableLine(
            editor.draft$.value.points.map(value => {
                const { x, y } = map.project(value);
                return [x, y];
            }),
            [point.x, point.y], 12,
        );
        const move = (event: MapMouseEvent) => {
            if (drag) {
                drag.moved ||= Math.hypot(event.point.x - drag.start[0], event.point.y - drag.start[1]) >= 3;
                if (drag.moved) {
                    setPreview({ target: drag.target, point: event.lngLat.toArray() });
                    canvas.style.cursor = "grabbing";
                }
                return;
            }

            const target = hit(event);
            updatePendingLine(tool === "draw" && !target && !map.isMoving() ? event.lngLat.toArray() : undefined);
            setHoveredPoint(target && "point" in target.target ? editor.draft$.value.points[target.target.point] : null);
            setInsertion(target && "edge" in target.target ? map.unproject(target.position).toArray() : null);
            canvas.style.cursor = target ? "pointer" : tool === "draw" ? "crosshair" : "grab";
        };
        const down = (event: MapMouseEvent) => {
            suppressClick.current = false;
            const target = event.originalEvent.button === 0 && hit(event);
            if (target) {
                event.preventDefault();
                drag = { target: target.target, start: [event.point.x, event.point.y], moved: false };
                setInsertion(null);
                clearPendingLine();
            }
        };
        const finish = (event: MouseEvent) => {
            if (!drag) {
                return;
            }

            const { target, moved } = drag;
            drag = null;
            setPreview(null);
            if (moved) {
                const bounds = canvas.getBoundingClientRect();
                editor.place(target, map.unproject([event.clientX - bounds.left, event.clientY - bounds.top]).toArray());
                suppressClick.current = true;
            }
        };
        const click = (event: MapMouseEvent) => {
            if (suppressClick.current || (event.originalEvent.target instanceof Element && event.originalEvent.target.closest("button"))) {
                return;
            }

            const target = hit(event);
            if (target && "point" in target.target) {
                editor.selected$.next(target.target.point);
            } else if (!target && tool === "draw") {
                editor.append(event.lngLat.toArray());
            } else {
                editor.selected$.next(null);
            }
        };
        canvas.style.cursor = tool === "draw" ? "crosshair" : "grab";
        map.on("mousemove", move);
        map.on("mousedown", down);
        map.on("click", click);
        map.on("movestart", clearPendingLine);
        canvasContainer.addEventListener("mouseleave", clearHover);
        window.addEventListener("mouseup", finish);

        return () => {
            cancellation.unsubscribe();
            map.off("mousemove", move).off("mousedown", down).off("click", click).off("movestart", clearPendingLine);
            canvasContainer.removeEventListener("mouseleave", clearHover);
            window.removeEventListener("mouseup", finish);
            canvas.style.cursor = originalCursor;
            setPreview(null);
            setInsertion(null);
            clearHover();
        };
    }, [map, tool, editor, pendingLineId]);

    return { points, tool, preview, insertion, hoveredPoint, shown, suppressClick };
};
