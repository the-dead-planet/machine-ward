import { FC } from "react";
import classNames from "classnames";
import {
    addDecimalStep,
    DEFAULT_COLOR,
    DEFAULT_SURFACE_VARIANT,
    DEFAULT_SIZE,
    Icons,
    StepControlsProps,
} from "@ui";
import { Button } from "../../gizmos/button";
import { useStepRepeatButton } from "./useStepRepeatButton";
import styles from "./step-controls.module.css";

export const StepControls: FC<StepControlsProps> = ({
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
    const getStepButtonProps = useStepRepeatButton({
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
                {...getStepButtonProps(direction)}
                icon={increasing ? plusIcon : minusIcon}
                color={color}
                variant={variant}
                highlightColor={highlightColor}
                glyphsShade={glyphsShade}
                highlightGlyphsShade={highlightGlyphsShade}
                highlighted={highlighted}
                size={size}
                disabled={disabled || !onChange || outsideBounds}
                aria-label={ariaLabel ? `${ariaLabel} (${symbol})` : symbol}
            />
        );
    };

    const vertical = orientation === "vertical";
    
    return (
        <div className={classNames(styles.container, vertical && styles.vertical)}>
            {renderButton(vertical ? 1 : -1)}
            <div className={styles.control}>{children}</div>
            {renderButton(vertical ? -1 : 1)}
        </div>
    );
};
