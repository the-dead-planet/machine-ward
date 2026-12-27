import { useEffect } from "react";
import { glitchmitter, useTranslation } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { Animatrix, useCameraMastSettings } from "@the-dead-planet/machine-ward-gears-route-story-common";

const noticeId = "route-story-camera-tracking";

export const useMobileCameraMast = (
    animatrix: Animatrix,
    map: Pick<MobileMap, "camera$" | "cameraNavigation$" | "navigationBlocked$">,
    currentHeading: () => number,
) => {
    const { cartomancer, chronoLens, signaliumBureau } = useMobileMachineWard();
    const [playing] = useSubjectState(chronoLens.isPlaying$);
    const text = useTranslation({ n: animatrix.namespace, t: animatrix.translationKey.CameraNavigationBlocked });
    const settings = useCameraMastSettings(animatrix, currentHeading, ({ bearing, pitch, zoom }) => {
        // During tracking the playback loop owns the native camera, including live drag previews.
        if (chronoLens.isPlaying$.value && animatrix.controls$.value.followCurrentPointPosition) {
            return;
        }
        map.camera$.value?.setStop({
            ...(bearing !== undefined && { bearing }),
            ...(pitch !== undefined && { pitch }),
            ...(zoom !== undefined && { zoom }),
            duration: 0,
        }).catch((error: unknown) => glitchmitter.transmit("Cannot preview route camera", error));
    });
    const tracking = settings.animationControls.followCurrentPointPosition;

    useEffect(() => {
        const subscription = map.cameraNavigation$.subscribe((change) => {
            animatrix.previewMapCamera(change);
            animatrix.commitMapCamera();
        });
        return () => {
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
