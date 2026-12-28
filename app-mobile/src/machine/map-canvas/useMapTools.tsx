import { useEffect } from "react";
import { addGaugeTuning, addMapLayoutToolPopup, glitchmitter } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { CartoConfigPopup } from "../controls/CartoConfigPopup";
import { GaugeControlsPopup } from "../controls/GaugeControlsPopup";

export const useMapTools = (map: MobileMap, isReady: boolean) => {
    const { cartomancer, toolsStation } = useMobileMachineWard();

    useEffect(() => {
        // MapLibre recreates its handle on render; subscribing here would render the map again.
        const mapRef = map.map$.value;
        if (!isReady || !mapRef) {
            return;
        }
        return cartomancer.mountNavigationTools(
            () => (map.map$.value ?? mapRef).getViewState(),
            async (options) => {
                const camera = map.camera$.value;
                if (!camera) {
                    return;
                }
                const request = Symbol();
                if ("bearing" in options) {
                    map.cameraRequest = request;
                }
                try {
                    await camera.setStop({ ...options, duration: 500, easing: "ease" });
                    if ("bearing" in options && map.cameraRequest === request) {
                        map.cameraNavigation$.next({ bearing: options.bearing, pitch: options.pitch });
                    }
                } catch (error) {
                    glitchmitter.transmit("Cannot navigate map", error);
                }
            },
        );
    }, [map, cartomancer, isReady]);

    useEffect(() => addMapLayoutToolPopup(toolsStation, cartomancer, CartoConfigPopup), [toolsStation, cartomancer]);
    useEffect(() => addGaugeTuning(toolsStation, cartomancer, GaugeControlsPopup), [toolsStation, cartomancer]);
};
