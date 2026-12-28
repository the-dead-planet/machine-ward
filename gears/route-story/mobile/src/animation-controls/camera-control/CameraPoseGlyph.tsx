import { FC } from "react";
import { G, Line, Polygon } from "react-native-svg";
import {
    CameraAxis, cameraScale, getCameraGlyph, guideCenter, ProjectedPoint,
} from "@the-dead-planet/machine-ward-gears-route-story-common";

interface Props {
    values: Record<CameraAxis, number>;
    shaftEnd: ProjectedPoint;
    shaftColor: string;
    glyphs: string;
    outline: string;
}

export const CameraPoseGlyph: FC<Props> = ({ values, shaftEnd, shaftColor, glyphs, outline }) => {
    const { start, shaftBehind, faces, bearingMarker } = getCameraGlyph(values);
    const shaft = (
        <Line
            x1={guideCenter.x + start.x}
            y1={guideCenter.y + start.y}
            x2={shaftEnd.x}
            y2={shaftEnd.y}
            stroke={shaftColor}
            strokeWidth={1.25}
            strokeLinecap="round"
        />
    );
    return (
        <>
            {shaftBehind && shaft}
            <G transform={`translate(${guideCenter.x} ${guideCenter.y}) scale(${cameraScale})`}>
                {faces.map(({ index, points, opacity }) => (
                    <Polygon key={index} points={points} fill={glyphs} opacity={opacity} stroke={outline} strokeWidth={1.1 / cameraScale} strokeLinejoin="round" />
                ))}
                <Polygon points={bearingMarker} fill={outline} stroke={outline} />
            </G>
            {!shaftBehind && shaft}
        </>
    );
};
