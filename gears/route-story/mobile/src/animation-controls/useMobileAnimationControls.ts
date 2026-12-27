import { glitchmitter } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { clamp, useSubjectState } from "@tinker-chest";
import {
    Animatrix,
    useCameraControls,
} from "@the-dead-planet/machine-ward-gears-route-story-common";

export const useMobileAnimationControls = (
    animatrix: Animatrix,
    map: Pick<MobileMap, "camera$">,
) => {
    const controls = useCameraControls(animatrix);
    const { chronoLens } = useMobileMachineWard();
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);

    const changeZoom = (value: number) => {
        const cameraZoom = clamp(value, Animatrix.zoomRange);
        controls.setAnimationControls((previous) => ({
            ...previous,
            cameraZoom,
        }));
        if (!isPlaying) {
            map.camera$.value?.zoomTo(cameraZoom, { duration: 0 });
        }
    };
    const changePitch = (value: number) => {
        const cameraPitch = clamp(value, Animatrix.cameraPitchRange);
        controls.setAnimationControls((previous) => ({
            ...previous,
            cameraPitch,
        }));
        if (!isPlaying) {
            map.camera$.value
                ?.setStop({ pitch: cameraPitch, duration: 0 })
                .catch((error: unknown) => {
                    glitchmitter.transmit("Cannot preview camera pitch", error);
                });
        }
    };

    return { ...controls, changeZoom, changePitch };
};
