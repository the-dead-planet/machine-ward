import { ComponentProps, FC } from "react";
import { G, Path } from "react-native-svg";
import type { getCameraGuides } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { CameraCompass, DialText } from "./CameraCompass";

export interface AxisProps {
    item: ReturnType<typeof getCameraGuides>["guides"][number];
    current: boolean;
}

export const CameraAxisGuide: FC<AxisProps & ComponentProps<typeof CameraCompass> & {
    zeroOffset: number;
}> = ({ item, current, zeroOffset, ...compass }) => {
    const { axis, guide, path, transform } = item;
    const { color, halo } = compass;
    return (
        <G transform={transform}>
            {axis === "cameraBearing" ? (
                <>
                    <Path d={path} fill={color} opacity={current ? 1 : 0.75} />
                    <CameraCompass {...compass} />
                </>
            ) : (
                <>
                    <Path d={path} stroke={color} strokeDasharray="2 3" fill="none" />
                    {current && <Path d={path} stroke={color} strokeWidth={2} opacity={0.42} fill="none" />}
                    <DialText
                        halo={halo}
                        x={guide.u.x - guide.v.x * zeroOffset}
                        y={guide.u.y - guide.v.y * zeroOffset + 8 / 3}
                        fontSize={8}
                        fill={color}
                    >
                        0
                    </DialText>
                </>
            )}
        </G>
    );
};
