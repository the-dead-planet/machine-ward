import { FC } from "react";
import { StyleSheet, View } from "react-native";
import {
    addDecimalStep,
    DEFAULT_COLOR,
    DEFAULT_SURFACE_VARIANT,
    DEFAULT_SIZE,
    Icons,
    StepControlsProps,
    useStepRepeat,
} from "@ui";
import { Button } from "../../gizmos/button";

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    control: {
        flex: 1,
        minWidth: 0,
    },
    vertical: {
        flexDirection: "column",
    },
});

export const StepControls: FC<StepControlsProps & { gap?: number }> = ({
    gap = styles.container.gap,
    children,
    highlightColor,
    glyphsShade,
    highlightGlyphsShade,
    highlighted,
    color = DEFAULT_COLOR,
    variant = DEFAULT_SURFACE_VARIANT,
    size = DEFAULT_SIZE,
    value,
    onChange,
    min,
    max,
    step = 1,
    orientation = "horizontal",
    disabled = false,
    ariaLabel,
}) => {
    const stepRepeat = useStepRepeat({
        value,
        onChange,
        step,
        min,
        max,
        disabled: disabled || !onChange,
    });
    const minusIcon =
        variant === "fill-translucent"
            ? Icons.NounProject.MinusOutlined
            : Icons.NounProject.Minus;
    const plusIcon =
        variant === "fill-translucent"
            ? Icons.NounProject.PlusOutlined
            : Icons.NounProject.Plus;

    const renderButton = (direction: -1 | 1) => {
        const increasing = direction === 1;
        const nextValue = addDecimalStep(value, direction * step);
        const outsideBounds = increasing
            ? max !== undefined && nextValue > max
            : min !== undefined && nextValue < min;
        const symbol = increasing ? "+" : "−";

        return (
            <Button
                icon={increasing ? plusIcon : minusIcon}
                color={color}
                variant={variant}
                highlightColor={highlightColor}
                glyphsShade={glyphsShade}
                highlightGlyphsShade={highlightGlyphsShade}
                highlighted={highlighted}
                size={size}
                disabled={disabled || !onChange || outsideBounds}
                onPressIn={() => stepRepeat.start(direction)}
                onPressOut={stepRepeat.stop}
                accessibilityLabel={ariaLabel ? `${ariaLabel} (${symbol})` : symbol}
            />
        );
    };

    const vertical = orientation === "vertical";
    
    return (
        <View style={[styles.container, vertical && styles.vertical, { gap }]}>
            {renderButton(vertical ? 1 : -1)}
            <View style={vertical ? undefined : styles.control}>{children}</View>
            {renderButton(vertical ? -1 : 1)}
        </View>
    );
};
