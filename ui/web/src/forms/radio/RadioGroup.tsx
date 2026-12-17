import { useId } from "react";
import { RadioGroupProps } from "@ui";
import { FormGroupFrame } from "../form-group/FormGroupFrame";
import { Radio } from "./Radio";

export const RadioGroup = <Value extends string>({
    label, ariaLabel, options, value, onChange, disabled, ...appearance
}: RadioGroupProps<Value>) => {
    const name = useId();
    return (
        <FormGroupFrame label={label} ariaLabel={ariaLabel} disabled={disabled} color={appearance.color} radio>
            {options.map((option) => (
                <Radio
                    key={option.value}
                    {...appearance}
                    name={name}
                    disabled={disabled || option.disabled}
                    checked={value === option.value}
                    onChange={(checked) => {
                        if (checked && value !== option.value) {
                            onChange(option.value);
                        }
                    }}
                >
                    {option.label}
                </Radio>
            ))}
        </FormGroupFrame>
    );
};
