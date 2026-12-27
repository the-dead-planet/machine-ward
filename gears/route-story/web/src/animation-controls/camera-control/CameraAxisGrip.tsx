import { FC, PointerEvent } from "react";
import {
    cameraAxisColors, getCameraGuidePoint, guideCenter, ProjectedCameraGuide, ProjectedPoint,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import type { AxisProps } from "./CameraAxisGuide";
import styles from "./camera-mast.module.css";

const bearingGrip = "-8,0 0,-4 8,0 0,4";
const gripTransform = (guide: ProjectedCameraGuide, angle: number) => {
    const { x, y } = getCameraGuidePoint(guide, angle);
    const next = getCameraGuidePoint(guide, angle + 0.1);
    const rotation = Math.atan2(next.y - y, next.x - x) * 180 / Math.PI;
    return `translate(${x} ${y}) rotate(${rotation})`;
};

export const CameraAxisGrip: FC<AxisProps & {
    angle: number;
    bearingPreview?: number;
    pitchCenter: ProjectedPoint;
    zeroOffset: number;
    onPreview: (event?: PointerEvent) => void;
}> = ({ item, angle, bearingPreview, pitchCenter, zeroOffset, compact, current, mode, onPreview, onStart }) => {
    const { axis, guide, center, path, transform, point: { x, y } } = item;
    const dial = axis === "cameraRoll";
    return (
        <g
            data-axis={axis}
            data-current={current}
            data-appearance-mode={mode}
            data-appearance-color={cameraAxisColors[axis]}
            data-appearance-variant="fill-inverse"
            transform={transform}
        >
            {dial ? (
                <>
                    <path
                        d={path}
                        className={styles["dial-base"]}
                        transform={`translate(${(guideCenter.x - center.x) / 16} ${(guideCenter.y - center.y) / 16})`}
                    />
                    <path d={path} className={styles.grip} data-current={current} />
                    <path d={path} transform="scale(.72)" className={styles["dial-face"]} />
                    <line
                        x2={pitchCenter.x - center.x}
                        y2={pitchCenter.y - center.y}
                        data-appearance-color={cameraAxisColors.cameraPitch}
                        className={styles.shaft}
                    />
                    <line x2={x * 0.9} y2={y * 0.9} className={styles.indicator} />
                </>
            ) : (
                <polygon
                    points={axis === "cameraBearing" ? bearingGrip : "-6,0 0,-2.5 6,0 0,2.5"}
                    transform={gripTransform(guide, angle)}
                    className={styles.grip}
                />
            )}
            {axis === "cameraBearing" && bearingPreview !== undefined && (
                <polygon points={bearingGrip} transform={gripTransform(guide, bearingPreview)} className={styles.grip} opacity={0.7} />
            )}
            {axis !== "cameraBearing" && (
                <text
                    x={dial ? guide.u.x * 1.5 : guide.u.x - guide.v.x * zeroOffset}
                    y={dial ? guide.u.y * 1.5 : guide.u.y - guide.v.y * zeroOffset}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={styles["axis-zero"]}
                >
                    0
                </text>
            )}
            <circle
                cx={dial ? 0 : x}
                cy={dial ? 0 : y}
                r={compact ? 18 : 12}
                className={styles["grip-target"]}
                onPointerMove={(event) => event.pointerType === "mouse" && onPreview(event)}
                onPointerLeave={() => onPreview()}
                onPointerDown={onStart}
            />
        </g>
    );
};
