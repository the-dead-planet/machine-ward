import type { FC } from "react";
import {
    CameraAxis, cameraAxisColors, cameraScale, getCameraGlyph, guideCenter, ProjectedPoint,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from "./camera-mast.module.css";

export const CameraPoseGlyph: FC<{
    values: Record<CameraAxis, number>;
    shaftEnd: ProjectedPoint;
    showRollDial: boolean;
}> = ({ values, shaftEnd, showRollDial }) => {
    const { start, shaftBehind, faces, bearingMarker } = getCameraGlyph(values);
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

    return (
        <>
            {shaftBehind && shaft}
            <g transform={`translate(${guideCenter.x} ${guideCenter.y}) scale(${cameraScale})`} className={styles["camera-glyph"]}>
                {faces.map(({ index, points, opacity }) => <polygon key={index} points={points} opacity={opacity} />)}
                <polygon className={styles["bearing-marker"]} points={bearingMarker} />
            </g>
            {!shaftBehind && shaft}
        </>
    );
};
