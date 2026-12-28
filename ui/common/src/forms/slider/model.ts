import { ReactNode } from "react";
import { LayoutOrientation } from "../../chassis/model";
import {
    ActiveGlow,
    AppearanceProps,
    FillVariant,
} from "../../design-system/model";
import { NumberInputProps } from "../number-input/model";

export interface SliderRange {
    start: number;
    end: number;
}

export interface SliderProps extends AppearanceProps<FillVariant> {
    ranges?: readonly SliderRange[];
    activeGlow?: ActiveGlow;
    min?: number;
    max?: number;
    step?: number;
    value: number;
    onChange?: (value: number) => void;
    id?: string;
    label?: ReactNode;
    thumbLabel?: string;
    orientation?: LayoutOrientation;
    showNumberInput?: boolean;
    /**
     * Appearance and formatting overrides for the optional number field
     */
    numberInputProps?: Omit<AppearanceProps<NonNullable<NumberInputProps["variant"]>>, "disabled">
        & Pick<NumberInputProps, "unit" | "textAlign">;
    showStepControls?: boolean;
    /** Appearance overrides for the optional step buttons. */
    stepControlsProps?: AppearanceProps;
    ariaLabel?: string;
}

export interface SliderControlRowProps extends Omit<
    SliderProps,
    "id" | "label" | "activeGlow"
> {
    children: ReactNode;
}
