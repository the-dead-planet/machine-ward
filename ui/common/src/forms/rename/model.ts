import type { AppearanceProps } from "../../design-system/model";
import type { TypographyProps } from "../../design-system/typography/model";
import type { TooltipPlacement } from "../../gizmos/tooltip";
import type { TextInputProps } from "../text-input/model";

export interface RenameProps extends AppearanceProps {
    name: string | null | undefined;
    noNameLabel: string;
    renameLabel?: string;
    nameProps?: TypographyProps;
    inputProps?: Omit<TextInputProps, "value" | "onChange" | "disabled">;
    tooltipPlacement?: TooltipPlacement;
    onRename?: (name: string) => void;
}
