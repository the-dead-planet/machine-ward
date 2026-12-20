import type { ViewStyle } from "react-native";

export interface PressFeatureProperties {
    screenPointX?: number;
    screenPointY?: number;
}

export type PressEventFeature = GeoJSON.Feature<GeoJSON.Point, PressFeatureProperties>;

export type MutableViewStyle = { -readonly [K in keyof ViewStyle]: ViewStyle[K] };

export interface TopBarBackAction {
    onBack?: () => void;
}
