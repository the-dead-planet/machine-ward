import { FC } from "react";
import { compassLabelRadius, getCameraGuidePoint, ProjectedCameraGuide } from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from "./camera-mast.module.css";

const markings = ["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"];

export const CameraCompass: FC<{ guide: ProjectedCameraGuide; compact: boolean }> = ({ guide, compact }) => (
    <g className={styles.compass} textAnchor="middle" dominantBaseline="central">
        {markings.map((label, index) => {
            const angle = index * 30;
            const cardinal = index % 3 === 0;
            const start = getCameraGuidePoint(guide, angle, 1.13);
            const end = getCameraGuidePoint(guide, angle, 1.19);
            const position = getCameraGuidePoint(guide, angle, compassLabelRadius(compact) / Math.hypot(guide.u.x, guide.v.x));
            
            return (
                <g key={label}>
                    {!cardinal && <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="currentColor" />}
                    <text x={position.x} y={position.y} data-cardinal={cardinal}>{label}</text>
                </g>
            );
        })}
    </g>
);
