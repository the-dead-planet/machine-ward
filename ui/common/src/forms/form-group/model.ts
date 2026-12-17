import { AppearanceProps, CornerVariant, FillVariant } from "../../design-system";

export interface FormGroupOption<Value extends string> {
    value: Value;
    label: string;
    disabled?: boolean;
}

export interface FormGroupProps<Value extends string> extends AppearanceProps<FillVariant> {
    label?: string;
    ariaLabel?: string;
    corners?: CornerVariant;
    options: readonly FormGroupOption<Value>[];
}

export interface RadioGroupProps<Value extends string> extends FormGroupProps<Value> {
    value: Value;
    onChange: (value: Value) => void;
}

export interface CheckboxGroupProps<Value extends string> extends FormGroupProps<Value> {
    value: readonly Value[];
    onChange: (value: Value[], changed: { value: Value; checked: boolean }) => void;
}
