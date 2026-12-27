import { PointerEvent, RefObject, useRef, useState } from "react";
import {
    CameraAxis,
    getBearingAtPoint,
    startCameraDrag,
    ProjectedCameraGuide,
    ProjectedPoint,
} from "@the-dead-planet/machine-ward-gears-route-story-common";

export const pointerPoint = (event: PointerEvent, drawing: SVGSVGElement, center: ProjectedPoint) => {
    const matrix = drawing.getScreenCTM();
    
    if (!matrix) {
        return;
    }

    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());

    return {
        x: point.x - center.x,
        y: point.y - center.y,
    };
};

export const useCameraAxisDrag = (
    drawing: RefObject<SVGSVGElement | null>,
    firstValues: Record<CameraAxis, number>,
    onSelect: (axis: CameraAxis) => void,
    onChange: (axis: CameraAxis, value: number) => void,
    onDragStart: () => void,
    onDragEnd: () => void,
) => {
    const drag = useRef<{
        pointer: number;
        axis: CameraAxis;
        center: ProjectedPoint;
        move: (point: ProjectedPoint) => number;
    } | null>(null);
    const [dragging, setDragging] = useState(false);

    const start = (event: PointerEvent, axis: CameraAxis, guide: ProjectedCameraGuide, center: ProjectedPoint, fromRing = false) => {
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
        onDragStart();
        const angle = fromRing ? getBearingAtPoint(guide, point) : undefined;
        drag.current = {
            pointer: event.pointerId,
            axis,
            center,
            move: startCameraDrag(axis, guide, point, angle ?? firstValues[axis], fromRing),
        };
        if (angle !== undefined) {
            onChange(axis, angle);
        }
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
        onChange(active.axis, active.move(point));
    };

    const end = (event: PointerEvent) => {
        // Touch capture transfers from the hit target to the SVG; the child's loss bubbles.
        if (event.type === "lostpointercapture" && event.target !== event.currentTarget) {
            return;
        }
        if (drag.current?.pointer === event.pointerId) {
            drag.current = null;
            onDragEnd();
            setDragging(false);
        }
    };

    return { start, move, end, dragging };
};
