import { FC, useId, useState } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Dialog, Radio } from "@web-ui";
import { WebRouteStoryProps } from "../model";
import styles from "./file-input.module.css";

type TrackChoice = 'stitch' | 'replace';
type Props = Pick<WebRouteStoryProps, 'gearId' | 'translationKey'> & {
    incomingFirst?: boolean;
    onResolve: (choice: TrackChoice | 'cancel') => void;
};

export const TrackImportDialog: FC<Props> = ({ gearId, translationKey, incomingFirst, onResolve }) => {
    const [trackChoice, setTrackChoice] = useState<TrackChoice>('stitch');
    const canStitch = incomingFirst !== undefined;
    const selectedChoice = canStitch ? trackChoice : 'replace';
    const radioName = useId();
    const [combine, cancel, stitch, replace, apply, before, after, replaceHint, unavailable] = useMultipleTranslations([
        translationKey.CombineTracks, translationKey.Cancel, translationKey.StitchTracks,
        translationKey.ReplaceTrack, translationKey.ApplyTrackImport,
        translationKey.StitchBefore, translationKey.StitchAfter, translationKey.ReplaceTrackHint, translationKey.StitchUnavailable,
    ].map((t) => ({ n: gearId, t })));

    return (
        <Dialog
            header={combine}
            closeText={cancel}
            onClose={() => onResolve('cancel')}
            save={{ saveText: apply, onSave: () => onResolve(selectedChoice) }}
        >
            <div className={styles['track-options']} role="radiogroup" aria-label={combine}>
                <Radio
                    name={radioName}
                    corners="square"
                    checked={selectedChoice === 'stitch'}
                    disabled={!canStitch}
                    onChange={() => setTrackChoice('stitch')}
                >
                    {stitch}
                </Radio>
                <Radio name={radioName} corners="square" checked={selectedChoice === 'replace'} onChange={() => setTrackChoice('replace')}>
                    {replace}
                </Radio>
            </div>
            {!canStitch && <p>{unavailable}</p>}
            <div className={styles['track-explanation']}>
                {canStitch && (
                    <p className={selectedChoice === 'replace' ? styles['hidden-track-explanation'] : undefined}>
                        {incomingFirst ? before : after}
                    </p>
                )}
                <p className={selectedChoice === 'stitch' ? styles['hidden-track-explanation'] : undefined}>{replaceHint}</p>
            </div>
        </Dialog>
    );
};
