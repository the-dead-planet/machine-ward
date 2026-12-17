import { CheckboxGroupProps } from "@ui";
import { FormGroupFrame } from "../form-group/FormGroupFrame";
import { Checkbox } from "./Checkbox";

export const CheckboxGroup = <Value extends string>({
    label, ariaLabel, className, options, value, onChange, disabled, ...appearance
}: CheckboxGroupProps<Value> & { className?: string }) => (
    <FormGroupFrame label={label} ariaLabel={ariaLabel} className={className} disabled={disabled} color={appearance.color}>
        {options.map((option) => (
            <Checkbox
                key={option.value}
                {...appearance}
                disabled={disabled || option.disabled}
                checked={value.includes(option.value)}
                onChange={(checked) => onChange(
                    checked ? [...value, option.value] : value.filter((item) => item !== option.value),
                    { value: option.value, checked },
                )}
            >
                {option.label}
            </Checkbox>
        ))}
    </FormGroupFrame>
);
