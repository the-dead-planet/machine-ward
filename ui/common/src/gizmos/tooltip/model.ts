import { ReactElement, ReactNode, RefObject } from "react";
import { ColorVariant, SizeVariant, FillVariant } from "../../design-system/model";

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

export interface TooltipProps<Anchor = never> {
    content: ReactNode;
    children: ReactElement;
    placement?: TooltipPlacement;
    anchorRef?: RefObject<Anchor | null>;
    color?: ColorVariant;
    variant?: FillVariant;
    size?: SizeVariant;
    maxWidth?: number;
    showConnection?: boolean;
}

export interface TooltipRectangle {
    x: number;
    y: number;
    width: number;
    height: number;
}
