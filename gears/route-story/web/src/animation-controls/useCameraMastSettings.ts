import type { Map } from "maplibre-gl";
import { useMultipleTranslations } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { clamp } from "@tinker-chest";
import { Animatrix, getRoutePose, useCameraControls } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../model";
import { CAMERA_ROLL_ENABLED, CameraAxis, cameraAxisRanges } from "./tinkers";

export const useCameraMastSettings = ({
    map, animatrix, data$, routeTimes$, routeGeometryData$, progressMs$,
}: WebRouteStoryProps & { map: Map }) => {
    const { chronoLens } = useWebMachineWard();
    const {
        animationControls, setAnimationControls, pitchLabel, cameraRollLabel, autoRotateLabel,
    } = useCameraControls(animatrix);
    const [bearingLabel, cameraZoomLabel] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.CameraBearing },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraZoom },
    ]);

    const routeHeading = () => {
        const { geojson } = data$.value;
        const routeTimes = routeTimes$.value;
        const routeGeometry = routeGeometryData$.value;
        return geojson && routeTimes && routeGeometry
            ? getRoutePose(geojson, routeTimes.startTimeEpoch + progressMs$.value, routeGeometry).heading
            : 0;
    };

    const toggleHeadingTracking = () => {
        const current = animatrix.controls$.value;
        const followCurrentPointBearing = !current.followCurrentPointBearing;
        setAnimationControls({ ...current, followCurrentPointBearing });
        if (!chronoLens.isPlaying$.value) {
            map.setBearing(current.cameraBearing + (followCurrentPointBearing ? routeHeading() : 0));
        }
    };

    const updateCamera = (setting: CameraAxis | "cameraZoom", value: number) => {
        const current = animatrix.controls$.value;
        if (!Number.isFinite(value) || (setting === "cameraRoll" && !CAMERA_ROLL_ENABLED)) {
            return;
        }
        const nextValue = clamp(value, setting === "cameraZoom" ? Animatrix.zoomRange : cameraAxisRanges[setting]);
        if (nextValue === current[setting] && setting !== "cameraBearing") {
            return;
        }
        setAnimationControls({ ...current, [setting]: nextValue });
        if (chronoLens.isPlaying$.value) {
            return;
        }
        switch (setting) {
            case "cameraBearing": {
                map.setBearing(nextValue + (current.followCurrentPointBearing ? routeHeading() : 0));
                break;
            }
            case "cameraPitch":
                map.setPitch(nextValue);
                break;
            case "cameraRoll":
                map.setRoll(nextValue);
                break;
            case "cameraZoom":
                map.setZoom(nextValue);
                break;
        }
    };

    return {
        animationControls: CAMERA_ROLL_ENABLED ? animationControls : { ...animationControls, cameraRoll: 0, showRollDial: false },
        setAnimationControls, updateCamera, toggleHeadingTracking, autoRotateLabel, cameraZoomLabel,
        axisLabels: {
            cameraBearing: bearingLabel,
            cameraPitch: pitchLabel,
            cameraRoll: cameraRollLabel,
        },
    };
};
