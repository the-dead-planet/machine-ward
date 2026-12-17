import { ReactNode } from "react";
import { AppearancePropsBase, SizeVariant } from "../../design-system/model";
import { ResolvedThemeAppearance } from "../../design-system/theme/model";

export interface OctagonalPanelProps extends AppearancePropsBase {
    /** Selects corner depth without adding content padding. */
    size?: SizeVariant;
    dashedBorder?: boolean;
    children?: ReactNode;
}

export interface OctagonalSurfaceProps {
    width: number;
    height: number;
    size?: SizeVariant;
    appearance: ResolvedThemeAppearance;
    /** Fits an equal-edged octagon inside the available dimensions. */
    regular?: boolean;
    strokeWidth?: number;
    dashedBorder?: boolean;
    showGlow?: boolean;
}
