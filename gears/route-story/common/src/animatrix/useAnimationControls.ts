import { ChronoLens, SurveillanceState, useMultipleTranslations, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Animatrix } from "./animatrix";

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

export const playerPacingLayout = {
    width: 48,
    gap: 18,
};

export const usePlaybackPacingOptions = (animatrix: Animatrix) => {
    const translate = useTranslate();
    return Animatrix.playbackPacingOptions.map(({ value, translationKey }) => ({
        value,
        label: translate({ n: animatrix.namespace, t: translationKey }),
    }));
};

export const usePlaybackPacing = (animatrix: Animatrix, chronoLens: ChronoLens) => {
    const [{ playbackPacing }, setControls] = useSubjectState(animatrix.controls$);
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);
    const [surveillanceState] = useSubjectState(chronoLens.surveillanceState$);
    return {
        playbackPacing,
        disabled: isPlaying || surveillanceState !== SurveillanceState.Stopped,
        setPlaybackPacing: (nextPacing: typeof playbackPacing) => {
            if (!chronoLens.isPlaying$.value && chronoLens.surveillanceState$.value === SurveillanceState.Stopped) {
                setControls((controls) => ({ ...controls, playbackPacing: nextPacing }));
            }
        },
    };
};
