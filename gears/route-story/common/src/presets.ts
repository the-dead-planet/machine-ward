import { AnimationControlsType, Animatrix } from "./animatrix";
import { Preset, RouteStoryTranslationKey as Key } from "./model";

// Don't offer changes before the picker knows whether a recording is in progress.
export const DEFAULT_PRESETS_DISABLED = true;

export const routeStoryPresets: Record<Preset, {
    label: Key;
    animation: Partial<AnimationControlsType>;
}> = {
    classic: {
        label: Key.PresetClassic,
        animation: {
            followCurrentPointPosition: true,
            followCurrentPointBearing: true,
            cameraPitch: 60,
            cameraBearing: 0,
            cameraRoll: 0,
            cameraZoom: 15,
            easeDuration: Animatrix.defaultControls.easeDuration,
            panToWholeRouteAtEnd: Animatrix.defaultControls.panToWholeRouteAtEnd,
        },
    },
    fixed: {
        label: Key.PresetFixed,
        animation: {
            followCurrentPointPosition: false,
            followCurrentPointBearing: false,
        },
    },
};

export const routeStoryPresetIds = Object.keys(routeStoryPresets) as Preset[];

export const detectRouteStoryPreset = (animation: AnimationControlsType): Preset | undefined =>
    routeStoryPresetIds.find((id) => {
        const preset = routeStoryPresets[id].animation;
        return (Object.keys(preset) as (keyof AnimationControlsType)[])
            .every((key) => animation[key] === preset[key]);
    });
