import type { ComponentType } from "react";
import { LngLat } from "@tinker-chest";
import { ColorVariant } from "@ui";
import { ExifData } from "../../parsers";
import type { BehaviorSubject, Observable } from "rxjs";
import type { EditableLine, EditableLineDraft } from "./editable-line";
import type { TranslationId } from "../translatron";

export type MapEditTool = "select" | "draw";

export interface MapEditToolbarControls {
    editTool$: BehaviorSubject<MapEditTool | null>;
    historyAvailability$: BehaviorSubject<{ canUndo: boolean; canRedo: boolean }>;
    undo: () => void;
    redo: () => void;
    close: () => void;
}

export interface MapEditDocument extends MapEditToolbarControls, Pick<EditableLine, "selected$" | "cancelGesture$" | "append" | "place" | "removeSelected"> {
    readonly draft$: Observable<EditableLineDraft> & { readonly value: EditableLineDraft };
}

export interface MapEditorOptions {
    openOnMap?: () => boolean;
    showSinglePoint?: boolean;
    shortcutOwner: TranslationId;
}

export interface MapEditorProps<TMap> extends OverlayComponentProps<TMap> {
    id: string;
    editor: MapEditDocument;
    openOnMap?: () => boolean;
    showSinglePoint?: boolean;
}

export interface MapEditorComponents<TMap> {
    overlay: ComponentType<MapEditorProps<TMap>>;
    toolbar: ComponentType<{ editor: MapEditToolbarControls }>;
}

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
    DrawLine = 'draw-line',
    SelectPoint = 'select-point',
    FinishEditing = 'finish-editing',
    MapEditTool = 'map-edit-tool',
    DrawPointHint = 'draw-point-hint',
    DeletePoint = 'delete-point',
    UndoEdit = 'undo-edit',
    RedoEdit = 'redo-edit',
};
