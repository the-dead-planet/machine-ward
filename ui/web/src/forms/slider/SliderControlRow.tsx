import { FC } from "react";
import classNames from "classnames";
import { SliderControlRowProps } from "@ui";
import { CompanionNumberInput } from "../number-input/CompanionNumberInput";
import { StepControls } from "../step-controls";
import styles from "./slider.module.css";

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
}) => (
    <div className={classNames(styles["control-row"], orientation === "vertical" && styles["vertical-controls"])}>
        {showStepControls ? (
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
                showStepControls={orientation !== "vertical"}
                ariaLabel={`${ariaLabel ?? "Slider"} (#)`}
            />
        ) : null}
    </div>
);
