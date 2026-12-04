import { FC } from "react";
import { CompanionNumberInputProps, getCompanionNumberInputWidth } from "@ui";
import { NumberInput } from "./NumberInput";
import styles from "./number-input.module.css";

export const CompanionNumberInput: FC<CompanionNumberInputProps> = ({
    stretchWidth,
    ...props
}) => (
    <div
        className={styles.companion}
        style={{ width: stretchWidth ? "100%" : getCompanionNumberInputWidth(props.size) }}
    >
        <NumberInput {...props} />
    </div>
);
