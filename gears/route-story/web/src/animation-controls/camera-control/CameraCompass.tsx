import { FC } from "react";
import { getCompassMarkings, ProjectedCameraGuide } from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from "./camera-mast.module.css";

export const CameraCompass: FC<{ guide: ProjectedCameraGuide; compact: boolean }> = ({ guide, compact }) => (
    <g className={styles.compass} textAnchor="middle" dominantBaseline="central">
        {getCompassMarkings(guide, compact).map(({ label, cardinal, start, end, position }) => (
            <g key={label}>
                {!cardinal && <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="currentColor" />}
                <text x={position.x} y={position.y} data-cardinal={cardinal}>{label}</text>
            </g>
        ))}
    </g>
);
