import { FC, useEffect, useRef, useState } from "react";
import { GestureResponderEvent, StyleSheet, View } from "react-native";
import Svg, { Circle, G, Line, Path, Polygon, Text } from "react-native-svg";
import { useTheme } from "@ui";
import {
    Animatrix, CameraAxis, cameraAxisColors, cameraGuideViewBox, cameraScale, compassLabelRadius,
    getBearingAtPoint, getCameraGlyph, getCameraGuidePoint, getCameraGuides, guideCenter, startCameraDrag,
} from "@the-dead-planet/machine-ward-gears-route-story-common";

const [left, top, width, height] = cameraGuideViewBox.split(" ").map(Number);
const styles = StyleSheet.create({
    drawing: { width, height },
});

interface Props {
    animatrix: Animatrix;
    values: Record<CameraAxis, number> & { showRollDial: boolean };
    onChange: (axis: CameraAxis, value: number) => void;
}

export const CameraRotation: FC<Props> = ({ animatrix, values, onChange }) => {
    const theme = useTheme();
    const color = (axis: CameraAxis) => theme.resolveAppearance("ghost", cameraAxisColors[axis]).glyphs;
    const { surface, glyphs } = theme.resolveAppearance("fill", "neutral");
    const { guides, nearest, pitchCenter } = getCameraGuides(values);
    const { start, shaftBehind, faces, bearingMarker } = getCameraGlyph(values);
    const [active, setActive] = useState<CameraAxis>();
    const drag = useRef<{
        identifier: number;
        axis: CameraAxis;
        move: (x: number, y: number) => number;
    } | null>(null);

    useEffect(() => () => {
        if (drag.current) {
            animatrix.endMastDrag();
        }
    }, [animatrix]);

    const begin = ({ nativeEvent }: GestureResponderEvent) => {
        const pointer = { x: left + nativeEvent.locationX, y: top + nativeEvent.locationY };
        const grip = nearest(pointer);
        const fromRing = Math.hypot(grip.target.x - pointer.x, grip.target.y - pointer.y) > 15;
        const { axis, center, guide } = fromRing ? guides[0] : grip;
        const point = { x: pointer.x - center.x, y: pointer.y - center.y };
        const angle = fromRing ? getBearingAtPoint(guide, point) : undefined;
        if (fromRing) {
            const ring = getCameraGuidePoint(guide, angle ?? 0);
            if (angle === undefined || Math.hypot(ring.x - point.x, ring.y - point.y) > 12) {
                return;
            }
        }
        const move = startCameraDrag(axis, guide, point, angle ?? values[axis], fromRing);
        drag.current = {
            identifier: nativeEvent.identifier,
            axis,
            move: (x, y) => move({ x: x + left - center.x, y: y + top - center.y }),
        };
        animatrix.beginMastDrag();
        setActive(axis);
        if (angle !== undefined) {
            onChange(axis, angle);
        }
    };
    const move = ({ nativeEvent }: GestureResponderEvent) => {
        const current = drag.current;
        if (current && nativeEvent.identifier === current.identifier) {
            onChange(current.axis, current.move(nativeEvent.locationX, nativeEvent.locationY));
        }
    };
    const end = () => {
        drag.current = null;
        setActive(undefined);
        animatrix.endMastDrag();
    };
    const shaft = (
        <Line
            x1={guideCenter.x + start.x}
            y1={guideCenter.y + start.y}
            x2={pitchCenter.x}
            y2={pitchCenter.y}
            stroke={color("cameraPitch")}
            strokeWidth={2}
        />
    );

    return (
        <View
            style={styles.drawing}
            accessible={false}
            onStartShouldSetResponder={() => true}
            onResponderGrant={begin}
            onResponderMove={move}
            onResponderRelease={end}
            onResponderTerminate={end}
            onResponderTerminationRequest={() => false}
        >
            <Svg pointerEvents="none" width={width} height={height} viewBox={cameraGuideViewBox} accessible={false}>
                {guides.map(({ axis, guide, path, transform }) => (
                    <G key={axis} transform={transform}>
                        {axis === "cameraBearing" ? (
                            <>
                                <Path d={path} fill={color(axis)} />
                                {["N", "E", "S", "W"].map((label, index) => {
                                    const point = getCameraGuidePoint(guide, index * 90, compassLabelRadius(true) / Math.hypot(guide.u.x, guide.v.x));
                                    return (
                                        <Text key={label} x={point.x} y={point.y + 3} fontSize={9} fill={glyphs} textAnchor="middle">
                                            {label}
                                        </Text>
                                    );
                                })}
                            </>
                        ) : (
                            <Path d={path} stroke={color(axis)} strokeWidth={3} fill="none" />
                        )}
                    </G>
                ))}
                {shaftBehind && shaft}
                <G transform={`translate(${guideCenter.x} ${guideCenter.y}) scale(${cameraScale})`}>
                    {faces.map(({ index, points, opacity }) => (
                        <Polygon key={index} points={points} fill={glyphs} opacity={opacity} stroke={surface} />
                    ))}
                    <Polygon points={bearingMarker} fill={color("cameraBearing")} />
                </G>
                {!shaftBehind && shaft}
                {guides.map(({ axis, target }) => (
                    <Circle
                        key={axis}
                        cx={target.x}
                        cy={target.y}
                        r={active === axis ? 9 : 6}
                        fill={color(axis)}
                        stroke={surface}
                        strokeWidth={2}
                    />
                ))}
            </Svg>
        </View>
    );
};
