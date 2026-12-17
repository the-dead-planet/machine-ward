import { ChronoLens, SurveillanceState, useMultipleTranslations, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import type { Icons } from "@ui";
import { Animatrix } from "./animatrix";
import type { PlaybackPacing } from "./model";

const playbackPacingIcons: Record<PlaybackPacing, keyof typeof Icons.NounProject> = {
    timeline: "ChartLineVariable",
    distance: "ChartLineConstant",
};

export const useCameraControls = (animatrix: Animatrix) => {
    const [animationControls, setAnimationControls] = useSubjectState(animatrix.controls$);
    const [followCurrentPointLabel, autoRotateLabel, pitchLabel, cameraAngleLabel, cameraRollLabel, zoomLabel] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.FollowCurrentPoint },
        { n: animatrix.namespace, t: animatrix.translationKey.AutoRotate },
        { n: animatrix.namespace, t: animatrix.translationKey.Pitch },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraAngle },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraRoll },
        { n: animatrix.namespace, t: animatrix.translationKey.Zoom },
    ]);
    return { animationControls, setAnimationControls, followCurrentPointLabel, autoRotateLabel, pitchLabel, cameraAngleLabel, cameraRollLabel, zoomLabel };
};

export const usePlaybackPacing = (animatrix: Animatrix, chronoLens: ChronoLens) => {
    const [{ playbackPacing }, setControls] = useSubjectState(animatrix.controls$);
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);
    const [surveillanceState] = useSubjectState(chronoLens.surveillanceState$);
    const translate = useTranslate();
    const [label, changeHint, lockedHint] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacingLocked },
    ]);
    const disabled = isPlaying || surveillanceState !== SurveillanceState.Stopped;
    const options = Animatrix.playbackPacingOptions.map(({ value, translationKey }) => {
        const optionLabel = translate({ n: animatrix.namespace, t: translationKey });
        return {
            value,
            label: optionLabel,
            iconName: playbackPacingIcons[value],
            tooltip: disabled ? undefined : `${changeHint}: ${optionLabel}`,
        };
    });

    return {
        playbackPacing,
        disabled,
        label,
        lockedHint,
        options,
        setPlaybackPacing: (nextPacing: typeof playbackPacing) => {
            if (!chronoLens.isPlaying$.value && chronoLens.surveillanceState$.value === SurveillanceState.Stopped) {
                setControls((controls) => ({ ...controls, playbackPacing: nextPacing }));
            }
        },
    };
};
