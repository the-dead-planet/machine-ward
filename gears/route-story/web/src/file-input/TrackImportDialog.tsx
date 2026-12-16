import { FC, useId } from "react";
import { Dialog, Radio } from "@web-ui";
import { TrackImportDialogProps, useTrackImportDialog } from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from "./file-input.module.css";

export const TrackImportDialog: FC<TrackImportDialogProps> = (props) => {
    const {
        canStitch, selectedChoice, selectChoice,
        header, cancelLabel, stitchLabel, replaceLabel, applyLabel, stitchHint, replaceHint, unavailableHint,
        cancel, apply,
    } = useTrackImportDialog(props);
    const radioName = useId();

    return (
        <Dialog
            header={header}
            closeText={cancelLabel}
            onClose={cancel}
            save={{ saveText: applyLabel, onSave: apply }}
        >
            <div className={styles['track-options']} role="radiogroup" aria-label={header}>
                <Radio
                    name={radioName}
                    corners="square"
                    checked={selectedChoice === 'stitch'}
                    disabled={!canStitch}
                    onChange={() => selectChoice('stitch')}
                >
                    {stitchLabel}
                </Radio>
                <Radio name={radioName} corners="square" checked={selectedChoice === 'replace'} onChange={() => selectChoice('replace')}>
                    {replaceLabel}
                </Radio>
            </div>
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
