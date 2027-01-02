import { useState } from "react";
import { ChronoLens, useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { RouteStoryFile, RouteStoryProps } from "../model";

type StoryActionProps<TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData> = Pick<
    RouteStoryProps<TMap, TChronoLens, TFile, TImageData>,
    "gearId" | "translationKey" | "data$" | "fileOperator" | "images$" | "resetStory"
>;

export const useStoryAction = <TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData>({
    gearId, translationKey, data$, fileOperator, images$, resetStory,
}: StoryActionProps<TMap, TChronoLens, TFile, TImageData>, action: 'purge' | 'restore') => {
    const [{ geojson }] = useSubjectState(data$);
    const [busy] = useSubjectState(fileOperator.isLoading$);
    const [pending] = useSubjectState(fileOperator.pendingTrack$);
    const [images] = useSubjectState(images$);
    const [restoring, setRestoring] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const isPurge = action === 'purge';
    const [label, cancelLabel, confirmationText, confirmLabel] = useMultipleTranslations([
        { n: gearId, t: isPurge ? translationKey.PurgeStory : translationKey.RestoreImages },
        { n: gearId, t: translationKey.Cancel },
        { n: gearId, t: isPurge ? translationKey.PurgeStoryText : translationKey.RestoreImagesText },
        { n: gearId, t: isPurge ? translationKey.PurgeStory : translationKey.ConfirmRestoreImages },
    ]);

    return {
        disabled: !geojson || busy || !!pending || restoring || (!isPurge && (geojson.features.length < 2 || !images.some((image) => image.data))),
        label,
        cancelLabel,
        confirmationText,
        confirmLabel,
        showConfirmation,
        openConfirmation: () => setShowConfirmation(true),
        closeConfirmation: () => setShowConfirmation(false),
        confirm: async () => {
            setShowConfirmation(false);
            if (!data$.value.geojson || fileOperator.isLoading$.value || fileOperator.pendingTrack$.value) {
                return;
            }
            if (isPurge) {
                await resetStory().catch(console.error);
            } else {
                setRestoring(true);
                try {
                    await fileOperator.restoreImagePlacement();
                } catch (error) {
                    console.error(error);
                } finally {
                    setRestoring(false);
                }
            }
        },
    };
};
