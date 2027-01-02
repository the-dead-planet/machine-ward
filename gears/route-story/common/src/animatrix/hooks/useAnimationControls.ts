import { useEffect } from "react";
import {
    ChronoLens, compassToolIconId, SurveillanceState, ToolIconBadge,
    useMachineWard, useMultipleTranslations, useTranslate,
} from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Icons } from "@ui";
import { Animatrix } from "../animatrix";
import type { PlaybackPacing } from "../model";

const playbackPacingIcons: Record<PlaybackPacing, keyof typeof Icons.NounProject> = {
    timeline: "Time",
    distance: "RouteDistance",
};

export const useCompassBadge = (animatrix: Animatrix, cameraTrackingEnabled: boolean) => {
    const { toolsStation } = useMachineWard();
    const [tools] = useSubjectState(toolsStation.toolIcons$);
    const badge$ = cameraTrackingEnabled ? undefined : tools.get(compassToolIconId)?.badge$;

    useEffect(() => {
        if (!badge$) {
            return;
        }
        const previous = badge$.value;
        const badge: ToolIconBadge = {
            content: { icon: Icons.NounProject.Link, color: "intel" },
            tooltip: { n: animatrix.namespace, t: animatrix.translationKey.LinkedCameraCompass },
        };
        badge$.next(badge);

        return () => {
            if (badge$.value === badge) {
                badge$.next(previous);
            }
        };
    }, [animatrix, badge$]);
};

export const useCameraControls = (animatrix: Animatrix) => {
    const [animationControls, setAnimationControls] = useSubjectState(animatrix.controls$);
    const [preview] = useSubjectState(animatrix.cameraPreview$);

    const [
        cameraTrackingLabel,
        rotateCameraWithRouteLabel,
        pitchLabel,
        cameraAngleLabel,
        cameraRollLabel,
        zoomLabel,
    ] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.CameraTracking },
        { n: animatrix.namespace, t: animatrix.translationKey.RotateCameraWithRoute },
        { n: animatrix.namespace, t: animatrix.translationKey.Pitch },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraAngle },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraRoll },
        { n: animatrix.namespace, t: animatrix.translationKey.Zoom },
    ]);

    return {
        animationControls: preview ? { ...animationControls, ...preview } : animationControls,
        setAnimationControls,
        cameraTrackingLabel,
        rotateCameraWithRouteLabel,
        pitchLabel,
        cameraAngleLabel,
        cameraRollLabel,
        zoomLabel,
    };
};

export const usePlaybackPacing = (animatrix: Animatrix, chronoLens: ChronoLens) => {
    const [distanceOnly] = useSubjectState(animatrix.distanceOnly$);
    const [{ playbackPacing }, setControls] = useSubjectState(animatrix.controls$);
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);
    const [surveillanceState] = useSubjectState(chronoLens.surveillanceState$);
    const translate = useTranslate();

    const [
        label,
        lockedHint,
    ] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacingLocked },
    ]);
    const disabled = distanceOnly || isPlaying || surveillanceState !== SurveillanceState.Stopped;
    const options = Animatrix.playbackPacingOptions.map(({ value, translationKey, tooltipKey }) => ({
        value,
        label: translate({ n: animatrix.namespace, t: translationKey }),
        iconName: playbackPacingIcons[value],
        tooltip: disabled ? undefined : translate({ n: animatrix.namespace, t: tooltipKey }),
    }));

    return {
        playbackPacing,
        disabled,
        label,
        lockedHint,
        options,
        setPlaybackPacing: (nextPacing: typeof playbackPacing) => {
            if ((!animatrix.distanceOnly$.value || nextPacing === 'distance') && !chronoLens.isPlaying$.value && chronoLens.surveillanceState$.value === SurveillanceState.Stopped) {
                setControls((controls) => ({ ...controls, playbackPacing: nextPacing }));
            }
        },
    };
};
