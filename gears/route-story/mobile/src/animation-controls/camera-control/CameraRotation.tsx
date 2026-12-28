import { ComponentProps, FC, useEffect, useRef, useState } from "react";
import { GestureResponderEvent, StyleSheet, View } from "react-native";
import Svg, { Defs, G, Line, Path, Polygon, RadialGradient, Rect, Stop, Text } from "react-native-svg";
import { resolveMobileFont } from "@mobile-ui";
import { FontType, useTheme } from "@ui";
import {
    Animatrix, bearingGrip, CameraAxis, cameraAxisColors, cameraGuideViewBox, cameraScale, getCameraGripTransform,
    getBearingAtPoint, getCameraGlyph, getCameraGuidePoint, getCameraGuides, getCompassMarkings, guideCenter, pitchGrip, startCameraDrag,
} from "@the-dead-planet/machine-ward-gears-route-story-common";

const [left, top, drawingWidth, drawingHeight] = cameraGuideViewBox.split(" ").map(Number);
const tickFont = resolveMobileFont(FontType.Numeric).fontFamily;
const cardinalFont = resolveMobileFont(FontType.Numeric, 700).fontFamily;
const haloStops = {
    dark: [[0, 0.75], [0.19, 0.5], [0.6, 0.2], [1, 0]],
    light: [[0.19, 0.8], [0.6, 0.4], [1, 0]],
};
const styles = StyleSheet.create({
    target: {
        position: "absolute",
    },
});

const DialText: FC<ComponentProps<typeof Text> & { halo: string }> = ({ halo, ...props }) => (
    <G textAnchor="middle">
        <Text {...props} stroke={halo} strokeWidth={2} strokeLinejoin="round" />
        <Text {...props} />
    </G>
);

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
    const { guides, nearest, pitchCenter, zeroOffset } = getCameraGuides(values);
    const bearing = guides[0];
    const markings = getCompassMarkings(bearing.guide, compact);
    const gripRadius = compact ? 18 : 12;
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

    const begin = ({ nativeEvent }: GestureResponderEvent, x: number, y: number) => {
        const pointer = { x: x + nativeEvent.locationX / scale, y: y + nativeEvent.locationY / scale };
        const grip = nearest(pointer);
        const fromRing = Math.hypot(grip.target.x - pointer.x, grip.target.y - pointer.y) > gripRadius;
        const { axis, center, guide } = fromRing ? bearing : grip;
        const point = { x: pointer.x - center.x, y: pointer.y - center.y };
        const angle = fromRing ? getBearingAtPoint(guide, point) : undefined;
        const move = startCameraDrag(axis, guide, point, angle ?? values[axis], fromRing);
        const { pageX, pageY } = nativeEvent;
        drag.current = {
            identifier: nativeEvent.identifier,
            axis,
            move: (x, y) => move({ x: point.x + (x - pageX) / scale, y: point.y + (y - pageY) / scale }),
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
            onChange(current.axis, current.move(nativeEvent.pageX, nativeEvent.pageY));
        }
    };
    const end = () => {
        drag.current = null;
        setActive(undefined);
        animatrix.endMastDrag();
    };
    const target = (key: string, x: number, y: number, radius: number) => (
        <View
            key={key}
            style={[styles.target, {
                left: (x - radius - left) * scale,
                top: (y - radius - top) * scale,
                width: 2 * radius * scale,
                height: 2 * radius * scale,
            }]}
            accessible={false}
            onStartShouldSetResponder={() => true}
            onResponderGrant={(event) => begin(event, x - radius, y - radius)}
            onResponderMove={move}
            onResponderRelease={end}
            onResponderTerminate={end}
            onResponderTerminationRequest={() => false}
        />
    );
    const shaft = (
        <Line
            x1={guideCenter.x + start.x}
            y1={guideCenter.y + start.y}
            x2={pitchCenter.x}
            y2={pitchCenter.y}
            stroke={color("cameraPitch")}
            strokeWidth={1.25}
            strokeLinecap="round"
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
                {guides.map(({ axis, guide, path, transform }) => (
                    <G key={axis} transform={transform}>
                        {axis === "cameraBearing" ? (
                            <>
                                <Path d={path} fill={color(axis)} opacity={active === axis ? 1 : 0.75} />
                                {markings.map(({ label, cardinal, start, end, position }) => {
                                    const fontSize = cardinal ? (compact ? 12 : 10) : (compact ? 10 : 8);
                                    return (
                                        <G key={label}>
                                            {!cardinal && <Line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={color(axis)} />}
                                            <DialText
                                                halo={halo}
                                                x={position.x}
                                                y={position.y + fontSize / 3}
                                                fontSize={fontSize}
                                                fontFamily={cardinal ? cardinalFont : tickFont}
                                                fill={outline}
                                            >
                                                {label}
                                            </DialText>
                                        </G>
                                    );
                                })}
                            </>
                        ) : (
                            <>
                                <Path d={path} stroke={color(axis)} strokeDasharray="2 3" fill="none" />
                                {active === axis && <Path d={path} stroke={color(axis)} strokeWidth={2} opacity={0.42} fill="none" />}
                                <DialText
                                    halo={halo}
                                    x={guide.u.x - guide.v.x * zeroOffset}
                                    y={guide.u.y - guide.v.y * zeroOffset + 8 / 3}
                                    fontSize={8}
                                    fontFamily={tickFont}
                                    fill={color(axis)}
                                >
                                    0
                                </DialText>
                            </>
                        )}
                    </G>
                ))}
                {shaftBehind && shaft}
                <G transform={`translate(${guideCenter.x} ${guideCenter.y}) scale(${cameraScale})`}>
                    {faces.map(({ index, points, opacity }) => (
                        <Polygon key={index} points={points} fill={glyphs} opacity={opacity} stroke={outline} strokeWidth={1.1 / cameraScale} strokeLinejoin="round" />
                    ))}
                    <Polygon points={bearingMarker} fill={outline} stroke={outline} />
                </G>
                {!shaftBehind && shaft}
                {guides.map(({ axis, transform, guide }) => {
                    const grip = diagram.resolveAppearance("fill-inverse", cameraAxisColors[axis], cameraAxisColors[axis], active === axis ? "active-pressed" : "default");
                    return (
                        <G key={axis} transform={transform}>
                            <Polygon
                                points={axis === "cameraBearing" ? bearingGrip : pitchGrip}
                                transform={getCameraGripTransform(guide, values[axis])}
                                fill={grip.surface}
                                stroke={grip.border.color}
                                strokeWidth={1.5}
                            />
                        </G>
                    );
                })}
            </Svg>
            {markings.map(({ label }, index) => {
                const point = getCameraGuidePoint(bearing.guide, index * 30);
                return target(label, bearing.center.x + point.x, bearing.center.y + point.y, 9);
            })}
            {guides.map(({ axis, target: point }) => target(axis, point.x, point.y, gripRadius))}
        </View>
    );
};
