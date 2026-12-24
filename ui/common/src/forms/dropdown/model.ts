import { ReactNode } from "react";
import { Option } from "../../model";
import { AppearanceProps, FillVariant } from "../../design-system/model";

export interface DropdownOption<T> extends Option<T> {
    prepend?: ReactNode;
    selectedPrepend?: ReactNode;
    icon?: string;
}

export type DropdownVariant = FillVariant | "outline";

interface DropdownBaseProps<T> extends AppearanceProps<DropdownVariant> {
    value: T;
    onChange?: (value: T) => void;
    placeholder?: string;
    tooltip?: ReactNode;
    fitTriggerToOptions?: boolean;
}

export type DropdownProps<T> = DropdownBaseProps<T> & (
    | { iconOnly: true; options: (DropdownOption<T> & { label: string })[] }
    | { iconOnly?: false; options: DropdownOption<T>[] }
);
