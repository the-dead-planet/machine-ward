import { ReactNode, useId } from "react";
import classNames from "classnames";
import { FormGroupProps } from "@ui";
import { Text } from "../../design-system/typography";
import styles from "./form-group.module.css";

interface FrameProps extends Pick<FormGroupProps<string>, "label" | "ariaLabel" | "disabled" | "color"> {
    className?: string;
    radio?: boolean;
    children: ReactNode;
}

export const FormGroupFrame = ({ label, ariaLabel, className, disabled, color, radio, children }: FrameProps) => {
    const labelId = useId();
    return (
        <fieldset
            className={classNames(styles.group, className)}
            role={radio ? "radiogroup" : undefined}
            aria-label={ariaLabel}
            aria-labelledby={label && !ariaLabel ? labelId : undefined}
            disabled={disabled}
        >
            {label && (
                <legend id={labelId} className={styles.legend}>
                    <Text usage="label" color={color} disabled={disabled}>{label}</Text>
                </legend>
            )}
            {children}
        </fieldset>
    );
};
