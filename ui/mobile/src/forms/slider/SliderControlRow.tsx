import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { DEFAULT_SIZE, SliderControlRowProps, useTheme } from "@ui";
import { CompanionNumberInput } from "../number-input/CompanionNumberInput";
import { StepControls } from "../step-controls";

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
    },
    vertical: {
        flexDirection: "column",
    },
    stepControls: {
        flex: 1,
        minWidth: 0,
    },
});

export const SliderControlRow: FC<SliderControlRowProps> = ({
    value,
    onChange,
    min,
    max,
    step,
    ariaLabel,
    orientation,
    showNumberInput = false,
    numberInputProps,
    showStepControls = false,
    stepControlsProps,
    variant,
    children,
    ...appearanceProps
}) => {
    const controlSize =
        useTheme().sizes.control[appearanceProps.size ?? DEFAULT_SIZE];
    const vertical = orientation === "vertical";

    return (
        <View
            pointerEvents="box-none"
            style={[
                styles.row,
                vertical && styles.vertical,
                { gap: controlSize.gap, minHeight: controlSize.height },
            ]}
        >
            {showStepControls ? (
                <View pointerEvents="box-none" style={vertical ? undefined : styles.stepControls}>
                    <StepControls
                        {...appearanceProps}
                        {...stepControlsProps}
                        value={value}
                        onChange={onChange}
                        min={min}
                        max={max}
                        step={step}
                        orientation={orientation}
                        disabled={
                            appearanceProps.disabled || stepControlsProps?.disabled
                        }
                        ariaLabel={ariaLabel}
                    >
                        {children}
                    </StepControls>
                </View>
            ) : (
                children
            )}
            {showNumberInput ? (
                <CompanionNumberInput
                    {...appearanceProps}
                    {...numberInputProps}
                    variant={numberInputProps?.variant ?? variant}
                    value={value}
                    onChange={(nextValue) => onChange?.(nextValue)}
                    min={min}
                    max={max}
                    step={step}
                    disabled={appearanceProps.disabled || !onChange}
                    showStepControls={!vertical}
                    ariaLabel={`${ariaLabel ?? "Slider"} (#)`}
                />
            ) : null}
        </View>
    );
};
