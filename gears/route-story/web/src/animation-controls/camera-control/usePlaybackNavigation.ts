import { useEffect } from "react";
import type { Map, MapEventType } from "maplibre-gl";
import { useSubjectState } from "@tinker-chest";
import { useWebMachineWard } from "@web-apparatus";

const noticeId = "route-story-camera-tracking";

export const usePlaybackNavigation = (map: Map, cameraTrackingEnabled: boolean, text: string) => {
    const { cartomancer, chronoLens, signaliumBureau } = useWebMachineWard();
    const [playing] = useSubjectState(chronoLens.isPlaying$);

    useEffect(() => {
        if (!cameraTrackingEnabled || !playing) {
            return;
        }
        const notify = () => {
            if (!signaliumBureau.notices$.value.some(({ id }) => id === noticeId)) {
                signaliumBureau.addNotice({ id: noticeId, type: "intel", text });
            }
        };
        const block = (event: MapEventType["mousedown" | "touchstart" | "wheel" | "dblclick"]) => {
            event.preventDefault();
            if (event.type === "wheel" || event.type === "dblclick") {
                notify();
            }
        };
        const onDrag = (event: MapEventType["mousemove" | "touchmove"]) => {
            if ("touches" in event.originalEvent || event.originalEvent.buttons) {
                notify();
            }
        };
        const onKey = (event: KeyboardEvent) => {
            if (!event.ctrlKey && !event.metaKey && !event.altKey && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "+", "=", "-", "_"].includes(event.key)) {
                event.preventDefault();
                event.stopPropagation();
                notify();
            }
        };
        const canvas = map.getCanvas();
        const events = ["mousedown", "touchstart", "wheel", "dblclick"] as const;
        cartomancer.navigationBlocker = notify;

        for (const event of events) {
            map.on(event, block);
        }

        map.on("mousemove", onDrag);
        map.on("touchmove", onDrag);
        canvas.addEventListener("keydown", onKey);

        return () => {
            cartomancer.navigationBlocker = undefined;
            for (const event of events) {
                map.off(event, block);
            }
            map.off("mousemove", onDrag);
            map.off("touchmove", onDrag);
            canvas.removeEventListener("keydown", onKey);
            signaliumBureau.removeNotice(noticeId);
        };
    }, [map, cameraTrackingEnabled, playing, cartomancer, signaliumBureau, text]);
};
