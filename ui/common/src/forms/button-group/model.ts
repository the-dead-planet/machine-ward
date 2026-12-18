import { ColorVariant, CornerVariant, SizeVariant, SurfaceVariant } from "../../design-system";
import { TooltipProps } from "../../gizmos/tooltip";

export type ButtonGroupVariant = Exclude<SurfaceVariant, "fill" | "ghost">;

export interface ButtonGroupOption<Value extends string, Icon> {
    value: Value;
    label: string;
    icon?: Icon;
    iconOnly?: boolean;
    tooltip?: string;
}

export interface ButtonGroupProps<Value extends string, Icon> {
    /**
     * Visible label above the button group.
     */
    label?: string;
    /**
     * Accessible name when the visible label is omitted or needs more context.
     */
    ariaLabel?: string;
    options: readonly ButtonGroupOption<Value, Icon>[];
    color?: ColorVariant;
    size?: SizeVariant;
    variant?: ButtonGroupVariant;
    corners?: CornerVariant;
    disabled?: boolean;
    iconOnly?: boolean;
    tooltipPlacement?: TooltipProps["placement"];
    optionPaddingInline?: number;
}

export interface RadioButtonGroupProps<Value extends string, Icon> extends ButtonGroupProps<Value, Icon> {
    value: Value;
    onChange: (value: Value) => void;
}

export interface CheckboxButtonGroupProps<Value extends string, Icon> extends ButtonGroupProps<Value, Icon> {
    value: readonly Value[];
    onChange: (value: Value[]) => void;
}
