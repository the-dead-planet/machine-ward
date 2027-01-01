import { ComponentType, createElement, RefObject } from "react";
import { ToolbarTuningPopupProps, ToolIcon, ToolPopupProps, ToolsStation, TopToolsProps } from "../tools-station";
import { Icons } from "@ui";
import type { Cartomancer } from "./cartomancer";
import { CartomancerTranslationKey, CompassOptions, GaugeControlsType, ZoomOptions } from "./model";

export const gaugeControlOptions: readonly [keyof GaugeControlsType, CartomancerTranslationKey][] = [
    ["globeProjection", CartomancerTranslationKey.GlobeView],
    ["showZoomButtons", CartomancerTranslationKey.ShowZoomButtons],
    ["showCompass", CartomancerTranslationKey.ShowCompassButton],
    ["showGreenScreen", CartomancerTranslationKey.ShowGreenScreen],
];

const attributionToolIconId = 'cartomancer-attribution';
export const compassToolIconId = 'cartomancer-compass';
const zoomInIconId = 'cartomancer-zoom-in';
export const currentZoomIconId = 'cartomancer-current-zoom';
const zoomOutIconId = 'cartomancer-zoom-out';
export const mapLoadStatusToolIconId = 'map-load-status';

export const addAttributionTool = <TMap>(
    toolsStation: ToolsStation<TMap>,
    component: ComponentType<TopToolsProps<TMap>>,
): (() => void) => {
    toolsStation.addTopTool(attributionToolIconId, component);

    return () => {
        toolsStation.removeTopTool(attributionToolIconId);
    };
};

export const addCompassToolIcon = <TMap>(
    gaugeControls: GaugeControlsType,
    toolsStation: ToolsStation<TMap>,
    cartomancer: Cartomancer<TMap>,
    getViewState: () => Promise<CompassOptions>,
    easeTo: ((options: CompassOptions) => void) | undefined,
): (() => void) => {
    const abortController = new AbortController();

    if (!gaugeControls.showCompass) {
        return () => { };
    }

    const compassToolIcon = toolsStation.addToolIcon(compassToolIconId, {
        icon: Icons.NounProject.North as unknown as string,
        placement: 'right',
        order: 1,
        tooltip: { n: cartomancer.namespace, t: cartomancer.translationKey.Compass },
        onClick: () => {
            getViewState()
                .then(({ center }) => {
                    if (abortController.signal.aborted) {
                        return;
                    }
                    easeTo?.({ center, bearing: 0, pitch: 0 });
                })
                .catch(console.error)
        },
    });

    getViewState()
        .then(({ bearing, pitch }) => {
            if (abortController.signal.aborted) {
                return;
            }
            compassToolIcon.rotate$.next(Math.round(bearing));
            compassToolIcon.pitch$.next(Math.round(pitch));
        })
        .catch(console.error);

    return () => {
        abortController.abort();
        toolsStation.removeToolIcon(compassToolIconId);
    };
};

export const updateCompassIcon = <TMap>(
    toolsStation: ToolsStation<TMap>,
    { bearing, pitch }: { bearing: number; pitch: number },
) => {
    const compassToolIcon = toolsStation.toolIcons$.value.get(compassToolIconId);
    compassToolIcon?.rotate$.next(Math.round(bearing));
    compassToolIcon?.pitch$.next(Math.round(pitch));
};

export const addZoomToolIcons = <TMap>(
    gaugeControls: GaugeControlsType,
    toolsStation: ToolsStation<TMap>,
    cartomancer: Cartomancer<TMap>,
    clickedZoom: RefObject<number | null>,
    getViewState: () => Promise<ZoomOptions>,
    easeTo: ((options: ZoomOptions) => void) | undefined,
    maxZoom: number,
): (() => void) => {
    const abortController = new AbortController();

    if (!gaugeControls.showZoomButtons) {
        return () => { };
    }

    toolsStation.addToolIcon(zoomOutIconId, {
        icon: Icons.NounProject.Minus as unknown as string,
        onClick: () => {
            getViewState()
                .then((viewState) => {
                    clickedZoom.current = Math.min((clickedZoom.current ?? maxZoom) - 1, Math.ceil(viewState.zoom - 1));
                    easeTo?.({ zoom: clickedZoom.current, center: viewState.center });
                })
                .catch(console.error)
        },
        placement: 'right',
        tooltip: { n: cartomancer.namespace, t: cartomancer.translationKey.ZoomOut },
        order: 2,
    });

    toolsStation.addToolIcon(currentZoomIconId, {
        value: cartomancer.zoom$.value.toFixed(1),
        onClick: () => {
            getViewState()
                .then((viewState) => {
                    easeTo?.({ zoom: Math.round(viewState.zoom), center: viewState.center });
                })
                .catch(console.error);
        },
        placement: 'right',
        order: 3,
        tooltip: (value) => ({
            n: cartomancer.namespace,
            t: cartomancer.translationKey.RoundCurrentZoom,
            p: typeof value === 'string' ? { zoom: Number(value).toFixed(0) } : undefined,
        }),
    });

    toolsStation.addToolIcon(zoomInIconId, {
        icon: Icons.NounProject.Plus as unknown as string,
        onClick: () => {
            getViewState()
                .then((viewState) => {
                    clickedZoom.current = Math.min(maxZoom, Math.max((clickedZoom.current ?? 0) + 1, Math.floor(viewState.zoom + 1)));
                    easeTo?.({ zoom: clickedZoom.current, center: viewState.center });
                });
        },
        placement: 'right',
        tooltip: { n: cartomancer.namespace, t: cartomancer.translationKey.ZoomIn },
        order: 4,
    });

    return () => {
        abortController.abort();
        toolsStation.removeToolIcon(zoomInIconId);
        toolsStation.removeToolIcon(currentZoomIconId);
        toolsStation.removeToolIcon(zoomOutIconId);
    };
};

export const addMapLayoutToolPopup = <TMap>(
    toolsStation: ToolsStation<TMap>,
    cartomancer: Cartomancer<TMap>,
    CartoConfigPopup: ComponentType<ToolPopupProps<TMap> & { toolIcon: ToolIcon<TMap> }>,
): (() => void) => {
    const id = 'map-layout-controls';
    const title = { n: cartomancer.namespace, t: cartomancer.translationKey.CartoConfig };
    const toolIcon = toolsStation.addToolIcon(id, {
        icon: Icons.NounProject.MapLayout as unknown as string,
        placement: 'right',
        order: 5,
        tooltip: title,
        onClick: () => {
            if (toolIcon.active$.value) {
                toolsStation.closeToolPopup(id);
                return;
            }
            toolIcon.active$.next(true);
            toolsStation.openToolPopup(id);
        },
    });
    toolsStation.addToolPopup(id, {
        title,
        contentComponent: (props) => createElement(CartoConfigPopup, { ...props, toolIcon }),
        onClose: () => toolIcon.active$.next(false),
    });

    return () => {
        toolsStation.removeToolPopup(id);
        toolsStation.removeToolIcon(id);
    };
};

export const addGaugeTuning = <TMap>(
    toolsStation: ToolsStation<TMap>,
    cartomancer: Cartomancer<TMap>,
    GaugeControlsPopup: ComponentType<ToolbarTuningPopupProps<TMap>>,
): (() => void) => {
    const id = 'cartomancer:gauge-controls';
    toolsStation.addToolbarTuningContribution(id, {
        side: 'right',
        title: { n: cartomancer.namespace, t: cartomancer.translationKey.GaugeControls },
        contentComponent: GaugeControlsPopup,
        order: 0,
    });
    return () => toolsStation.removeToolbarTuningContribution(id);
};
