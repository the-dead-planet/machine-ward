import { FC } from "react";
import { Dialog, RadioGroup } from "@web-ui";
import { TrackImportDialogProps, useTrackImportDialog } from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from "./file-input.module.css";

export const TrackImportDialog: FC<TrackImportDialogProps> = (props) => {
    const {
        canStitch, selectedChoice, selectChoice,
        header, cancelLabel, stitchLabel, replaceLabel, applyLabel, stitchHint, replaceHint, unavailableHint,
        cancel, apply,
    } = useTrackImportDialog(props);

    return (
        <Dialog
            header={header}
            closeText={cancelLabel}
            onClose={cancel}
            save={{ saveText: applyLabel, onSave: apply }}
        >
            <RadioGroup
                ariaLabel={header}
                corners="square"
                value={selectedChoice}
                options={[
                    { value: "stitch", label: stitchLabel, disabled: !canStitch },
                    { value: "replace", label: replaceLabel },
                ]}
                onChange={selectChoice}
            />
            {!canStitch && <p>{unavailableHint}</p>}
            <div className={styles['track-explanation']}>
                {canStitch && (
                    <p className={selectedChoice === 'replace' ? styles['hidden-track-explanation'] : undefined}>
                        {stitchHint}
                    </p>
                )}
                <p className={selectedChoice === 'stitch' ? styles['hidden-track-explanation'] : undefined}>{replaceHint}</p>
            </div>
        </Dialog>
    );
};
