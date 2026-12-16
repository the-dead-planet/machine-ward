import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Icons } from "@ui";
import { Button, Dialog, Text } from "@mobile-ui";
import { useStoryAction } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";

const styles = StyleSheet.create({
    header: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 4,
    },
});

type Props = Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "data$" | "fileOperator" | "images$" | "resetStory">;

const StoryActionButton: FC<Props & { action: 'purge' | 'restore' }> = ({ action, ...props }) => {
    const { disabled, label, cancelLabel, confirmationText, confirmLabel, showConfirmation, openConfirmation, closeConfirmation, confirm } = useStoryAction(props, action);
    const isPurge = action === 'purge';

    return (
        <>
            <Button
                icon={isPurge ? Icons.NounProject.Clear : Icons.NounProject.RestoreSettings}
                size="xs"
                color="primary"
                variant="ghost"
                corners="circle"
                accessibilityLabel={label}
                tooltip={label}
                tooltipPlacement="top"
                disabled={disabled}
                onPress={openConfirmation}
            />
            {showConfirmation && !disabled && (
                <Dialog
                    header={label}
                    closeText={cancelLabel}
                    variant="fill-translucent"
                    onClose={closeConfirmation}
                    save={{ saveText: confirmLabel, onSave: confirm }}
                >
                    <Text>{confirmationText}</Text>
                </Dialog>
            )}
        </>
    );
};

export const StoryActionHeader: FC<Props> = (props) => (
    <View style={styles.header}>
        <StoryActionButton {...props} action="restore" />
        <StoryActionButton {...props} action="purge" />
    </View>
);
