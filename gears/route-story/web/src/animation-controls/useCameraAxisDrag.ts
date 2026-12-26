import { PointerEvent, RefObject, useRef, useState } from "react";
import { clamp } from "@tinker-chest";
import { CameraAxis, cameraAxisRanges } from "./tinkers";
import {
    getCameraGuideAngle,
    getCameraGuidePoint,
    getEdgeOnDragDelta,
    ProjectedCameraGuide,
    ProjectedPoint,
} from "./camera-geometry";

const pointerPoint = (event: PointerEvent, drawing: SVGSVGElement, center: ProjectedPoint) => {
    const matrix = drawing.getScreenCTM();
    if (!matrix) {
        return;
    }
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: point.x - center.x, y: point.y - center.y };
};

export const useCameraAxisDrag = (
    drawing: RefObject<SVGSVGElement | null>,
    firstValues: Record<CameraAxis, number>,
    onSelect: (axis: CameraAxis) => void,
    onChange: (axis: CameraAxis, value: number) => void,
) => {
    const drag = useRef<{
        pointer: number;
        axis: CameraAxis;
        guide: ProjectedCameraGuide;
        center: ProjectedPoint;
        point: ProjectedPoint;
        offset: ProjectedPoint;
        initialAngle: number;
        value: number;
    } | null>(null);
    const [dragging, setDragging] = useState(false);

    const start = (event: PointerEvent, axis: CameraAxis, guide: ProjectedCameraGuide, center: ProjectedPoint) => {
        if (event.button !== 0 || drag.current || !drawing.current) {
            return;
        }
        const point = pointerPoint(event, drawing.current, center);
        if (!point) {
            return;
        }
        event.preventDefault();
        onSelect(axis);
        drawing.current.setPointerCapture(event.pointerId);
        const handle = axis === "cameraBearing" ? getCameraGuidePoint(guide, firstValues[axis]) : point;
        drag.current = {
            pointer: event.pointerId,
            axis,
            guide,
            center,
            point: handle,
            offset: { x: handle.x - point.x, y: handle.y - point.y },
            initialAngle: firstValues[axis],
            value: firstValues[axis],
        };
        setDragging(true);
    };

    const move = (event: PointerEvent) => {
        const active = drag.current;
        if (!active || active.pointer !== event.pointerId || !drawing.current) {
            return;
        }
        const point = pointerPoint(event, drawing.current, active.center);
        if (!point) {
            return;
        }
        point.x += active.offset.x;
        point.y += active.offset.y;
        const angle = getCameraGuideAngle(active.guide, point);
        const next = angle ?? active.value + getEdgeOnDragDelta(active.guide, active.point, point, active.initialAngle);
        active.point = point;
        if (active.axis === "cameraPitch") {
            const [min, max] = cameraAxisRanges.cameraPitch;
            // Put the angle seam opposite the arc midpoint so clamping picks the nearer end.
            const seam = (min + max) / 2 - 180;
            active.value = clamp(angle !== undefined && angle < seam ? angle + 360 : next, cameraAxisRanges.cameraPitch);
        } else {
            active.value = (next % 360 + 360) % 360;
        }
        onChange(active.axis, Math.round(active.value));
    };

    const end = (event: PointerEvent) => {
        if (drag.current?.pointer === event.pointerId) {
            drag.current = null;
            setDragging(false);
        }
    };

    return { start, move, end, dragging };
};
