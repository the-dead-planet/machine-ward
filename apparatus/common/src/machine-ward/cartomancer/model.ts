import { LngLat } from "@tinker-chest";
import { ColorVariant } from "@ui";
import { ExifData } from "../../parsers";

export interface MapBorder {
    color: ColorVariant;
    animation: 'none' | 'blinking' | 'fade-in-out';
}

export interface CompassOptions {
    center: [number, number];
    bearing: number;
    pitch: number;
}

export interface ZoomOptions {
    center: [number, number];
    zoom: number;
}

export interface GaugeControlsType {
    globeProjection: boolean;
    showZoomButtons: boolean;
    showCompass: boolean;
    showGreenScreen: boolean;
}

export interface MapLayout {
    size: MapLayoutSize;
    borderWidth: number;
    borderColor: string;
    innerBorderWidth: number;
    innerBorderColor: string;
    borderRadius: string;
    boxShadow: string;
    innerBoxShadow: string;
};

export interface MapLayoutSize {
    type: 'manual' | 'full-screen',
    width: number;
    height: number;
}

export interface OverlayComponentProps<TMap> {
    map: TMap;
}

export interface MarkerImage<TImageData> {
    id: number;
    name: string;
    progress: number;
    lngLat?: LngLat;
    distanceFraction?: number;
    data?: TImageData;
    exif?: ExifData;
    error?: string;
}

export interface LoadedImageData<TImageData> extends Omit<MarkerImage<TImageData>, 'progress' | 'error' | 'data'> {
    distanceFraction: number;
    data: TImageData;
}

export enum CartomancerTranslationKey {
    Compass = 'compass',
    ZoomIn = 'zoom-in',
    RoundCurrentZoom = 'round-current-zoom',
    ZoomOut = 'zoom-out',
    CartoConfig = 'carto-config',
    LeftTuning = 'left-tuning',
    RightTuning = 'right-tuning',
    Tuning = 'tuning',
    CartoLayout = 'carto-layout',
    GaugeControls = 'gauge-controls',
    FullScreen = 'full-screen',
    Width = 'width',
    Height = 'height',
    BorderWidth = 'border-width',
    InnerBorderWidth = 'inner-border-width',
    BorderColor = 'border-color',
    InnerBorderColor = 'inner-border-color',
    BoxShadow = 'box-shadow',
    InnerBoxShadow = 'inner-box-shadow',
    Radius = 'radius',
    GlobeView = 'globe-view',
    ShowZoomButtons = 'show-zoom-buttons',
    ShowCompassButton = 'show-compass-button',
    ShowGreenScreen = 'show-green-screen',
    Style = 'style',
};
