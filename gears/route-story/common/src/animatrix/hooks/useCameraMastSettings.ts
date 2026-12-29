import { useMultipleTranslations } from "@apparatus";
import { clamp } from "@tinker-chest";
import { Animatrix } from "../animatrix";
import { useCameraControls, useCompassBadge } from "./useAnimationControls";
import { CameraAxis, cameraAxisRanges, effectiveRoll, enabledCameraAxes } from "../tinkers/camera-axes";

export const useCameraMastSettings = (
    animatrix: Animatrix,
    currentHeading: () => number,
    applyCamera: (change: { bearing?: number; pitch?: number; roll?: number; zoom?: number }) => void,
) => {
    const {
        animationControls,
        setAnimationControls,
        pitchLabel,
        cameraRollLabel,
        cameraTrackingLabel,
        rotateCameraWithRouteLabel,
    } = useCameraControls(animatrix);

    useCompassBadge(animatrix, animationControls.cameraTrackingEnabled);

    const [
        bearingLabel,
        cameraZoomLabel,
    ] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.CameraBearing },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraZoom },
    ]);

    const [
        cameraTrackingAction,
        cameraTrackingHint,
        rotateCameraWithRouteAction,
        rotateCameraWithRouteHint,
    ] = useMultipleTranslations([
        { n: animatrix.namespace, t: animationControls.cameraTrackingEnabled ? animatrix.translationKey.DisableCameraTracking : animatrix.translationKey.EnableCameraTracking },
        { n: animatrix.namespace, t: animationControls.cameraTrackingEnabled ? animatrix.translationKey.CameraTrackingOnHint : animatrix.translationKey.CameraTrackingOffHint },
        { n: animatrix.namespace, t: animationControls.rotateCameraWithRoute ? animatrix.translationKey.StopRotatingCameraWithRoute : animatrix.translationKey.RotateCameraWithRoute },
        { n: animatrix.namespace, t: animationControls.rotateCameraWithRoute ? animatrix.translationKey.RotateCameraWithRouteOnHint : animatrix.translationKey.RotateCameraWithRouteOffHint },
    ]);

    const toggleCameraTracking = () => {
        const current = animatrix.controls$.value;
        const cameraTrackingEnabled = !current.cameraTrackingEnabled;
        setAnimationControls({ ...current, cameraTrackingEnabled });

        if (cameraTrackingEnabled) {
            applyCamera({
                pitch: current.cameraPitch,
                bearing: current.cameraBearing + (current.rotateCameraWithRoute ? currentHeading() : 0),
                zoom: current.cameraZoom,
            });
        }
    };

    const toggleRotateCameraWithRoute = () => {
        const current = animatrix.controls$.value;
        const rotateCameraWithRoute = !current.rotateCameraWithRoute;
        setAnimationControls({ ...current, rotateCameraWithRoute });
        applyCamera({ bearing: current.cameraBearing + (rotateCameraWithRoute ? currentHeading() : 0) });
    };

    const updateCamera = (setting: CameraAxis | "cameraZoom", value: number) => {
        const current = animatrix.controls$.value;

        if (!Number.isFinite(value) || (setting !== "cameraZoom" && !enabledCameraAxes.includes(setting))) {
            return;
        }

        const nextValue = clamp(value, setting === "cameraZoom" ? Animatrix.zoomRange : cameraAxisRanges[setting]);
        animatrix.updateMast(setting, nextValue);

        switch (setting) {
            case "cameraBearing": {
                applyCamera({ bearing: nextValue + (current.cameraTrackingEnabled && current.rotateCameraWithRoute ? currentHeading() : 0) });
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
            rotateCameraWithRoute: animationControls.cameraTrackingEnabled && animationControls.rotateCameraWithRoute,
            cameraRoll: effectiveRoll(animationControls.cameraRoll),
            showRollDial: enabledCameraAxes.includes("cameraRoll") && animationControls.showRollDial,
        },
        setAnimationControls,
        updateCamera,
        toggleCameraTracking,
        toggleRotateCameraWithRoute,
        rotateCameraWithRouteLabel,
        cameraZoomLabel,
        cameraTrackingLabel,
        cameraTrackingAction,
        cameraTrackingHint,
        rotateCameraWithRouteAction,
        rotateCameraWithRouteHint,
        axisLabels: {
            cameraBearing: bearingLabel,
            cameraPitch: pitchLabel,
            cameraRoll: cameraRollLabel,
        },
    };
};
