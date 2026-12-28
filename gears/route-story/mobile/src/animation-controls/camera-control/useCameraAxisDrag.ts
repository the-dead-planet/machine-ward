import { useEffect, useRef, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import {
    Animatrix, CameraAxis, getBearingAtPoint, getCameraGuides, startCameraDrag,
} from "@the-dead-planet/machine-ward-gears-route-story-common";

export const useCameraAxisDrag = (
    animatrix: Animatrix,
    values: Record<CameraAxis, number>,
    geometry: ReturnType<typeof getCameraGuides>,
    scale: number,
    gripRadius: number,
    onChange: (axis: CameraAxis, value: number) => void,
) => {
    const [active, setActive] = useState<CameraAxis>();
    const drag = useRef<{
        identifier: number;
        axis: CameraAxis;
        move: (x: number, y: number) => number;
    } | null>(null);

    useEffect(() => () => {
        if (drag.current) {
            animatrix.endMastDrag();
        }
    }, [animatrix]);

    const begin = ({ nativeEvent }: GestureResponderEvent, x: number, y: number) => {
        const pointer = { x: x + nativeEvent.locationX / scale, y: y + nativeEvent.locationY / scale };
        const grip = geometry.nearest(pointer);
        const fromRing = Math.hypot(grip.target.x - pointer.x, grip.target.y - pointer.y) > gripRadius;
        const { axis, center, guide } = fromRing ? geometry.guides[0] : grip;
        const point = { x: pointer.x - center.x, y: pointer.y - center.y };
        const angle = fromRing ? getBearingAtPoint(guide, point) : undefined;
        const move = startCameraDrag(axis, guide, point, angle ?? values[axis], fromRing);
        const { pageX, pageY } = nativeEvent;
        drag.current = {
            identifier: nativeEvent.identifier,
            axis,
            move: (x, y) => move({ x: point.x + (x - pageX) / scale, y: point.y + (y - pageY) / scale }),
        };
        animatrix.beginMastDrag();
        setActive(axis);
        if (angle !== undefined) {
            onChange(axis, angle);
        }
    };
    const move = ({ nativeEvent }: GestureResponderEvent) => {
        const current = drag.current;
        if (current && nativeEvent.identifier === current.identifier) {
            onChange(current.axis, current.move(nativeEvent.pageX, nativeEvent.pageY));
        }
    };
    const end = () => {
        drag.current = null;
        setActive(undefined);
        animatrix.endMastDrag();
    };
    return { active, begin, move, end };
};
