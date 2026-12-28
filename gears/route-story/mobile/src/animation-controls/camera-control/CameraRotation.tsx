import { FC } from "react";
import { View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { useTheme } from "@ui";
import {
    Animatrix, CameraAxis, cameraAxisColors, cameraGuideViewBox, getCameraGuidePoint, getCameraGuides, getCompassMarkings,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { CameraAxisGuide } from "./CameraAxisGuide";
import { CameraAxisGrip } from "./CameraAxisGrip";
import { CameraPoseGlyph } from "./CameraPoseGlyph";
import { useCameraAxisDrag } from "./useCameraAxisDrag";

const [left, top, drawingWidth, drawingHeight] = cameraGuideViewBox.split(" ").map(Number);
const haloStops = {
    dark: [[0, 0.75], [0.19, 0.5], [0.6, 0.2], [1, 0]],
    light: [[0.19, 0.8], [0.6, 0.4], [1, 0]],
};

interface Props {
    animatrix: Animatrix;
    values: Record<CameraAxis, number> & { showRollDial: boolean };
    onChange: (axis: CameraAxis, value: number) => void;
    compact: boolean;
    width: number;
    height: number;
}

export const CameraRotation: FC<Props> = ({ animatrix, values, onChange, compact, width, height }) => {
    const theme = useTheme();
    const diagram = theme.forMode(theme.otherMode);
    const scale = width / drawingWidth;
    const color = (axis: CameraAxis) => diagram.color(cameraAxisColors[axis], diagram.isDark ? 700 : 300);
    const outline = diagram.color("neutral", diagram.isDark ? 900 : 50);
    const halo = theme.color("neutral", theme.isDark ? 900 : 50);
    const { glyphs } = diagram.resolveAppearance("ghost", "neutral");
    const geometry = getCameraGuides(values);
    const { guides, pitchCenter, zeroOffset } = geometry;
    const bearing = guides[0];
    const markings = getCompassMarkings(bearing.guide, compact);
    const gripRadius = compact ? 18 : 12;
    const { active, begin, move, end } = useCameraAxisDrag(animatrix, values, geometry, scale, gripRadius, onChange);

    const target = (key: string, x: number, y: number, radius: number) => (
        <View
            key={key}
            style={{
                position: "absolute",
                left: (x - radius - left) * scale,
                top: (y - radius - top) * scale,
                width: 2 * radius * scale,
                height: 2 * radius * scale,
            }}
            accessible={false}
            onStartShouldSetResponder={() => true}
            onResponderGrant={(event) => begin(event, x - radius, y - radius)}
            onResponderMove={move}
            onResponderRelease={end}
            onResponderTerminate={end}
            onResponderTerminationRequest={() => false}
        />
    );

    return (
        <View style={{ width, height }} pointerEvents="box-none">
            <Svg pointerEvents="none" width={width} height={height} viewBox={cameraGuideViewBox} accessible={false}>
                <Defs>
                    <RadialGradient id="halo" cx="50%" cy="60%" rx={theme.isDark ? "46%" : "44%"} ry="40%">
                        {haloStops[theme.mode].map(([offset, opacity]) => (
                            <Stop key={offset} offset={offset} stopColor={halo} stopOpacity={opacity} />
                        ))}
                    </RadialGradient>
                </Defs>
                <Rect x={left} y={top} width={drawingWidth} height={drawingHeight} fill="url(#halo)" />
                {guides.map((item) => (
                    <CameraAxisGuide
                        key={item.axis}
                        item={item}
                        current={active === item.axis}
                        compact={compact}
                        markings={markings}
                        zeroOffset={zeroOffset}
                        color={color(item.axis)}
                        outline={outline}
                        halo={halo}
                    />
                ))}
                <CameraPoseGlyph
                    values={values}
                    shaftEnd={pitchCenter}
                    shaftColor={color("cameraPitch")}
                    glyphs={glyphs}
                    outline={outline}
                />
                {guides.map((item) => (
                    <CameraAxisGrip
                        key={item.axis}
                        item={item}
                        current={active === item.axis}
                        angle={values[item.axis]}
                        diagram={diagram}
                    />
                ))}
            </Svg>
            {markings.map(({ label }, index) => {
                const point = getCameraGuidePoint(bearing.guide, index * 30);
                return target(label, bearing.center.x + point.x, bearing.center.y + point.y, 9);
            })}
            {guides.map(({ axis, target: point }) => target(axis, point.x, point.y, gripRadius))}
        </View>
    );
};
