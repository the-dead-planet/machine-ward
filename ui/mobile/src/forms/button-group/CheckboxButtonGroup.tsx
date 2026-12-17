import { CheckboxButtonGroupProps, toggleButtonGroupValue } from "@ui";
import { ButtonGroup, ButtonGroupIcon } from "./ButtonGroup";

export const CheckboxButtonGroup = <Value extends string>({ value, onChange, ...props }: CheckboxButtonGroupProps<Value, ButtonGroupIcon>) => (
    <ButtonGroup
        {...props}
        isChecked={(option) => value.includes(option)}
        onSelect={(option) => onChange(toggleButtonGroupValue(value, option))}
    />
);
