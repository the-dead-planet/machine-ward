import { FC } from "react";
import { Animated, StyleSheet, View, ViewStyle } from "react-native";
import {
    DEFAULT_COLOR,
    DEFAULT_FILL_VARIANT,
    DEFAULT_SIZE,
    FontType,
    getSliderRatio,
    SliderProps,
    useTheme,
    VERTICAL_SLIDER_TRACK_HEIGHT_IN_CONTROLS,
} from "@ui";
import { useSliderInteraction } from "./useSliderInteraction";
import { useActiveGlow } from "../../motion/useActiveGlow";
import { SliderRangeTrack } from "./SliderRangeTrack";
import { Text } from "../../design-system/typography";

const styles = StyleSheet.create({
    slider: {
        flex: 1,
        minWidth: 0,
        justifyContent: "center",
    },
    hitArea: {
        justifyContent: "center",
    },
    vertical: {
        flex: 0,
    },
    track: {
        position: "relative",
    },
    verticalTrack: {
        position: "absolute",
        transform: [{ rotate: "-90deg" }],
    },
    trackCap: {
        position: "absolute",
        transform: [{ rotate: "45deg" }],
    },
    progress: {
        height: "100%",
    },
    thumb: {
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        alignItems: "center",
        justifyContent: "center",
    },
    thumbLabel: {
        position: "absolute",
        width: 24,
        textAlign: "center",
        fontSize: 6,
        lineHeight: 7,
        fontWeight: "600",
        letterSpacing: -0.3,
        includeFontPadding: false,
        transform: [{ rotate: "-45deg" }, { scaleX: 0.75 }],
    },
    verticalLabel: {
        transform: [{ rotate: "45deg" }, { scaleX: 0.75 }],
    },
});

type Props = Pick<
    SliderProps,
    | "value"
    | "onChange"
    | "min"
    | "max"
    | "step"
    | "color"
    | "highlightColor"
    | "size"
    | "variant"
    | "activeGlow"
    | "highlighted"
    | "disabled"
    | "ariaLabel"
    | "ranges"
    | "orientation"
    | "thumbLabel"
> & { verticalTrackHeight?: number };

export const SliderTrack: FC<Props> = ({
    value,
    ranges,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    color = DEFAULT_COLOR,
    highlightColor = color,
    size = DEFAULT_SIZE,
    variant = DEFAULT_FILL_VARIANT,
    activeGlow = "none",
    highlighted = false,
    disabled = false,
    ariaLabel = "Slider",
    orientation,
    thumbLabel,
    verticalTrackHeight,
}) => {
    const theme = useTheme();
    const controlSize = theme.sizes.control[size];
    const { thumbSize, trackThickness } = controlSize;
    const thumbRadius = thumbSize / Math.SQRT2;
    const vertical = orientation === "vertical";
    const height = vertical
        ? verticalTrackHeight ?? controlSize.height * VERTICAL_SLIDER_TRACK_HEIGHT_IN_CONTROLS
        : controlSize.height;
    const { state, focused, length, interaction, adjustValue } =
        useSliderInteraction({
            value,
            min,
            max,
            step,
            disabled,
            highlighted,
            onChange,
            orientation,
        }, thumbRadius);
    const appearance = theme.resolveAppearance(
        variant,
        color,
        highlightColor,
        state,
    );
    const filledTrackColor =
        state === "hover-focus" || state === "active-pressed"
            ? variant === "fill"
                ? appearance.surface
                : appearance.border.color
            : theme.color(color, 500);
    const boxShadow = useActiveGlow(
        activeGlow,
        state === "hover-focus" || state === "active-pressed",
        highlightColor,
    );
    const unfilledTrackColor = theme.color(
        color,
        theme.mode === "light" ? 300 : 700,
    );
    const trackCapSize = trackThickness / Math.SQRT2;
    const trackCapGeometry: ViewStyle = {
        width: trackCapSize,
        height: trackCapSize,
        top: (trackThickness - trackCapSize) / 2,
    };
    const fillWidth = length * getSliderRatio(value, min, max);

    return (
        <View
            pointerEvents="box-none"
            style={[styles.slider, { height }, vertical && styles.vertical, vertical && { width: controlSize.height }]}
        >
            <View
                {...interaction}
                accessible
                accessibilityRole="adjustable"
                accessibilityLabel={ariaLabel}
                accessibilityState={{ disabled }}
                accessibilityValue={{ min, max, now: value }}
                accessibilityActions={[
                    { name: "increment" },
                    { name: "decrement" },
                ]}
                onAccessibilityAction={(event) => {
                    if (event.nativeEvent.actionName === "increment") {
                        adjustValue(1);
                    } else if (event.nativeEvent.actionName === "decrement") {
                        adjustValue(-1);
                    }
                }}
                focusable={!disabled}
                style={[
                    styles.hitArea,
                    {
                        height,
                        // Expand the touch bounds without moving the track endpoints.
                        [vertical ? "marginVertical" : "marginHorizontal"]: thumbSize / 2 - thumbRadius,
                        outlineStyle: "solid",
                        outlineWidth: focused ? 2 : 0,
                        outlineOffset: 2,
                        outlineColor: appearance.effects.glowColor,
                    },
                ]}
            >
                <View
                    pointerEvents="none"
                    style={[
                        styles.track,
                        { height: trackThickness },
                        vertical
                            ? [
                                styles.verticalTrack,
                                {
                                    width: length,
                                    left: (controlSize.height - length) / 2,
                                    top: (height - trackThickness) / 2,
                                },
                            ]
                            : { marginHorizontal: thumbRadius },
                    ]}
                >
                    <SliderRangeTrack
                        ranges={ranges}
                        color={color}
                        min={min}
                        max={max}
                        width={length}
                        trackThickness={trackThickness}
                    />
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: unfilledTrackColor }]} />
                    <View
                        style={[
                            styles.trackCap,
                            trackCapGeometry,
                            {
                                left: -trackCapSize / 2,
                                backgroundColor: filledTrackColor,
                            },
                        ]}
                    />
                    <View
                        style={[
                            styles.trackCap,
                            trackCapGeometry,
                            {
                                right: -trackCapSize / 2,
                                backgroundColor: unfilledTrackColor,
                            },
                        ]}
                    />
                    <View
                        style={[
                            styles.progress,
                            {
                                width: fillWidth,
                                backgroundColor: filledTrackColor,
                            },
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.thumb,
                            {
                                left: fillWidth - thumbSize / 2,
                                top: (trackThickness - thumbSize) / 2,
                                width: thumbSize,
                                height: thumbSize,
                                backgroundColor: appearance.surface,
                                borderColor: appearance.border.color,
                                borderWidth: appearance.border.width * 2,
                                boxShadow,
                            },
                        ]}
                    >
                        {thumbLabel && (
                            <Text
                                accessible={false}
                                fontType={FontType.Numeric}
                                style={[styles.thumbLabel, vertical && styles.verticalLabel, { color: appearance.glyphs }]}
                            >
                                {thumbLabel}
                            </Text>
                        )}
                    </Animated.View>
                </View>
            </View>
        </View>
    );
};
