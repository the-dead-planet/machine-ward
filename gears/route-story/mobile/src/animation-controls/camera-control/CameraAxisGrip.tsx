import { FC } from "react";
import { G, Polygon } from "react-native-svg";
import type { Theme } from "@ui";
import {
    bearingGrip, cameraAxisColors, getCameraGripTransform, pitchGrip,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import type { AxisProps } from "./CameraAxisGuide";

export const CameraAxisGrip: FC<AxisProps & { angle: number; diagram: Theme }> = ({ item, current, angle, diagram }) => {
    const { axis, transform, guide } = item;
    const color = cameraAxisColors[axis];
    const grip = diagram.resolveAppearance("fill-inverse", color, color, current ? "active-pressed" : "default");
    return (
        <G transform={transform}>
            <Polygon
                points={axis === "cameraBearing" ? bearingGrip : pitchGrip}
                transform={getCameraGripTransform(guide, angle)}
                fill={grip.surface}
                stroke={grip.border.color}
                strokeWidth={1.5}
            />
        </G>
    );
};
