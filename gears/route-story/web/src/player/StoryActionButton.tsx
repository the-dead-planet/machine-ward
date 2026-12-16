import { FC } from "react";
import { Icons } from "@ui";
import { Button, Dialog, P } from "@web-ui";
import { useStoryAction } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../model";
import styles from "./player.module.css";

type Props = Pick<WebRouteStoryProps, "gearId" | "translationKey" | "data$" | "fileOperator" | "images$" | "resetStory">;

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
                aria-label={label}
                tooltip={label}
                tooltipPlacement="top"
                disabled={disabled}
                onClick={openConfirmation}
            />
            {showConfirmation && !disabled && (
                <Dialog
                    header={label}
                    closeText={cancelLabel}
                    variant="fill-translucent"
                    onClose={closeConfirmation}
                    save={{ saveText: confirmLabel, onSave: confirm }}
                >
                    <P>{confirmationText}</P>
                </Dialog>
            )}
        </>
    );
};

export const StoryActionHeader: FC<Props> = (props) => (
    <div className={styles['story-action-header']}>
        <StoryActionButton {...props} action="restore" />
        <StoryActionButton {...props} action="purge" />
    </div>
);
