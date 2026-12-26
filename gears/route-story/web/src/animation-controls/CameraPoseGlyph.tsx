import { FC } from "react";
import type { CameraAxis } from "./tinkers";
import { cameraDepth, cameraHalfLength, CameraPoint, cameraScale, guideCenter, ProjectedPoint, projectCameraPoint, rotateCameraPoint } from "./camera-geometry";
import { cameraAxisColors } from "./tinkers";
import styles from "./camera-mast.module.css";

const faces: readonly (readonly CameraPoint[])[] = [
    [[-4, -4, -6], [4, -4, -6], [8, -7, -17], [-8, -7, -17]],
    [[-4, 4, -6], [4, 4, -6], [8, 7, -17], [-8, 7, -17]],
    [[-4, -4, -6], [-4, 4, -6], [-8, 7, -17], [-8, -7, -17]],
    [[4, -4, -6], [4, 4, -6], [8, 7, -17], [8, -7, -17]],
    [[-4, -4, -6], [4, -4, -6], [4, 4, -6], [-4, 4, -6]],
    [[-8, -7, -17], [8, -7, -17], [8, 7, -17], [-8, 7, -17]],
];
const bearingMarker: readonly CameraPoint[] = [[-8, 7, -17], [0, 15, -17], [8, 7, -17]];

const polygonPoints = (points: CameraPoint[]) => points.map((point) => {
    const { x, y } = projectCameraPoint(point);
    return `${x},${y}`;
}).join(" ");

export const CameraPoseGlyph: FC<{
    values: Record<CameraAxis, number>;
    shaftEnd: ProjectedPoint;
    showRollDial: boolean;
}> = ({ values, shaftEnd, showRollDial }) => {
    const rear = rotateCameraPoint([0, 0, cameraHalfLength], values);
    const start = projectCameraPoint(rear);
    const shaft = (
        <line
            x1={guideCenter.x + start.x}
            y1={guideCenter.y + start.y}
            x2={shaftEnd.x}
            y2={shaftEnd.y}
            data-appearance-color={showRollDial ? cameraAxisColors.cameraRoll : cameraAxisColors.cameraPitch}
            className={styles.shaft}
        />
    );

    const rotate = ([x, y, z]: CameraPoint) => rotateCameraPoint([x * 1.25, y, (z + 11.5) * 1.4], values);
    const projected = faces.map((face, index) => {
        const points = face.map(rotate);
        return {
            index,
            depth: points.reduce((depth, point) => depth + cameraDepth(point), 0),
            points: polygonPoints(points),
        };
    }).sort((left, right) => left.depth - right.depth);

    return (
        <>
            {cameraDepth(rear) < 0 && shaft}
            <g transform={`translate(${guideCenter.x} ${guideCenter.y}) scale(${cameraScale})`} className={styles["camera-glyph"]}>
                {projected.map(({ index, points }) => <polygon key={index} points={points} opacity={index === faces.length - 1 ? 1 : 0.72 + (index % 3) * 0.12} />)}
                <polygon className={styles["bearing-marker"]} points={polygonPoints(bearingMarker.map(rotate))} />
            </g>
            {cameraDepth(rear) >= 0 && shaft}
        </>
    );
};
