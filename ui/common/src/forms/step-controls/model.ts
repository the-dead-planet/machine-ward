import { ReactNode } from "react";
import { LayoutOrientation } from "../../chassis/model";
import { AppearanceProps } from "../../design-system/model";

export interface StepControlsProps extends AppearanceProps {
    children: ReactNode;
    value: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    orientation?: LayoutOrientation;
    ariaLabel?: string;
}
