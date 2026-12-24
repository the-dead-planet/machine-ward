import { ReactNode } from "react";
import { AppearanceProps, ActiveGlow, SurfaceVariant, CornerVariant } from "../../design-system/model";
import { TooltipProps } from "../tooltip";
import { CaptionProps, FontType } from "../../design-system/typography";

export type IconMotion = 'spin';

export interface ButtonProps extends AppearanceProps<SurfaceVariant> {
    fontType?: FontType;
    /** Always-visible action text below the button's shape. */
    caption?: string;
    /** Keeps the caption on one line instead of reserving two lines. */
    captionNowrap?: boolean;
    /** Typography overrides for the caption, independent of the button's size and appearance. */
    captionProps?: Pick<CaptionProps, "size" | "fontType" | "fontWeight" | "align" | "nowrap" | "uppercase" | "tabular">;
    activeGlow?: ActiveGlow;
    /**
     * Defaults to `square`; circle and hexagon are icon-only.
     */
    corners?: CornerVariant;
    iconRotateX?: number;
    iconRotateZ?: number;
    /**
     * Removes the standard size and padding around content on square buttons.
     */
    fitContent?: boolean;
    iconSize?: number;
    iconMotion?: IconMotion;
    tooltip?: ReactNode;
    tooltipPlacement?: TooltipProps['placement'];
    showTooltipConnection?: boolean;
    children?: ReactNode;
}
