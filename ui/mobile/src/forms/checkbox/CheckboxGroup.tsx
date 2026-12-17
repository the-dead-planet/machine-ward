import { ViewProps } from "react-native";
import { CheckboxGroupProps } from "@ui";
import { FormGroupFrame } from "../form-group/FormGroupFrame";
import { Checkbox } from "./Checkbox";

export const CheckboxGroup = <Value extends string>({
    label, ariaLabel, options, value, onChange, disabled, style, ...appearance
}: CheckboxGroupProps<Value> & Pick<ViewProps, "style">) => (
    <FormGroupFrame label={label} ariaLabel={ariaLabel} disabled={disabled} color={appearance.color} style={style}>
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
