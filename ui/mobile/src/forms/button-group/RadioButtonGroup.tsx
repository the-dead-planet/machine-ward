import { RadioButtonGroupProps } from "@ui";
import { ButtonGroup, ButtonGroupIcon } from "./ButtonGroup";

export const RadioButtonGroup = <Value extends string>({ value, onChange, ...props }: RadioButtonGroupProps<Value, ButtonGroupIcon>) => (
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
