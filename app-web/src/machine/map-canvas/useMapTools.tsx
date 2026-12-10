import { useEffect } from "react";
import type { Map } from "maplibre-gl";
import { addGaugeTuning, addMapLayoutToolPopup } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { useWebMachineWard } from "@web-apparatus";
import { CartoConfigPopup } from "../controls/CartoConfigPopup";
import { GaugeControlsPopup } from "../controls/GaugeControlsPopup";

export const useMapTools = (map: Map) => {
    const { cartomancer, toolsStation } = useWebMachineWard();
    const [isInitialised] = useSubjectState(cartomancer.isInitialised$);

    useEffect(() => {
        if (!isInitialised) {
            return;
        }

        const detach = cartomancer.mountNavigationTools(async () => ({
            center: map.getCenter().toArray(),
            bearing: map.getBearing(),
            pitch: map.getPitch(),
            zoom: map.getZoom(),
        }), (options) => map.easeTo(options), map.getZoom());

        const updateCompass = () => cartomancer.updateCompass(map.getBearing(), map.getPitch());
        const updateZoom = () => cartomancer.updateZoom(map.getZoom());
        map.on('rotate', updateCompass);
        map.on('pitch', updateCompass);
        map.on('zoomend', updateZoom);

        return () => {
            map.off('rotate', updateCompass);
            map.off('pitch', updateCompass);
            map.off('zoomend', updateZoom);
            detach?.();
        };
    }, [map, cartomancer, isInitialised]);

    useEffect(() => addMapLayoutToolPopup(toolsStation, cartomancer, CartoConfigPopup), [toolsStation, cartomancer]);
    useEffect(() => addGaugeTuning(toolsStation, cartomancer, GaugeControlsPopup), [toolsStation, cartomancer]);
};
