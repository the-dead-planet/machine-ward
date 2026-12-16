import { useState } from "react";
import { useMultipleTranslations } from "@apparatus";
import { RouteStoryTranslationKey, TrackImportChoice } from "../model";

export interface TrackImportDialogProps {
    gearId: string;
    translationKey: typeof RouteStoryTranslationKey;
    incomingFirst?: boolean;
    onResolve: (choice: TrackImportChoice) => void;
}

export const useTrackImportDialog = ({ gearId, translationKey, incomingFirst, onResolve }: TrackImportDialogProps) => {
    const [trackChoice, selectChoice] = useState<Exclude<TrackImportChoice, 'cancel'>>('stitch');
    const canStitch = incomingFirst !== undefined;
    const selectedChoice = canStitch ? trackChoice : 'replace';
    const [header, cancelLabel, stitchLabel, replaceLabel, applyLabel, stitchHint, replaceHint, unavailableHint] = useMultipleTranslations([
        translationKey.CombineTracks, translationKey.Cancel, translationKey.StitchTracks,
        translationKey.ReplaceTrack, translationKey.ApplyTrackImport,
        incomingFirst ? translationKey.StitchBefore : translationKey.StitchAfter,
        translationKey.ReplaceTrackHint, translationKey.StitchUnavailable,
    ].map((t) => ({ n: gearId, t })));

    return {
        canStitch, selectedChoice, selectChoice,
        header, cancelLabel, stitchLabel, replaceLabel, applyLabel, stitchHint, replaceHint, unavailableHint,
        cancel: () => onResolve('cancel'),
        apply: () => onResolve(selectedChoice),
    };
};
