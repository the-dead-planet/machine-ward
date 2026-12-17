import { CSSProperties, KeyboardEvent, useId } from "react";
import classNames from "classnames";
import {
    ButtonGroupProps,
    buttonGroupPadding,
    CheckboxButtonGroupProps,
    DEFAULT_BUTTON_GROUP_VARIANT,
    DEFAULT_COLOR,
    DEFAULT_SIZE,
    RadioButtonGroupProps,
    toggleButtonGroupValue,
} from "@ui";
import { Text } from "../../design-system/typography";
import { Button } from "../../gizmos/button";
import { HudSurface } from "../../hud/HudSurface";
import { OctagonalPanel } from "../../hud/octagonal-panel";
import styles from "./button-group.module.css";

const navigateRadios = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key, currentTarget, target } = event;
    const buttons = Array.from(currentTarget.querySelectorAll<HTMLButtonElement>('button[role="radio"]:enabled'));
    const index = buttons.findIndex((button) => button === target);
    if (index < 0) {
        return;
    }

    const direction = getComputedStyle(currentTarget).direction === "rtl" ? -1 : 1;
    const offsets: Record<string, number | undefined> = {
        ArrowLeft: -direction,
        ArrowRight: direction,
        ArrowUp: -1,
        ArrowDown: 1,
    };
    const offset = offsets[key];
    if (offset === undefined) {
        return;
    }

    event.preventDefault();
    const next = buttons[(index + offset + buttons.length) % buttons.length];
    next.focus();
    next.click();
};

interface Props<Value extends string> extends ButtonGroupProps<Value, string> {
    radio?: boolean;
    isChecked: (value: Value) => boolean;
    onSelect: (value: Value) => void;
}

const ButtonGroup = <Value extends string>({
    label,
    ariaLabel,
    options,
    color = DEFAULT_COLOR,
    size = DEFAULT_SIZE,
    variant = DEFAULT_BUTTON_GROUP_VARIANT,
    corners = "square",
    disabled,
    iconOnly,
    tooltipPlacement,
    radio,
    isChecked,
    onSelect,
}: Props<Value>) => {
    const labelId = useId();
    const selectedIndex = radio ? options.findIndex(({ value }) => isChecked(value)) : -1;
    const groupProps = {
        role: radio ? "radiogroup" : "group",
        "aria-label": ariaLabel,
        "aria-labelledby": label && !ariaLabel ? labelId : undefined,
        "aria-disabled": disabled,
        onKeyDown: radio ? navigateRadios : undefined,
        color,
        size,
        variant,
        disabled,
        style: { "--button-group-padding": `${buttonGroupPadding[size]}px` } as CSSProperties,
    };
    const buttons = options.map((option, index) => {
        const checked = isChecked(option.value);
        const hideLabel = option.icon && (iconOnly || option.iconOnly || corners !== "square");
        return (
            <Button
                key={option.value}
                role={radio ? "radio" : "checkbox"}
                aria-checked={checked}
                aria-label={option.label}
                tabIndex={radio ? (index === Math.max(0, selectedIndex) ? 0 : -1) : undefined}
                disabled={disabled}
                color={color}
                size={size}
                style={{
                    "--size-control-height": "var(--button-group-option-height)",
                    "--size-control-padding-block": "0px",
                } as CSSProperties}
                corners={option.icon ? corners : "square"}
                icon={option.icon}
                variant={checked ? "fill" : "ghost"}
                tooltip={option.tooltip}
                tooltipPlacement={tooltipPlacement}
                onClick={() => onSelect(option.value)}
            >
                {hideLabel ? undefined : option.label}
            </Button>
        );
    });

    const group = corners === "hexagon"
        ? (
            <OctagonalPanel
                {...groupProps}
                data-size={size}
                className={styles["beveled-frame"]}
                contentClassName={classNames(styles.group, styles.beveled)}
                clipContent={false}
                dashedBorder={!radio}
            >
                {buttons}
            </OctagonalPanel>
        ) : (
            <HudSurface
                as="div"
                {...groupProps}
                rectangle
                data-depth={variant === "inset" ? "inset" : undefined}
                className={classNames(styles.group, corners === "circle" && styles.circle, !radio && styles.dashed)}
            >
                {buttons}
            </HudSurface>
        );

    return label ? (
        <div className={styles.labeled}>
            <Text id={labelId} usage="label" color={color} disabled={disabled}>{label}</Text>
            {group}
        </div>
    ) : group;
};

export const RadioButtonGroup = <Value extends string>({ value, onChange, ...props }: RadioButtonGroupProps<Value, string>) => (
    <ButtonGroup
        {...props}
        radio
        isChecked={(option) => option === value}
        onSelect={(option) => {
            if (option !== value) {
                onChange(option);
            }
        }}
    />
);

export const CheckboxButtonGroup = <Value extends string>({ value, onChange, ...props }: CheckboxButtonGroupProps<Value, string>) => (
    <ButtonGroup
        {...props}
        isChecked={(option) => value.includes(option)}
        onSelect={(option) => onChange(toggleButtonGroupValue(value, option))}
    />
);
