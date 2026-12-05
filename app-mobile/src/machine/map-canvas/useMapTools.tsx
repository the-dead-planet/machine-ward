import { useEffect, useRef } from "react";
import { addCompassToolIcon, addMapLayoutToolPanel, addZoomToolIcons } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { CartoConfigPanel } from "../controls/CartoConfigPanel";

export const useMapTools = (map: MobileMap, isReady: boolean) => {
    const { cartomancer, toolsStation } = useMobileMachineWard();
    const [gaugeControls] = useSubjectState(cartomancer.gaugeControls$);
    const clickedZoom = useRef<number>(null);

    useEffect(() => {
        // MapLibre recreates its handle on render; subscribing here would render the map again.
        const mapRef = map.map$.value;
        if (!mapRef || !isReady) {
            return;
        }

        const removeCompassToolIcon = addCompassToolIcon(
            gaugeControls,
            toolsStation,
            cartomancer,
            mapRef.getViewState,
            map.camera$.value?.easeTo,
        );

        return () => {
            removeCompassToolIcon();
        };
    }, [map, gaugeControls.showCompass, isReady]);

    useEffect(() => {
        const mapRef = map.map$.value;
        if (!mapRef || !isReady) {
            return;
        }

        const removeZoomToolIcons = addZoomToolIcons(
            gaugeControls,
            toolsStation,
            cartomancer,
            clickedZoom,
            mapRef.getViewState,
            map.camera$.value?.easeTo,
        );

        return () => {
            removeZoomToolIcons();
        };
    }, [map, gaugeControls.showZoomButtons, isReady]);

    useEffect(() => {
        const removeMapLayoutToolPanel = addMapLayoutToolPanel(CartoConfigPanel, toolsStation, cartomancer);

        return () => {
            removeMapLayoutToolPanel();
        };
    }, []);
};
