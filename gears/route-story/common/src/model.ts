import { BehaviorSubject, Observable } from "rxjs";
import { ChronoLens, MarkerImage, ToolIcon } from "@apparatus";
import { ParsingResultWithError } from "@tinker-chest";
import { Icons, SliderRange } from "@ui";
import { FileOperator } from "./file-operator";
import { PlayerOperator } from "./player-operator";
import type { ImageMarkerOperator } from "./image-marker-operator";
import { Animatrix } from "./animatrix";
import { RouteGeometryData } from "./tinkers";

export interface RoutePositionReadoutValues {
    distance: string;
    elapsed: string | null;
    timestamp: string | null;
}

export interface RoutePlaybackReadoutValues {
    recordingPosition: string;
    percentage: string;
    estimate?: string;
    readout: RoutePositionReadoutValues;
}

export interface RouteTimes {
    generated?: boolean;
    startTime: string;
    endTime: string;
    startTimeEpoch: number;
    endTimeEpoch: number;
    duration: number;
}

export interface RouteStoryState {
    /**
     * When enabled will show light underlay below the slider to mark which part of the route is currently visible in viewport.
     * Defaults to `true`.
     */
    viewportRangePlayerVisibility: boolean;
    /**
     * When enabled, will show the draggable image markers on the slider.
     * Defaults to `true`.
     */
    markerPlayerVisibility: boolean;
    /**
     * When enabled, will show the image markers layer on the map.
     * Defaults to `true`.
     */
    markerLayerVisibility: boolean;
    /**
     * Shape and size of image marker thumbnails on the map.
     * Defaults to a circle at medium size.
     */
    imageMarkerStyle: ImageMarkerStyle;
    /**
     * Applied to the route line part after current point.
     */
    routeStyleInactive: RouteStoryLineStyle;
    /**
     * Applied to the route line part before current point.
     */
    routeStyleActive: RouteStoryLineStyle;
    currentPoint: CurrentPointStyle;
}

export interface RouteStoryLineStyle {
    showRouteLine: boolean;
    showRoutePoints: boolean;
    pointColor: string;
    pointRadius: number;
    color: string;
    width: number;
    outlineColor: string;
    outlineWidth: number;
    lineStyle: 'solid' | 'dashed';
    colorTransitionLengthPixels: number;
}

export type ImageMarkerShape = 'circle' | 'square' | 'hexagon';
export type ImageMarkerSize = 'small' | 'medium' | 'large';

export interface ImageMarkerStyle {
    shape: ImageMarkerShape;
    size: ImageMarkerSize;
}

export interface CurrentPointStyle {
    fillColor: string;
    size: number;
    icon: CurrentPointIconName;
    autoRotate: boolean;
    rotation: number;
    rotationAlignment: 'map' | 'viewport';
}

export const currentPointIconNames = [
    'Circle',
    'AeroplaneSide01',
    'AeroplaneSide02',
    'AeroplaneTop01',
    'BikeFront01',
    'BikeSide01',
    'BikeSide02',
    'BikerSide01',
    'CarFront01',
    'CarSide01',
    'CarSide02',
    'CarSide03',
    'CarTop01',
    'EBikeSide01',
    'MotorcycleSide01',
    'Rocket01',
    'RunCameleon01',
    'RunSide01',
    'RunSide02',
    'RunWomanSide01',
    'ScooterFront01',
    'TrainFront01',
    'TrainSide01',
    'TrainSide02',
    'VanSide01',
    'VanSide02',
    'Walk01',
    'WalkDog01',
    'WalkFamily01',
    'WalkFamily02',
    'WalkMobile01',
    'WalkShoes01',
    'ZeppelinSide01',
    'ZeppelinSide02',
] as const satisfies readonly (Exclude<keyof typeof Icons, 'NounProject'> | keyof typeof Icons.NounProject)[];

export type CurrentPointIconName = typeof currentPointIconNames[number];

export interface RouteStoryLayerStylingPopupProps<TMap> {
    toolIcon: ToolIcon<TMap>;
}

export interface RouteStoryProps<TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData> {
    gearId: string;
    translationKey: typeof RouteStoryTranslationKey;
    animatrix: Animatrix;
    playbackPresets: PlaybackPresets;
    data$: BehaviorSubject<ParsingResultWithError>;
    routeGeometryData$: BehaviorSubject<RouteGeometryData | null>;
    state$: BehaviorSubject<RouteStoryState>;
    routeTimes$: BehaviorSubject<RouteTimes | null>;
    images$: BehaviorSubject<MarkerImage<TImageData>[]>;
    displayedImageCount$: Observable<number>;
    progressMs$: BehaviorSubject<number>;
    viewportRanges$: Observable<SliderRange[]>;
    fileOperator: FileOperator<TMap, TChronoLens, TFile, TImageData>;
    renameRoute: (name: string) => void;
    resetStory: () => Promise<void>;
    playerOperator: PlayerOperator<TMap, TChronoLens, TFile, TImageData>;
    imageMarkerOperator: ImageMarkerOperator;
    fitBoundsHandler: (map: TMap, boundingBox?: GeoJSON.BBox) => void;
}

export interface RouteFitBoundsProps<TMap> {
    data$: BehaviorSubject<ParsingResultWithError>;
    onFitBounds: (map: TMap, sw: [number, number], ne: [number, number]) => void;
}

export interface RouteStoryFile {
    name?: string | null;
    type: string | null;
}

export type TrackImportChoice = 'stitch' | 'replace' | 'cancel';

export enum RouteStoryTranslationKey {
    DrawRoute = 'draw-route',
    IncompleteRoute = 'incomplete-route',
    IncompleteRouteImages = 'incomplete-route-images',
    EditRoute = 'edit-route',
    AddImages = 'add-images',
    AcquireTarget = 'acquire-target',
    UploadGps = 'upload-gps',
    UploadImages = 'upload-images',
    RestoreImages = 'restore-images',
    RestoreImagesText = 'restore-images-text',
    ConfirmRestoreImages = 'confirm-restore-images',
    CombineTracks = 'combine-tracks',
    StitchTracks = 'stitch-tracks',
    ReplaceTrack = 'replace-track',
    ApplyTrackImport = 'apply-track-import',
    StitchBefore = 'stitch-before',
    StitchAfter = 'stitch-after',
    ReplaceTrackHint = 'replace-track-hint',
    StitchUnavailable = 'stitch-unavailable',
    Images = 'images',
    Shape = 'shape',
    Square = 'square',
    Hexagon = 'hexagon',
    Small = 'small',
    Medium = 'medium',
    Large = 'large',
    Description = 'description',
    PreviousImages = 'previous-images',
    NextImages = 'next-images',
    Player = 'player',
    NoName = 'no-name',
    Rename = 'rename',
    UploadFile = 'upload-file',
    ReplaceFile = 'replace-file',
    PurgeStory = 'purge-story',
    Cancel = 'cancel',
    DestroyRecording = 'destroy-recording',
    StartRecording = 'start-recording',
    StopRecording = 'stop-recording',
    PauseRecording = 'pause-recording',
    ResumeRecording = 'resume-recording',
    Record = 'record',
    Stop = 'stop',
    Resume = 'resume',
    Destroy = 'destroy',
    LayerAestheticOptions = 'layer-aesthetic-options',
    OpenLayerAestheticOptions = 'open-layer-aesthetic-options',
    Lines = 'lines',
    Points = 'points',
    Line = 'line',
    Outline = 'outline',
    LineStyle = 'line-style',
    CurrentPoint = 'current-point',
    Active = 'active',
    Inactive = 'inactive',
    Color = 'color',
    Solid = 'solid',
    Dashed = 'dashed',
    Size = 'size',
    Icon = 'icon',
    AutoRotate = 'auto-rotate',
    Rotation = 'rotation',
    RotationAlignment = 'rotation-alignment',
    Map = 'map',
    Viewport = 'viewport',
    Circle = 'circle',
    Opacity = 'opacity',
    ColorTransitionLength = 'color-transition-length',
    RestoreDefaults = 'restore-defaults',
    Close = 'close',
    Slider = 'slider',
    Play = 'play',
    Pause = 'pause',
    Image = 'image',
    MoveImageBackward = 'move-image-backward',
    MoveImageForward = 'move-image-forward',
    MoveImageBackwardLargeStep = 'move-image-backward-large-step',
    MoveImageForwardLargeStep = 'move-image-forward-large-step',
    MoveImageStepDescription = 'move-image-step-description',
    MoveImageLargeStepDescription = 'move-image-large-step-description',
    MoveImageMakeAvailable = 'move-image-make-available',
    MoveImageMakeUnavailable = 'move-image-make-unavailable',
    MoveImageActivationHint = 'move-image-activation-hint',
    PanToImage = 'pan-to-image',
    ShowImageMarkers = 'show-image-markers',
    ShowImageLayer = 'show-image-layer',
    HideImageLayer = 'hide-image-layer',
    HideImageMarkers = 'hide-image-markers',
    Markers = 'markers',
    Timing = 'timing',
    RecordingFrameRate = 'recording-frame-rate',
    Camera = 'camera',
    PurgeStoryText = 'purge-story-text',
    PlaybackPreset = 'playback-preset',
    CustomPreset = 'custom-preset',
    PresetClassic = 'preset-classic',
    PresetFixed = 'preset-fixed',
}

export type Preset = 'classic' | 'fixed';

export interface PlaybackPresets {
    selected$: Observable<Preset | undefined>;
    disabled$: Observable<boolean>;
    apply: (preset: Preset) => void;
}
