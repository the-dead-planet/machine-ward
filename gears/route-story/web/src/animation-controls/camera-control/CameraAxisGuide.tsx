import { FC, PointerEvent } from "react";
import {
    cameraAxisColors, getBearingAtPoint, getCameraGuides,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { CameraCompass } from "./CameraCompass";
import { pointerPoint } from "./useCameraAxisDrag";
import styles from "./camera-mast.module.css";

export interface AxisProps {
    item: ReturnType<typeof getCameraGuides>["guides"][number];
    compact: boolean;
    current: boolean;
    mode: "light" | "dark";
    onStart: (event: PointerEvent) => void;
}

export const CameraAxisGuide: FC<AxisProps & {
    onPreview: (angle?: number) => void;
}> = ({ item, compact, current, mode, onStart, onPreview }) => {
    const { axis, guide, center, path, transform } = item;
    if (axis === "cameraRoll") {
        return null;
    }
    return (
        <g
            data-axis={axis}
            data-appearance-mode={mode}
            data-appearance-color={cameraAxisColors[axis]}
            data-appearance-variant="fill-inverse"
            transform={transform}
        >
            {axis === "cameraPitch" ? (
                <>
                    <path d={path} className={styles.guide} data-current={current} />
                    {current && <path d={path} className={styles["guide-sweep"]} pathLength={1} />}
                </>
            ) : (
                <>
                    <CameraCompass guide={guide} compact={compact} />
                    <path d={path} className={styles.guide} data-current={current} />
                    <ellipse
                        rx={Math.hypot(guide.u.x, guide.v.x)}
                        ry={Math.hypot(guide.u.y, guide.v.y)}
                        className={styles["ring-target"]}
                        strokeWidth={compact ? 16 : 12}
                        onPointerMove={(event) => {
                            if (event.pointerType === "mouse" && !event.buttons) {
                                const point = pointerPoint(event, event.currentTarget.ownerSVGElement!, center);
                                onPreview(point && getBearingAtPoint(guide, point));
                            }
                        }}
                        onPointerLeave={() => onPreview()}
                        onPointerDown={onStart}
                    />
                </>
            )}
        </g>
    );
};
