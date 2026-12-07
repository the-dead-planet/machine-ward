import { Layer } from "@maplibre/maplibre-react-native";
import { Platform } from "react-native";
import { RouteCircleLayerSpec, RouteLineLayerSpec, RouteSymbolLayerSpec } from "@the-dead-planet/machine-ward-gears-route-story-common";

export const renderLayerSpec = (spec: RouteLineLayerSpec | RouteCircleLayerSpec | RouteSymbolLayerSpec) => {
    if (spec.type === 'line') {
        const { 'line-dasharray': dashArray, ...solidPaint } = spec.paint;
        // Android MapLibre can drop the entire stroke when drawing dashes.
        const paint = Platform.OS === 'android' && dashArray ? solidPaint : spec.paint;
        return (
            <Layer
                key={spec.id}
                type="line"
                id={spec.id}
                filter={spec.filter}
                layout={spec.layout}
                paint={paint}
            />
        );
    }

    if (spec.type === 'symbol') {
        return (
            <Layer
                key={spec.id}
                type="symbol"
                id={spec.id}
                layout={spec.layout}
                paint={spec.paint}
            />
        );
    }

    return (
        <Layer
            key={spec.id}
            type="circle"
            id={spec.id}
            filter={spec.filter}
            layout={spec.layout}
            paint={spec.paint}
        />
    );
};
