import { Animated } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { DEFAULT_FILL_VARIANT, DiamondProps, diamondDefaults, getDiamondGeometry, useTheme } from "@ui";
import { useDiamondScale } from "./useDiamondScale";

export const Diamond = ({
    size,
    state,
    color = diamondDefaults.color,
}: DiamondProps) => {
    const theme = useTheme();
    const { dimension, viewBox, scale, layers } = getDiamondGeometry(size, state);
    const animatedScale = useDiamondScale(scale);
    const disabled = state === "disabled" ? theme.resolveAppearance(DEFAULT_FILL_VARIANT, color, color, "disabled") : undefined;
    const colors = {
        border: disabled?.border.color ?? theme.color("neutral", 900),
        separator: theme.color("neutral", 100),
        surface: disabled?.surface ?? theme.color(color),
    };

    return (
        <Animated.View
            style={{ width: dimension, height: dimension, transform: [{ scale: animatedScale }] }}
            pointerEvents="none"
            accessible={false}
        >
            <Svg
                width={dimension}
                height={dimension}
                viewBox={viewBox}
            >
                {layers.map(({ part, points, strokeWidth }, index) => (
                    <Polygon
                        key={index}
                        points={points}
                        fill={strokeWidth ? "none" : colors[part]}
                        stroke={strokeWidth ? colors[part] : undefined}
                        strokeWidth={strokeWidth}
                    />
                ))}
            </Svg>
        </Animated.View>
    );
};
