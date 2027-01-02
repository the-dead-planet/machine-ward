import type { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Button, RadioButtonGroup } from "@mobile-ui";
import { type MapEditToolbarControls, useMapEditToolbar } from "@apparatus";

const styles = StyleSheet.create({
    toolbar: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 4,
        marginStart: 8,
        marginEnd: "auto",
    },
});

interface Props {
    editor: MapEditToolbarControls;
}

export const MapEditToolbar: FC<Props> = ({ editor }) => {
    const { tool, toolLabel, toolOptions, selectTool, actions } = useMapEditToolbar(editor);

    if (tool === null) {
        return null;
    }

    return (
        <View style={styles.toolbar}>
            <RadioButtonGroup
                ariaLabel={toolLabel}
                value={tool}
                options={toolOptions}
                onChange={selectTool}
                size="md"
                color="secondary"
                variant="fill-inverse"
                iconOnly
                tooltipPlacement="bottom"
            />
            {actions.map(({ key, icon, label, variant, color, disabled, invoke }) => (
                <Button
                    key={key}
                    size="md"
                    icon={icon}
                    color={color}
                    variant={variant}
                    accessibilityLabel={label}
                    tooltip={label}
                    tooltipPlacement="bottom"
                    disabled={disabled}
                    onPress={invoke}
                />
            ))}
        </View>
    );
};
