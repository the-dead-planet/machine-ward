import { ComponentType, FC, Fragment } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { SvgProps } from "react-native-svg";
import {
    DocumentPickerOptions,
    DocumentPickerResponse,
} from "@react-native-documents/picker";
import { Button } from "../../gizmos/button";
import { Text } from "../../design-system/typography";
import { Dialog } from "../../rigs/dialog";
import {
    ButtonProps,
    DEFAULT_COLOR,
    DEFAULT_SIZE,
    DEFAULT_SURFACE_VARIANT,
    FileInputProps,
    Icons,
    useTheme,
} from "@ui";
import { useFileInput } from "./useFileInput";
import { Rename } from "../rename";

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        minWidth: 0,
        maxWidth: "100%",
    },
    expandedName: {
        flexGrow: 1,
        justifyContent: "space-between",
    },
    actionsSpacer: {
        flex: 1,
    },
});

type Props = FileInputProps<DocumentPickerResponse, string | ComponentType<SvgProps>> & {
    type: DocumentPickerOptions["type"];
};

export const FileInput: FC<Props & ViewProps> = ({
    color = DEFAULT_COLOR,
    variant = DEFAULT_SURFACE_VARIANT,
    size = DEFAULT_SIZE,
    highlightColor,
    glyphsShade,
    highlightGlyphsShade,
    highlighted,
    disabled: disabledProp,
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
    fileLabel,
    purgeLabel,
    purgeText,
    fileTooltipPlacement,
    purgeTooltipPlacement,
    cancelLabel,
    noNameLabel,
    type,
    mutiple,
    actionButtons,
    onUpload,
    onPurge,
    onError,
    onIsLoadingChange,
    style,
    ...props
}) => {
    const theme = useTheme();
    const {
        disabled,
        handleUpload,
        showPurgeDialog,
        setShowPurgeDialog,
        confirmPurge,
    } = useFileInput({
        fileName,
        type,
        mutiple,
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
            {...buttonAppearance}
            icon={fileIcon as ComponentType<SvgProps>}
            accessibilityLabel={fileLabel}
            tooltip={fileLabel}
            tooltipPlacement={fileTooltipPlacement}
            {...fileUploadButtonProps}
            disabled={disabled || fileUploadButtonProps?.disabled}
            onPress={handleUpload}
        />
    );

    return (
        <>
            <View
                style={[
                    styles.container,
                    { gap: theme.sizes.control[size].gap },
                    style,
                ]}
                {...props}
            >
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
                    style={!alignActionsEnd ? styles.expandedName : undefined}
                />
                {alignActionsEnd && <View style={styles.actionsSpacer} />}
                {actionButtons?.map(({ id, element }) => (
                    <Fragment key={id}>{element}</Fragment>
                ))}
                {onPurge && <Button
                    {...buttonAppearance}
                    icon={Icons.NounProject.Clear}
                    accessibilityLabel={purgeLabel}
                    tooltip={purgeLabel}
                    tooltipPlacement={purgeTooltipPlacement}
                    {...purgeButtonProps}
                    onPress={() => setShowPurgeDialog(true)}
                    disabled={
                        disabled || !fileName || purgeButtonProps?.disabled
                    }
                />}
                {uploadPlacement === "end" && uploadButton}
            </View>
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
                    <Text color={purgeConfirmationDialogProps?.color ?? color}>
                        {purgeText}
                    </Text>
                </Dialog>
            ) : null}
        </>
    );
};
