import { useEffect } from "react";
import { addGaugeTuning, addMapLayoutToolPopup } from "@apparatus";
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
            (options) => map.camera$.value?.easeTo(options),
        );
    }, [map, cartomancer, isReady]);

    useEffect(() => addMapLayoutToolPopup(toolsStation, cartomancer, CartoConfigPopup), [toolsStation, cartomancer]);
    useEffect(() => addGaugeTuning(toolsStation, cartomancer, GaugeControlsPopup), [toolsStation, cartomancer]);
};
