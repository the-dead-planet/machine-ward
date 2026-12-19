import { ReactNode } from "react";
import { AppearanceProps, FillVariant } from "../../design-system/model";
import { TooltipPlacement } from "../../gizmos/tooltip/model";

export type NumberInputPlacement = "start" | "end" | "above" | "below";

export interface NumberInputProps extends AppearanceProps<FillVariant | "ghost"> {
    label?: ReactNode;
    value: number;
    displayValue?: number;
    fitContent?: boolean;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    clampToBounds?: boolean;
    autoSelect?: boolean;
    commitOnBlur?: boolean;
    ariaLabel?: string;
    prepend?: ReactNode | ((glyphColor: string) => ReactNode);
    unit?: string;
    textAlign?: "left" | "right";
    showStepControls?: boolean;
    stepControlGap?: number;
    stepControlIconSize?: number;
    stepControlMinHeight?: number;
    stepTooltips?: { increase?: string; decrease?: string };
    stepTooltipPlacement?: TooltipPlacement;
}

export interface CompanionNumberInputProps extends NumberInputProps {
    stretchWidth?: boolean;
}
