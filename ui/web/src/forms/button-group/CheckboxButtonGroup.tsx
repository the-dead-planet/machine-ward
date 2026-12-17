import { CheckboxButtonGroupProps, toggleButtonGroupValue } from "@ui";
import { ButtonGroup } from "./ButtonGroup";

export const CheckboxButtonGroup = <Value extends string>({ value, onChange, ...props }: CheckboxButtonGroupProps<Value, string>) => (
    <ButtonGroup
        {...props}
        isChecked={(option) => value.includes(option)}
        onSelect={(option) => onChange(toggleButtonGroupValue(value, option))}
    />
);
