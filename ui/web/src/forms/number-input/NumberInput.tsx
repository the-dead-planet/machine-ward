import {
    ComponentProps,
    CSSProperties,
    FC,
    MouseEvent,
    useId,
    useRef,
} from "react";
import classNames from "classnames";
import {
    DEFAULT_COLOR,
    DEFAULT_FILL_VARIANT,
    DEFAULT_SIZE,
    getNextNumberStep,
    Icons,
    NumberInputProps,
    useNumberInputDraft,
    useTheme,
} from "@ui";
import { Icon } from "../../design-system/icons";
import { Label } from "../../design-system/typography";
import { useStepRepeatButton } from "../step-controls/useStepRepeatButton";
import { Tooltip } from "../../gizmos/tooltip";
import styles from "./number-input.module.css";

const stepDirections: readonly (1 | -1)[] = [1, -1];

export const NumberInput: FC<
    Omit<ComponentProps<"input">, "onChange" | "value" | "type" | "size"> &
        NumberInputProps
> = ({
    id,
    color = DEFAULT_COLOR,
    glyphsShade,
    highlightColor = color,
    highlightGlyphsShade,
    size = DEFAULT_SIZE,
    variant = DEFAULT_FILL_VARIANT,
    label,
    value,
    displayValue,
    fitContent = false,
    onChange,
    min,
    max,
    step,
    clampToBounds = false,
    disabled = false,
    highlighted = false,
    autoSelect = false,
    commitOnBlur = false,
    ariaLabel,
    prepend,
    unit,
    textAlign,
    showStepControls = true,
    stepControlGap = 0,
    stepControlIconSize,
    stepControlMinHeight = 0,
    stepTooltips,
    stepTooltipPlacement,
    className,
    onClick,
    onBlur,
    onKeyDown,
    style,
    ...props
}) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const steppersRef = useRef<HTMLDivElement>(null);
    const theme = useTheme();
    const getStepButtonProps = useStepRepeatButton({
        value,
        onChange,
        step,
        min,
        max,
        disabled,
        clampToBounds,
    });
    const incrementDisabled = disabled || getNextNumberStep(value, step ?? 1, min, max, clampToBounds) === undefined;
    const decrementDisabled = disabled || getNextNumberStep(value, -(step ?? 1), min, max, clampToBounds) === undefined;

    const { draft, change, commit } = useNumberInputDraft(onChange, commitOnBlur);
    const inputValue = draft ?? displayValue ?? value;

    const handleClick = (event: MouseEvent<HTMLInputElement>) => {
        if (autoSelect) {
            event.currentTarget.select();
        }
        onClick?.(event);
    };

    return (
        <div
            data-appearance-mode={theme.mode}
            data-appearance-variant={variant}
            data-appearance-color={color}
            data-appearance-highlight={highlightColor}
            data-highlighted={highlighted || undefined}
            data-disabled={disabled || undefined}
            className={styles.container}
            data-size={size}
            style={
                {
                    "--appearance-default-glyphs-override":
                        glyphsShade === undefined
                            ? undefined
                            : theme.color(color, glyphsShade),
                    "--appearance-hover-focus-glyphs-override":
                        highlightGlyphsShade === undefined
                            ? undefined
                            : theme.color(highlightColor, highlightGlyphsShade),
                    "--appearance-active-pressed-glyphs-override":
                        highlightGlyphsShade === undefined
                            ? undefined
                            : theme.color(highlightColor, highlightGlyphsShade),
                    "--number-input-step-control-gap": `${showStepControls ? stepControlGap : 0}px`,
                    "--number-input-step-control-min-height": `${showStepControls ? stepControlMinHeight : 0}px`,
                } as CSSProperties
            }
        >
            {label ? (
                <Label
                    htmlFor={inputId}
                    color={color}
                    highlightColor={highlightColor}
                    shade={glyphsShade}
                    highlightShade={highlightGlyphsShade}
                    highlighted={highlighted}
                    disabled={disabled}
                    className={styles.label}
                >
                    {label}
                </Label>
            ) : null}
            <div className={styles.field}>
                {prepend ? (
                    <span className={styles.prepend}>
                        {typeof prepend === "function" ? prepend("currentColor") : prepend}
                    </span>
                ) : null}
                <div className={styles["input-with-unit"]}>
                    <input
                        aria-valuetext={unit && inputValue !== "" ? `${inputValue}${unit}` : undefined}
                        {...props}
                        id={inputId}
                        type="number"
                        value={inputValue}
                        onChange={(event) => change(event.currentTarget.value)}
                        onClick={handleClick}
                        onBlur={(event) => {
                            commit();
                            onBlur?.(event);
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (event.defaultPrevented || event.nativeEvent.isComposing) {
                                return;
                            }
                            if (commitOnBlur && event.key === 'Enter') {
                                event.preventDefault();
                                event.currentTarget.blur();
                            } else if (displayValue !== undefined && draft === null && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
                                event.preventDefault();
                                const next = getNextNumberStep(value, (event.key === 'ArrowUp' ? 1 : -1) * (step ?? 1), min, max, clampToBounds);
                                if (next !== undefined) {
                                    onChange(next);
                                }
                            }
                        }}
                        min={min}
                        max={max}
                        step={step ?? (commitOnBlur ? "any" : undefined)}
                        disabled={disabled}
                        aria-label={
                            ariaLabel ||
                            (typeof label === "string" ? label : undefined)
                        }
                        className={classNames(styles.input, fitContent && styles['fit-content'], textAlign && styles[`align-${textAlign}`], className)}
                        style={fitContent ? { '--number-input-characters': Math.max(1, String(inputValue).length), ...style } as CSSProperties : style}
                    />
                    {unit ? <span className={styles.unit}>{unit}</span> : null}
                </div>
                {showStepControls ? (
                    <div className={styles.steppers} data-custom-step-icon-size={stepControlIconSize !== undefined || undefined} ref={steppersRef}>
                        {stepDirections.map((direction) => {
                            const increase = direction === 1;
                            const symbol = increase ? '+' : '−';
                            const tooltip = increase ? stepTooltips?.increase : stepTooltips?.decrease;
                            const button = (
                                <button
                                    key={direction}
                                    {...getStepButtonProps(direction)}
                                    type="button"
                                    className={styles.stepper}
                                    disabled={increase ? incrementDisabled : decrementDisabled}
                                    aria-label={ariaLabel ? `${ariaLabel} (${symbol})` : symbol}
                                >
                                    <Icon
                                        src={Icons.NounProject.ChevronDownSingle}
                                        size={size}
                                        width={stepControlIconSize}
                                        height={stepControlIconSize}
                                        className={increase ? styles.rotate : undefined}
                                    />
                                </button>
                            );
                            return tooltip ? (
                                <Tooltip
                                    key={direction}
                                    color={color}
                                    content={tooltip}
                                    placement={stepTooltipPlacement ?? (increase ? "top" : "bottom")}
                                    anchorRef={stepTooltipPlacement === "top" ? steppersRef : undefined}
                                >
                                    {button}
                                </Tooltip>
                            ) : button;
                        })}
                    </div>
                ) : null}
            </div>
        </div>
    );
};
