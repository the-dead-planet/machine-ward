import type { AppearanceProps } from "../../design-system/model";
import type { TypographyProps } from "../../design-system/typography/model";
import type { TooltipPlacement } from "../../gizmos/tooltip";

export interface RenameProps extends AppearanceProps {
    name: string | null | undefined;
    noNameLabel: string;
    renameLabel?: string;
    nameProps?: TypographyProps;
    tooltipPlacement?: TooltipPlacement;
    onRename?: (name: string) => void;
}
