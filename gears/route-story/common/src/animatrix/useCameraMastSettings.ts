import { useMultipleTranslations } from "@apparatus";
import { clamp } from "@tinker-chest";
import { Animatrix } from "./animatrix";
import { useCameraControls, useCompassBadge } from "./useAnimationControls";
import { CAMERA_ROLL_ENABLED, CameraAxis, cameraAxisRanges } from "./camera-axes";

export const useCameraMastSettings = (
    animatrix: Animatrix,
    currentHeading: () => number,
    applyCamera: (change: { bearing?: number; pitch?: number; roll?: number; zoom?: number }) => void,
) => {
    const {
        animationControls, setAnimationControls, pitchLabel, cameraRollLabel, autoRotateLabel,
    } = useCameraControls(animatrix);
    useCompassBadge(animatrix, animationControls.followCurrentPointPosition);
    const [bearingLabel, cameraZoomLabel] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.CameraBearing },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraZoom },
    ]);

    const toggleTracking = () => {
        const current = animatrix.controls$.value;
        const followCurrentPointPosition = !current.followCurrentPointPosition;
        setAnimationControls({ ...current, followCurrentPointPosition });
        applyCamera({
            bearing: current.cameraBearing + (followCurrentPointPosition && current.followCurrentPointBearing ? currentHeading() : 0),
            ...(followCurrentPointPosition && { zoom: current.cameraZoom }),
        });
    };

    const toggleHeadingTracking = () => {
        const current = animatrix.controls$.value;
        const followCurrentPointBearing = !current.followCurrentPointBearing;
        setAnimationControls({ ...current, followCurrentPointBearing });
        applyCamera({ bearing: current.cameraBearing + (followCurrentPointBearing ? currentHeading() : 0) });
    };

    const updateCamera = (setting: CameraAxis | "cameraZoom", value: number) => {
        const current = animatrix.controls$.value;
        if (!Number.isFinite(value) || (setting === "cameraRoll" && !CAMERA_ROLL_ENABLED)) {
            return;
        }
        const nextValue = clamp(value, setting === "cameraZoom" ? Animatrix.zoomRange : cameraAxisRanges[setting]);
        if (nextValue !== current[setting]) {
            setAnimationControls({ ...current, [setting]: nextValue });
        }
        switch (setting) {
            case "cameraBearing": {
                applyCamera({ bearing: nextValue + (current.followCurrentPointPosition && current.followCurrentPointBearing ? currentHeading() : 0) });
                break;
            }
            case "cameraPitch":
                applyCamera({ pitch: nextValue });
                break;
            case "cameraRoll":
                applyCamera({ roll: nextValue });
                break;
            case "cameraZoom":
                applyCamera({ zoom: nextValue });
                break;
        }
    };

    return {
        animationControls: {
            ...animationControls,
            followCurrentPointBearing: animationControls.followCurrentPointPosition && animationControls.followCurrentPointBearing,
            ...(!CAMERA_ROLL_ENABLED && { cameraRoll: 0, showRollDial: false }),
        },
        setAnimationControls, updateCamera, toggleTracking, toggleHeadingTracking, autoRotateLabel, cameraZoomLabel,
        axisLabels: {
            cameraBearing: bearingLabel,
            cameraPitch: pitchLabel,
            cameraRoll: cameraRollLabel,
        },
    };
};
