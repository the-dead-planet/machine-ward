import { ReactNode } from "react";
import { AppearanceProps } from "../../design-system/model";
import { TooltipPlacement } from "../../gizmos/tooltip";
import type { TypographyProps } from "../../design-system/typography/model";
import type { ButtonProps } from "../../gizmos/button/model";
import type { DialogProps } from "../../rigs/dialog/model";
import type { RenameProps } from "../rename/model";

interface FileInputBaseProps<TFile, TIcon> extends AppearanceProps {
    fileIcon?: TIcon;
    uploadPlacement?: "start" | "end";
    alignActionsEnd?: boolean;
    fileUploadButtonProps?: Omit<ButtonProps, "children">;
    purgeButtonProps?: Omit<ButtonProps, "children">;
    purgeConfirmationDialogProps?: Partial<
        Omit<DialogProps, "children" | "onClose" | "save">
    >;
    mutiple?: boolean;
    fileName: string | null | undefined;
    fileNameProps?: TypographyProps;
    renameLabel?: string;
    renameInputProps?: RenameProps["inputProps"];
    onRename?: (name: string) => void;
    fileLabel: string;
    fileTooltipPlacement?: TooltipPlacement;
    purgeTooltipPlacement?: TooltipPlacement;
    noNameLabel: string;
    actionButtons?: { id: string; element: ReactNode }[];
    onUpload: (files: TFile[]) => void;
    onError?: (error: Error) => void;
    onIsLoadingChange?: (isLoading: boolean) => void;
}

export type FileInputProps<TFile, TIcon = string> = FileInputBaseProps<TFile, TIcon> & (
    | { onPurge: () => void; purgeLabel: string; cancelLabel: string; purgeText: string }
    | { onPurge?: undefined; purgeLabel?: never; cancelLabel?: never; purgeText?: never }
);
