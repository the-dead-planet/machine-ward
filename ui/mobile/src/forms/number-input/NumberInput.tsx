import { FC, useState } from "react";
import { View, TextInput, StyleSheet, useWindowDimensions } from "react-native";
import {
    DEFAULT_COLOR,
    DEFAULT_FILL_VARIANT,
    DEFAULT_SIZE,
    FontType,
    getNextNumberStep,
    Icons,
    NumberInputProps,
    useNumberInputDraft,
    Theme,
    ThemeAppearanceState,
    useStepRepeat,
    useTheme,
} from "@ui";
import { Button } from "../../gizmos/button";
import { Label, Text } from "../../design-system/typography";
import { resolveMobileFont } from "../../design-system/typography/fontFamily";

const styles = StyleSheet.create({
    container: {
        rowGap: 4,
    },
    field: {
        flexDirection: "row",
        alignItems: "stretch",
        boxSizing: "border-box",
        borderRadius: 0,
        overflow: "hidden",
    },
    input: {
        paddingHorizontal: Number.parseInt(Theme.spacing.xs, 10),
        flex: 1,
        boxSizing: "border-box",
        borderWidth: 0,
        borderRadius: 0,
        fontFamily: resolveMobileFont(FontType.Numeric).fontFamily,
        fontVariant: ["tabular-nums"],
    },
    unit: {
        alignSelf: "center",
        marginHorizontal: 4,
        fontFamily: resolveMobileFont(FontType.Numeric).fontFamily,
        fontVariant: ["tabular-nums"],
    },
    steppers: {
        flexShrink: 0,
        borderLeftWidth: 1,
    },
    stepper: {
        flex: 1,
        height: "auto",
        minWidth: 0,
        minHeight: 0,
        paddingHorizontal: 2,
        paddingVertical: 0,
        borderRadius: 0,
    },
});

export const NumberInput: FC<NumberInputProps> = ({
    color = DEFAULT_COLOR,
    glyphsShade,
    highlightColor = color,
    highlightGlyphsShade,
    size = DEFAULT_SIZE,
    variant = DEFAULT_FILL_VARIANT,
    label,
    value,
    displayValue = value,
    fitContent = false,
    onChange,
    disabled = false,
    highlighted = false,
    ariaLabel,
    unit,
    textAlign,
    min,
    max,
    step,
    clampToBounds = false,
    autoSelect = false,
    commitOnBlur = false,
    showStepControls = true,
    stepTooltips,
    stepTooltipPlacement,
}) => {
    const theme = useTheme();
    const { fontScale } = useWindowDimensions();
    const [focused, setFocused] = useState(false);
    const state: ThemeAppearanceState = disabled
        ? "disabled"
        : highlighted
          ? "active-pressed"
          : focused
            ? "hover-focus"
            : "default";
    const appearance = theme.resolveAppearance(
        variant,
        color,
        highlightColor,
        state,
        glyphsShade,
        highlightGlyphsShade,
    );
    const controlSize = theme.sizes.control[size];
    const incrementDisabled = disabled || getNextNumberStep(value, step ?? 1, min, max, clampToBounds) === undefined;
    const decrementDisabled = disabled || getNextNumberStep(value, -(step ?? 1), min, max, clampToBounds) === undefined;
    const stepRepeat = useStepRepeat({
        value,
        onChange,
        step,
        min,
        max,
        disabled,
        clampToBounds,
    });

    const { draft, change, commit } = useNumberInputDraft(onChange, commitOnBlur);
    const inputValue = draft ?? String(displayValue);
    const paddingHorizontal = variant === "ghost" ? 2 : styles.input.paddingHorizontal;

    const handleFocus = () => setFocused(true);
    const handleBlur = () => {
        setFocused(false);
        commit();
    };

    return (
        <View style={styles.container}>
            {label ? (
                <Label
                    color={color}
                    highlightColor={highlightColor}
                    shade={glyphsShade}
                    highlightShade={highlightGlyphsShade}
                    appearanceState={state}
                    style={{ fontSize: controlSize.fontSize }}
                >
                    {label}
                </Label>
            ) : null}
            <View
                style={[
                    styles.field,
                    {
                        backgroundColor: appearance.surface,
                        borderColor: appearance.border.color,
                        borderWidth: appearance.border.width,
                        height: controlSize.height,
                        outlineStyle: "solid",
                        outlineWidth: focused ? 2 : 0,
                        outlineOffset: 2,
                        outlineColor: appearance.effects.glowColor,
                    },
                ]}
            >
                <TextInput
                    style={[
                        styles.input,
                        {
                            color: appearance.glyphs,
                            fontSize: controlSize.fontSize,
                            textAlign,
                            height: "100%",
                            paddingVertical: 0,
                            paddingHorizontal,
                        },
                        fitContent && {
                            flex: 0,
                            width: Math.ceil(Math.max(1, inputValue.length) * controlSize.fontSize * fontScale / 2) + paddingHorizontal * 2 + 2,
                        },
                    ]}
                    value={inputValue}
                    onChangeText={change}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    keyboardType="decimal-pad"
                    returnKeyType={commitOnBlur ? "done" : undefined}
                    selectTextOnFocus={autoSelect}
                    accessibilityLabel={
                        ariaLabel ||
                        (typeof label === "string" ? label : undefined)
                    }
                    editable={!disabled}
                />
                {unit ? (
                    <Text
                        fontType={FontType.Numeric}
                        style={[
                            styles.unit,
                            {
                                color: appearance.glyphs,
                                fontSize: controlSize.fontSize,
                            },
                        ]}
                    >
                        {unit}
                    </Text>
                ) : null}
                {showStepControls ? (
                    <View
                        style={[
                            styles.steppers,
                            { borderLeftColor: appearance.border.color, borderLeftWidth: appearance.border.width },
                        ]}
                    >
                        <Button
                            icon={Icons.NounProject.ChevronDownSingle}
                            iconRotateZ={180}
                            color={color}
                            highlightColor={highlightColor}
                            highlightGlyphsShade={highlightGlyphsShade}
                            glyphsShade={glyphsShade}
                            size={size}
                            variant={variant === "ghost" ? variant : undefined}
                            disabled={incrementDisabled}
                            highlighted={highlighted}
                            onPress={stepTooltips?.increase ? () => stepRepeat.changeBy(1) : undefined}
                            onPressIn={stepTooltips?.increase ? undefined : () => stepRepeat.start(1)}
                            onPressOut={stepTooltips?.increase ? undefined : stepRepeat.stop}
                            tooltip={stepTooltips?.increase}
                            tooltipPlacement={stepTooltipPlacement ?? "top"}
                            accessibilityLabel={
                                ariaLabel ? `${ariaLabel} (+)` : "+"
                            }
                            style={styles.stepper}
                        />
                        <Button
                            icon={Icons.NounProject.ChevronDownSingle}
                            color={color}
                            highlightColor={highlightColor}
                            highlightGlyphsShade={highlightGlyphsShade}
                            glyphsShade={glyphsShade}
                            size={size}
                            variant={variant === "ghost" ? variant : undefined}
                            disabled={decrementDisabled}
                            highlighted={highlighted}
                            onPress={stepTooltips?.decrease ? () => stepRepeat.changeBy(-1) : undefined}
                            onPressIn={stepTooltips?.decrease ? undefined : () => stepRepeat.start(-1)}
                            onPressOut={stepTooltips?.decrease ? undefined : stepRepeat.stop}
                            tooltip={stepTooltips?.decrease}
                            tooltipPlacement={stepTooltipPlacement ?? "bottom"}
                            accessibilityLabel={
                                ariaLabel ? `${ariaLabel} (−)` : "−"
                            }
                            style={[
                                styles.stepper,
                                {
                                    borderTopWidth: appearance.border.width,
                                    borderTopColor: appearance.border.color,
                                },
                            ]}
                        />
                    </View>
                ) : null}
            </View>
        </View>
    );
};
