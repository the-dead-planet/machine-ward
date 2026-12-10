import { FC, RefObject } from "react";
import { ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { ToolbarTuningPopupProps, ToolIconPlacement, useToolbarTuningSelection, useTranslate } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { Button, Popup } from "@mobile-ui";

const styles = StyleSheet.create({
    choices: { gap: 4 },
});

export const ToolbarTuningPopup: FC<ToolbarTuningPopupProps<MobileMap> & { side: ToolIconPlacement }> = ({ side, ...props }) => {
    const { toolsStation } = useMobileMachineWard();
    const { toolbarTuningContributions, selected, select } = useToolbarTuningSelection(toolsStation, side);
    const translate = useTranslate();
    const { width, height } = useWindowDimensions();

    if (selected) {
        return <selected.contentComponent key={selected.id} {...props} />;
    }
    if (!toolbarTuningContributions.length) {
        return null;
    }

    return (
        <Popup
            visible
            anchor={props.anchor as RefObject<HTMLElement | null>}
            triggerAnchor={side === "left" ? "bottom-right" : "top-left"}
            popupAnchor={side === "left" ? "top-left" : "bottom-right"}
            color={side === "right" ? "primary" : "neutral"}
            popupStyle={{ maxWidth: width - 16, maxHeight: height - 16 }}
            onClose={props.onClose}
        >
            <ScrollView contentContainerStyle={styles.choices}>
                {toolbarTuningContributions.map(({ id, title }) => (
                    <Button key={id} onPress={() => select(id)}>{translate(title)}</Button>
                ))}
            </ScrollView>
        </Popup>
    );
};
