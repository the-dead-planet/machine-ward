import { RadioGroupProps } from "@ui";
import { FormGroupFrame } from "../form-group/FormGroupFrame";
import { Radio } from "./Radio";

export const RadioGroup = <Value extends string>({
    label, ariaLabel, options, value, onChange, disabled, ...appearance
}: RadioGroupProps<Value>) => (
    <FormGroupFrame label={label} ariaLabel={ariaLabel} disabled={disabled} color={appearance.color} radio>
        {options.map((option) => (
            <Radio
                key={option.value}
                {...appearance}
                disabled={disabled || option.disabled}
                checked={value === option.value}
                onChange={() => {
                    if (value !== option.value) {
                        onChange(option.value);
                    }
                }}
            >
                {option.label}
            </Radio>
        ))}
    </FormGroupFrame>
);
