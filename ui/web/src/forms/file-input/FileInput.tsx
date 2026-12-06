import { ComponentProps, FC, Fragment, useRef } from "react";
import { flushSync } from "react-dom";
import classNames from "classnames";
import {
    ButtonProps,
    DEFAULT_COLOR,
    DEFAULT_SIZE,
    DEFAULT_SURFACE_VARIANT,
    FileInputProps,
    Icons,
    useFileInputRename,
} from "@ui";
import { Button } from "../../gizmos/button";
import { Dialog } from "../../rigs/dialog";
import { P, Text } from "../../design-system/typography";
import { TextInput } from "../text-input";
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
    const rename = useFileInputRename({ fileName, onRename });
    const renameButtonRef = useRef<HTMLButtonElement>(null);
    const isRenaming = !!onRename && rename.draft !== null;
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
            {isRenaming ? (
                <TextInput
                    autoFocus
                    aria-label={renameLabel}
                    className={styles["rename-input"]}
                    size={size}
                    color={color}
                    value={rename.draft ?? ""}
                    onChange={rename.setDraft}
                    onBlur={rename.cancel}
                    onKeyDown={(event) => {
                        if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape")) {
                            return;
                        }
                        event.preventDefault();
                        event.stopPropagation();
                        const name = event.currentTarget.value;
                        flushSync(() => {
                            if (event.key === "Enter") {
                                rename.save(name);
                            } else {
                                rename.cancel();
                            }
                        });
                        renameButtonRef.current?.focus();
                    }}
                />
            ) : <Text
                usage="label"
                color={color}
                highlightColor={highlightColor}
                shade={glyphsShade}
                highlightShade={highlightGlyphsShade}
                highlighted={highlighted}
                {...fileNameProps}
                disabled={disabled || fileNameProps?.disabled}
                title={fileName ?? undefined}
                className={styles["file-name"]}
            >
                {fileName || noNameLabel}
            </Text>}
            {onRename && !isRenaming && (
                <Button
                    {...buttonAppearance}
                    ref={renameButtonRef}
                    icon={Icons.NounProject.Rename}
                    corners="circle"
                    aria-label={renameLabel}
                    tooltip={renameLabel}
                    tooltipPlacement={fileTooltipPlacement}
                    showTooltipConnection
                    onClick={rename.start}
                />
            )}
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
