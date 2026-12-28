import { useEffect, useEffectEvent } from "react";
import { filter, take } from "rxjs";
import { glitchmitter, useTranslation } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { Animatrix, useCameraMastSettings } from "@the-dead-planet/machine-ward-gears-route-story-common";

const noticeId = "route-story-camera-tracking";

export const useMobileCameraMast = (
    animatrix: Animatrix,
    map: Pick<MobileMap, "map$" | "camera$" | "cameraRequest" | "cameraNavigation$" | "navigationBlocked$">,
    currentHeading: () => number,
) => {
    const { cartomancer, chronoLens, signaliumBureau } = useMobileMachineWard();
    const [playing] = useSubjectState(chronoLens.isPlaying$);
    const text = useTranslation({ n: animatrix.namespace, t: animatrix.translationKey.CameraNavigationBlocked });
    const applyCamera = async (change: { bearing?: number; pitch?: number; zoom?: number }) => {
        const camera = map.camera$.value;
        const tracking = animatrix.controls$.value.followCurrentPointPosition;
        // During tracking the playback loop owns the native camera, including live drag previews.
        if (!camera || (chronoLens.isPlaying$.value && tracking)) {
            return;
        }
        const request = Symbol();
        map.cameraRequest = request;
        const { cameraBearing, cameraPitch } = animatrix.liveControls;
        // A newer free-camera request supersedes both axes, even if the previous one failed.
        const stop = tracking ? change : { bearing: cameraBearing, pitch: cameraPitch };
        try {
            await camera.setStop({ ...stop, duration: 0 });
        } catch (error) {
            glitchmitter.transmit("Cannot preview route camera", error);
            if (map.cameraRequest !== request) {
                return;
            }
            try {
                const view = await map.map$.value?.getViewState();
                if (!view || map.cameraRequest !== request || tracking !== animatrix.controls$.value.followCurrentPointPosition) {
                    return;
                }
                if (stop.bearing !== undefined) {
                    const heading = stop.bearing - cameraBearing;
                    animatrix.updateMast("cameraBearing", ((view.bearing - heading) % 360 + 360) % 360);
                }
                if (stop.pitch !== undefined) {
                    animatrix.updateMast("cameraPitch", view.pitch);
                }
                if (stop.zoom !== undefined) {
                    animatrix.updateMast("cameraZoom", view.zoom);
                }
            } catch (readError) {
                glitchmitter.transmit("Cannot read route camera", readError);
            }
        }
    };
    const settings = useCameraMastSettings(animatrix, currentHeading, applyCamera);
    const tracking = settings.animationControls.followCurrentPointPosition;
    const restoreOrientation = useEffectEvent(() => { void applyCamera({}); });

    useEffect(() => {
        if (!tracking) {
            const ready = map.camera$.pipe(filter(Boolean), take(1)).subscribe(() => restoreOrientation());
            return () => ready.unsubscribe();
        }
    }, [map, animatrix, tracking]);

    useEffect(() => {
        const subscription = map.cameraNavigation$.subscribe((change) => {
            animatrix.previewMapCamera(change);
            animatrix.commitMapCamera();
        });
        return () => {
            map.cameraRequest = undefined;
            subscription.unsubscribe();
            animatrix.endMastDrag();
        };
    }, [map, animatrix]);

    useEffect(() => {
        if (!tracking || !playing) {
            return;
        }
        cartomancer.navigationBlocker = () => {
            if (!signaliumBureau.notices$.value.some(({ id }) => id === noticeId)) {
                signaliumBureau.addNotice({ id: noticeId, type: "intel", text });
            }
        };
        map.navigationBlocked$.next(true);
        return () => {
            map.navigationBlocked$.next(false);
            cartomancer.navigationBlocker = undefined;
            signaliumBureau.removeNotice(noticeId);
        };
    }, [map, tracking, playing, cartomancer, signaliumBureau, text]);

    return settings;
};
