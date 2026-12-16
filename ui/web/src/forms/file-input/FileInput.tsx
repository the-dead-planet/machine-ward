import { ComponentProps, FC, Fragment } from "react";
import classNames from "classnames";
import {
    ButtonProps,
    DEFAULT_COLOR,
    DEFAULT_SIZE,
    DEFAULT_SURFACE_VARIANT,
    FileInputProps,
    Icons,
} from "@ui";
import { Button } from "../../gizmos/button";
import { Dialog } from "../../rigs/dialog";
import { P } from "../../design-system/typography";
import { Rename } from "../rename";
import { useFileInput } from "./useFileInput";
import styles from "./file-input.module.css";

type Props = FileInputProps<File> & {
    accept: string;
};

export const FileInput: FC<
    Props & Omit<ComponentProps<"div">, keyof Props>
> = ({
    fileIcon = Icons.NounProject.Upload,
    uploadPlacement = "start",
    alignActionsEnd = false,
    fileName,
    fileNameProps,
    renameLabel = "Rename",
    renameInputProps,
    onRename,
    fileUploadButtonProps,
    purgeButtonProps,
    purgeConfirmationDialogProps,
    mutiple,
    color = DEFAULT_COLOR,
    variant = DEFAULT_SURFACE_VARIANT,
    size = DEFAULT_SIZE,
    highlightColor,
    glyphsShade,
    highlightGlyphsShade,
    highlighted,
    disabled: disabledProp,
    fileLabel,
    fileTooltipPlacement,
    purgeLabel,
    purgeTooltipPlacement,
    cancelLabel,
    noNameLabel,
    actionButtons,
    accept,
    onUpload,
    onPurge,
    onError,
    onIsLoadingChange,
    purgeText,
    className,
    ...props
}) => {
    const {
        inputRef,
        disabled,
        showPurgeDialog,
        setShowPurgeDialog,
        handleInput,
        confirmPurge,
    } = useFileInput({
        fileName,
        disabled: disabledProp,
        onUpload,
        onPurge,
        onError,
        onIsLoadingChange,
    });
    const buttonAppearance: Partial<ButtonProps> = {
        color,
        variant,
        size,
        highlightColor,
        glyphsShade,
        highlightGlyphsShade,
        highlighted,
        disabled,
    };
    const uploadButton = (
        <Button
            aria-label={fileLabel}
            {...buttonAppearance}
            icon={fileIcon}
            tooltip={fileLabel}
            tooltipPlacement={fileTooltipPlacement}
            showTooltipConnection
            {...fileUploadButtonProps}
            disabled={disabled || fileUploadButtonProps?.disabled}
            onClick={() => inputRef.current?.click()}
        />
    );

    return (
        <div
            className={classNames(styles.container, className)}
            data-size={size}
            {...props}
        >
            <input
                aria-label={fileLabel}
                type="file"
                multiple={!!mutiple}
                accept={accept}
                disabled={disabled || fileUploadButtonProps?.disabled}
                onChange={handleInput}
                ref={inputRef}
                className={styles["file-input"]}
            />
            {uploadPlacement === "start" && uploadButton}
            <Rename
                {...buttonAppearance}
                name={fileName}
                nameProps={fileNameProps}
                noNameLabel={noNameLabel}
                renameLabel={renameLabel}
                inputProps={renameInputProps}
                onRename={onRename}
                tooltipPlacement={fileTooltipPlacement}
            />
            {alignActionsEnd && <span className={styles['actions-spacer']} aria-hidden="true" />}
            {actionButtons?.map(({ id, element }) => (
                <Fragment key={id}>{element}</Fragment>
            ))}
            {onPurge && <Button
                {...buttonAppearance}
                icon={Icons.NounProject.Clear}
                onClick={() => setShowPurgeDialog(true)}
                aria-label={purgeLabel}
                tooltip={fileName ? purgeLabel : undefined}
                tooltipPlacement={purgeTooltipPlacement}
                showTooltipConnection
                {...purgeButtonProps}
                disabled={disabled || !fileName || purgeButtonProps?.disabled}
            />}
            {uploadPlacement === "end" && uploadButton}
            {onPurge && purgeLabel && cancelLabel && showPurgeDialog && !disabled ? (
                <Dialog
                    color={color}
                    header={purgeLabel}
                    closeText={cancelLabel}
                    {...purgeConfirmationDialogProps}
                    onClose={() => setShowPurgeDialog(false)}
                    save={{
                        saveText: purgeLabel,
                        onSave: confirmPurge,
                    }}
                >
                    <P color={purgeConfirmationDialogProps?.color ?? color}>
                        {purgeText}
                    </P>
                </Dialog>
            ) : null}
        </div>
    );
};
