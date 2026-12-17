import { RadioButtonGroupProps } from "@ui";
import { ButtonGroup } from "./ButtonGroup";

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
