import { FC } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { DEFAULT_COLOR, DEFAULT_SIZE, DEFAULT_SURFACE_VARIANT, Icons, RenameProps, themeSizes, useRename } from "@ui";
import { Label } from "../../design-system/typography";
import { Button } from "../../gizmos/button";
import { TextInput } from "../text-input";

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 1,
        minWidth: 0,
    },
    name: {
        flexShrink: 1,
        minWidth: 0,
        overflow: "hidden",
    },
    renameInput: {
        width: 160,
        minWidth: 0,
        flexShrink: 1,
        flexGrow: 1,
    },
});

export const Rename: FC<RenameProps & Pick<ViewProps, 'style'>> = ({
    name,
    noNameLabel,
    nameProps,
    inputProps,
    renameLabel = "Rename",
    tooltipPlacement,
    onRename,
    color = DEFAULT_COLOR,
    variant = DEFAULT_SURFACE_VARIANT,
    size = DEFAULT_SIZE,
    disabled,
    highlightColor,
    glyphsShade,
    highlightGlyphsShade,
    highlighted,
    style,
}) => {
    const rename = useRename({ name, onRename });
    const controlGap = themeSizes.control[size].gap;
    const editing = onRename && rename.draft !== null;
    
    return (
        <View style={[styles.container, { gap: controlGap }, !editing && { paddingHorizontal: controlGap }, style]}>
            {onRename && rename.draft !== null ? (
                <View style={styles.renameInput}>
                    <TextInput
                        autoFocus
                        accessibilityLabel={renameLabel}
                        returnKeyType="done"
                        size={size}
                        color={color}
                        {...inputProps}
                        value={rename.draft}
                        onChange={rename.setDraft}
                        onBlur={rename.cancel}
                        onKeyPress={({ nativeEvent }) => {
                            if (nativeEvent.key === "Escape") {
                                rename.cancel();
                            }
                        }}
                        onSubmitEditing={({ nativeEvent }) => rename.save(nativeEvent.text)}
                    />
                </View>
            ) : (
                <>
                    <Label
                        color={color}
                        highlightColor={highlightColor}
                        shade={glyphsShade}
                        highlightShade={highlightGlyphsShade}
                        highlighted={highlighted}
                        {...nameProps}
                        disabled={disabled || nameProps?.disabled}
                        numberOfLines={1}
                        ellipsizeMode="middle"
                        style={styles.name}
                    >
                        {name || noNameLabel}
                    </Label>
                    {onRename && (
                        <Button
                            {...{ color, variant, size, highlightColor, glyphsShade, highlightGlyphsShade, highlighted, disabled }}
                            icon={Icons.NounProject.Rename}
                            corners="circle"
                            accessibilityLabel={renameLabel}
                            tooltip={renameLabel}
                            tooltipPlacement={tooltipPlacement}
                            onPress={rename.start}
                        />
                    )}
                </>
            )}
        </View>
    );
};
