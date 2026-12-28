import { FC, useRef, useState } from "react";
import { View, Text as NativeText, TextInput, StyleSheet, useWindowDimensions, type ViewInstance } from "react-native";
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
import { Label, textHaloOffsets } from "../../design-system/typography";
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
    prepend: {
        alignSelf: "center",
        flexShrink: 0,
        marginStart: Number.parseInt(Theme.spacing.xs, 10),
    },
    input: {
        paddingHorizontal: Number.parseInt(Theme.spacing.xs, 10),
        flex: 1,
        boxSizing: "border-box",
        borderWidth: 0,
        borderRadius: 0,
    },
    unit: {
        alignSelf: "center",
        marginHorizontal: 4,
    },
    digits: {
        fontFamily: resolveMobileFont(FontType.Numeric).fontFamily,
        fontVariant: ["tabular-nums"],
        includeFontPadding: false,
        textAlignVertical: "center",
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

export const NumberInput: FC<NumberInputProps & {
    digitStyle?: { fontSize?: number; paddingHorizontal?: number };
    digitHalo?: string;
}> = ({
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
    digitStyle,
    digitHalo,
    onChange,
    disabled = false,
    highlighted = false,
    ariaLabel,
    prepend,
    unit,
    textAlign,
    min,
    max,
    step,
    clampToBounds = false,
    autoSelect = false,
    commitOnBlur = false,
    showStepControls = true,
    stepControlGap = 0,
    stepControlIconSize,
    stepControlMinHeight = 0,
    stepTooltips,
    stepTooltipPlacement,
}) => {
    const theme = useTheme();
    const steppersRef = useRef<ViewInstance>(null);
    const tooltipAnchorRef = stepTooltipPlacement === "top" ? steppersRef : undefined;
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
    const digitSize = digitStyle?.fontSize ?? controlSize.fontSize;
    const fieldHeight = showStepControls
        ? Math.max(controlSize.height, 2 * (stepControlMinHeight + appearance.border.width)) + stepControlGap
        : controlSize.height;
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
    const paddingHorizontal = digitStyle?.paddingHorizontal ?? (variant === "ghost" ? 2 : styles.input.paddingHorizontal);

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
                        height: fieldHeight,
                        outlineStyle: "solid",
                        outlineWidth: focused ? 2 : 0,
                        outlineOffset: 2,
                        outlineColor: appearance.effects.glowColor,
                    },
                ]}
            >
                {prepend ? (
                    <View style={styles.prepend}>
                        {typeof prepend === "function" ? prepend(appearance.glyphs) : prepend}
                    </View>
                ) : null}
                {digitHalo && fitContent && (
                    <View pointerEvents="none" aria-hidden style={{ width: 0, justifyContent: "center" }}>
                        {textHaloOffsets.map((offset, index) => (
                            <NativeText
                                key={index}
                                accessible={false}
                                style={[styles.digits, {
                                    position: "absolute",
                                    left: paddingHorizontal + (textAlign === "right" ? 2 : 0),
                                    fontSize: digitSize,
                                    color: digitHalo,
                                    transform: [offset],
                                }]}
                            >
                                {inputValue}
                            </NativeText>
                        ))}
                    </View>
                )}
                <TextInput
                    style={[
                        styles.input,
                        styles.digits,
                        {
                            color: appearance.glyphs,
                            fontSize: digitSize,
                            textAlign,
                            height: "100%",
                            paddingVertical: 0,
                            paddingHorizontal,
                        },
                        fitContent && {
                            flex: 0,
                            width: Math.ceil(Math.max(1, inputValue.length) * digitSize * fontScale / 2) + paddingHorizontal * 2 + 2,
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
                    <NativeText
                        style={[
                            styles.unit,
                            styles.digits,
                            {
                                color: appearance.glyphs,
                                fontSize: digitSize,
                            },
                        ]}
                    >
                        {unit}
                    </NativeText>
                ) : null}
                {showStepControls ? (
                    <View
                        ref={steppersRef}
                        collapsable={tooltipAnchorRef ? false : undefined}
                        style={[
                            styles.steppers,
                            {
                                gap: stepControlGap,
                                minWidth: stepControlIconSize === undefined ? undefined : controlSize.iconSize + styles.stepper.paddingHorizontal * 2,
                                borderLeftColor: appearance.border.color,
                                borderLeftWidth: appearance.border.width,
                            },
                        ]}
                    >
                        <Button
                            icon={Icons.NounProject.ChevronDownSingle}
                            iconSize={stepControlIconSize}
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
                            tooltipAnchorRef={tooltipAnchorRef}
                            accessibilityLabel={
                                ariaLabel ? `${ariaLabel} (+)` : "+"
                            }
                            style={styles.stepper}
                        />
                        <Button
                            icon={Icons.NounProject.ChevronDownSingle}
                            iconSize={stepControlIconSize}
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
                            tooltipAnchorRef={tooltipAnchorRef}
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
