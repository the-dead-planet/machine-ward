import { ComponentType, createElement } from "react";
import { BehaviorSubject, distinctUntilChanged, map as rxjsMap, Observable, Subscription } from "rxjs";
import {
    backgroundMapStyle,
    customRoadsMapStyle,
    openFreeMapBrightStyle,
    openFreeMapDarkStyle,
    openFreeMapLibertyStyle,
    openFreeMapPositronStyle,
    openFreeMapFiordStyle,
    osmMapStyle,
} from "./map-styles";
import { StorageKeeper } from "../storage-keeper";
import { CartomancerTranslationKey, CompassOptions, GaugeControlsType, MapBorder, MapEditDocument, MapEditorComponents, MapEditorOptions, MapLayout, OverlayComponentProps, ZoomOptions } from "./model";
import { registerMapEditShortcuts } from "./map-edit-shortcuts";
import type { Keysmith } from "../keysmith";
import type { SignaliumBureau } from "../signalium-bureau";
import { ToolIconTooltip, ToolsStation } from "../tools-station";
import { addCompassToolIcon, addZoomToolIcons, currentZoomIconId, mapLoadStatusToolIconId, updateCompassIcon } from "./tool-icons";
import { TranslationTable, Translatron } from "../translatron";
import * as Translations from "./translations";
import { Icons, ThemeMode } from "@ui";

interface SelectedStyle {
    id: keyof typeof Cartomancer.styles;
}

interface MapEditingServices {
    keysmith: Keysmith;
    signaliumBureau: SignaliumBureau;
}

/**
 * Stores and manages the map.
 */
export class Cartomancer<TMap> {
    public static readonly maxPitch = 60;
    public static readonly maxZoom = 18;
    public namespace = 'cartomancer';
    public translations: TranslationTable<CartomancerTranslationKey> = Translations;
    public translationKey = CartomancerTranslationKey;
    public map: TMap | null = null;

    public static styles = {
        'background': backgroundMapStyle,
        'open-free-map-bright': openFreeMapBrightStyle,
        'open-free-map-dark': openFreeMapDarkStyle,
        'open-free-map-fiord': openFreeMapFiordStyle,
        'open-free-map-positron': openFreeMapPositronStyle,
        'open-free-map-liberty': openFreeMapLibertyStyle,
        'osm': osmMapStyle,
        'custom-roads': customRoadsMapStyle
    }

    public static cartomancerFailedNoticeId = 'cartomancer-failed';

    private defaultStyleId: keyof typeof Cartomancer.styles;

    public static defaultGaugeControls: GaugeControlsType = {
        globeProjection: true,
        showZoomButtons: true,
        showCompass: true,
        showGreenScreen: false,
    }

    public static defaultMapLayout: MapLayout = {
        size: {
            type: 'full-screen',
            width: 400,
            height: 400
        },
        borderWidth: 0,
        borderColor: '#000',
        borderRadius: '0',
        innerBorderWidth: 0,
        innerBorderColor: '#000000',
        boxShadow: '',
        innerBoxShadow: '',
    };

    /**
     * For mouse and touch events, in pixels
     */
    public static interactionBufferPx = 4;

    public isInitialised$ = new BehaviorSubject(false);
    public isStyleLoaded$ = new BehaviorSubject(false);

    private selectedStyleStorageId = 'cartomancer:map-style';
    private selectedStyleStorageSubscription: Subscription | null = null;
    public selectedStyle$: BehaviorSubject<SelectedStyle>;
    public selectedStyleThemeMode$: Observable<ThemeMode>;

    private gaugeControlsStorageId = 'cartomancer:gauge-controls';
    private gaugeControlsStorageSubscription: Subscription | null = null;
    private removeNavigationTools?: () => void;
    private removeMapLoadStatusTool?: () => void;
    private toolsStation?: ToolsStation<TMap>;
    private editingServices?: MapEditingServices;
    private activeEditor?: MapEditDocument;
    private readonly mapEditors = new Map<string, () => void>();
    private clickedZoom = { current: null as number | null };
    private zoomEndTimeout?: ReturnType<typeof setTimeout>;
    public gaugeControls$: BehaviorSubject<GaugeControlsType>;
    public readonly projection$: Observable<'globe' | 'mercator'>;

    private mapLayoutStorageId = 'cartomancer:map-layout';
    private mapLayoutStorageSubscription: Subscription | null = null;
    public mapLayout$: BehaviorSubject<MapLayout>;
    public readonly mapBorder$ = new BehaviorSubject<MapBorder | null>(null);

    public constructor(private readonly mapEditorComponents?: MapEditorComponents<TMap>) {
        this.defaultStyleId = 'open-free-map-dark';
        this.selectedStyle$ = new BehaviorSubject<SelectedStyle>({ id: this.defaultStyleId });
        this.selectedStyleThemeMode$ = this.selectedStyle$.pipe(rxjsMap(({ id }) => Cartomancer.styles[id].mode));
        this.gaugeControls$ = new BehaviorSubject(Cartomancer.defaultGaugeControls);
        this.projection$ = this.gaugeControls$.pipe(
            rxjsMap(({ globeProjection }) => globeProjection ? 'globe' : 'mercator'),
            distinctUntilChanged(),
        );
        this.mapLayout$ = new BehaviorSubject(Cartomancer.defaultMapLayout);
    }

    public initialize = (
        storageKeeper: StorageKeeper,
        translatron: Translatron,
        toolsStation: ToolsStation<TMap>,
        signal?: AbortSignal,
        editingServices?: MapEditingServices,
    ) => {
        translatron.register(this.namespace, this.translations);
        this.toolsStation = toolsStation;
        this.editingServices = editingServices;

        return Promise.all([
            storageKeeper.synchronizeSubjectWithStorage(this.selectedStyle$, this.selectedStyleStorageId, this.cleanUpSelectedStyle, signal)
                .then((subscription) => this.selectedStyleStorageSubscription = subscription),
            storageKeeper.synchronizeSubjectWithStorage(this.gaugeControls$, this.gaugeControlsStorageId, undefined, signal)
                .then((subscription) => this.gaugeControlsStorageSubscription = subscription),
            storageKeeper.synchronizeSubjectWithStorage(this.mapLayout$, this.mapLayoutStorageId, undefined, signal)
                .then((subscription) => this.mapLayoutStorageSubscription = subscription),
        ]);
    };

    public cleanUp = () => {
        this.mapEditors.forEach(unregister => unregister());
        this.removeNavigationTools?.();
        this.removeMapLoadStatusTool?.();
        this.toolsStation = undefined;
        this.editingServices = undefined;
        this.bounds$.next(null);
        this.selectedStyleStorageSubscription?.unsubscribe();
        this.gaugeControlsStorageSubscription?.unsubscribe();
        this.mapLayoutStorageSubscription?.unsubscribe();
    };

    public navigationBlocker?: () => void;

    public mountNavigationTools = (
        getViewState: () => Promise<CompassOptions & ZoomOptions>,
        easeTo: (options: CompassOptions | ZoomOptions) => void,
        initialZoom: number | null = null,
    ) => {
        const toolsStation = this.toolsStation;
        if (!toolsStation) {
            return;
        }
        this.removeNavigationTools?.();
        const clickedZoom = { current: initialZoom };
        this.clickedZoom = clickedZoom;
        const navigate = (options: CompassOptions | ZoomOptions) => {
            if (this.navigationBlocker) {
                clickedZoom.current = null;
                this.navigationBlocker();
                return;
            }
            easeTo(options);
        };
        let removeCompass: (() => void) | undefined;
        let removeZoom: (() => void) | undefined;
        const compass = this.gaugeControls$.pipe(rxjsMap(({ showCompass }) => showCompass), distinctUntilChanged())
            .subscribe(() => {
                removeCompass?.();
                removeCompass = addCompassToolIcon(this.gaugeControls$.value, toolsStation, this, getViewState, navigate);
            });
        const zoom = this.gaugeControls$.pipe(rxjsMap(({ showZoomButtons }) => showZoomButtons), distinctUntilChanged())
            .subscribe(() => {
                removeZoom?.();
                removeZoom = addZoomToolIcons(this.gaugeControls$.value, toolsStation, this, clickedZoom, getViewState, navigate, Cartomancer.maxZoom);
            });
        const remove = () => {
            if (this.removeNavigationTools !== remove) {
                return;
            }
            this.removeNavigationTools = undefined;
            clearTimeout(this.zoomEndTimeout);
            compass.unsubscribe();
            zoom.unsubscribe();
            removeCompass?.();
            removeZoom?.();
        };
        this.removeNavigationTools = remove;
        return remove;
    };

    public updateCompass = (bearing: number, pitch: number) => {
        if (this.toolsStation) {
            updateCompassIcon(this.toolsStation, { bearing, pitch });
        }
    };

    public updateZoom = (zoom: number, preservePendingClicks = true) => {
        if (!this.removeNavigationTools) {
            return;
        }
        this.toolsStation?.toolIcons$.value.get(currentZoomIconId)?.value$.next(zoom.toFixed(1));
        clearTimeout(this.zoomEndTimeout);
        if (preservePendingClicks) {
            this.zoomEndTimeout = setTimeout(() => { this.clickedZoom.current = zoom; }, 200);
        } else {
            this.clickedZoom.current = zoom;
        }
    };

    public mountMapLoadStatusTool = (tooltip: ToolIconTooltip, onClick: () => void) => {
        const toolsStation = this.toolsStation;
        if (!toolsStation) {
            return;
        }
        this.removeMapLoadStatusTool?.();
        toolsStation.addToolIcon(mapLoadStatusToolIconId, { placement: 'right', order: 5, visibility: 'hidden', tooltip, onClick });
        const remove = () => {
            if (this.removeMapLoadStatusTool === remove) {
                toolsStation.removeToolIcon(mapLoadStatusToolIconId);
                this.removeMapLoadStatusTool = undefined;
            }
        };
        this.removeMapLoadStatusTool = remove;
        return remove;
    };

    public updateMapLoadStatus = (status: 'loading' | 'ready' | 'failed') => {
        const tool = this.toolsStation?.toolIcons$.value.get(mapLoadStatusToolIconId);
        tool?.icon$.next((status === 'failed' ? Icons.NounProject.Glitch : Icons.NounProject.Loading) as unknown as string);
        tool?.iconMotion$.next(status === 'loading' ? 'spin' : undefined);
        tool?.visibility$.next(status === 'ready' ? 'hidden' : 'shown');
    };

    public bearing$ = new BehaviorSubject(0);
    public zoom$ = new BehaviorSubject(0);
    public bounds$ = new BehaviorSubject<GeoJSON.BBox | null>(null);
    public overlays$ = new BehaviorSubject<Map<string, ComponentType<OverlayComponentProps<TMap>>>>(new Map());

    private cleanUpSelectedStyle = (state: unknown): Partial<SelectedStyle> => {
        const { id } = state as SelectedStyle;

        if (Cartomancer.styles[id]) {
            return { id };
        }

        return { id: this.defaultStyleId };
    };

    /**
     * Adds map overlay components rendered in the map area unconditionally.
     * If an overlay with a given id exists, it will be overwritten.
     */
    public addOverlay = (id: string, component: ComponentType<OverlayComponentProps<TMap>>) => {
        const nextOverlays = new Map(this.overlays$.value);
        nextOverlays.set(id, component);
        this.overlays$.next(nextOverlays);
    };

    /**
     * Removes the map overlay component with a given `id`.
     */
    public removeOverlay = (id: string) => {
        const nextOverlays = new Map(this.overlays$.value);
        nextOverlays.delete(id);
        this.overlays$.next(nextOverlays);
    };

    public registerMapEditor = (id: string, editor: MapEditDocument, options: MapEditorOptions) => {
        this.mapEditors.get(id)?.();
        const components = this.mapEditorComponents;
        const { toolsStation } = this;
        const { keysmith, signaliumBureau } = this.editingServices ?? {};
        const open = options.openOnMap;
        const openOnMap = open && (() => !this.activeEditor && open());
        const border: MapBorder = { color: "secondary", animation: "fade-in-out" };
        let shortcuts: Subscription | undefined;

        if (components) {
            this.addOverlay(id, ({ map }) => createElement(components.overlay, {
                id,
                map,
                editor,
                openOnMap,
                showSinglePoint: options.showSinglePoint,
            }));
        }

        const active = editor.editTool$.pipe(rxjsMap(Boolean), distinctUntilChanged()).subscribe(editing => {
            if (editing) {
                this.activeEditor?.close();
                this.activeEditor = editor;
                this.mapBorder$.next(border);
                if (components) {
                    toolsStation?.addTopTool(id, () => createElement(components.toolbar, { editor }));
                }
                if (keysmith) {
                    shortcuts = registerMapEditShortcuts(keysmith, id, this.namespace, options.shortcutOwner, editor);
                }
            } else if (this.activeEditor === editor) {
                this.activeEditor = undefined;
                shortcuts?.unsubscribe();
                toolsStation?.removeTopTool(id);
                if (this.mapBorder$.value === border) {
                    this.mapBorder$.next(null);
                }
            }
        });
        const drawingHint = signaliumBureau && editor.editTool$.pipe(
            rxjsMap(tool => tool === "draw"),
            distinctUntilChanged(),
        ).subscribe(drawing => signaliumBureau.setHint(`${id}.draw-point`, drawing ? {
            text: { n: this.namespace, t: CartomancerTranslationKey.DrawPointHint },
        } : null));

        const unregister = () => {
            if (this.mapEditors.get(id) !== unregister) {
                return;
            }

            this.mapEditors.delete(id);
            editor.close();
            active.unsubscribe();
            drawingHint?.unsubscribe();
            if (components) {
                this.removeOverlay(id);
            }
        };
        this.mapEditors.set(id, unregister);

        return unregister;
    };

    private static EARTH_RADIUS = 6378137;

    private static metersPerPixel(latitude: number, zoom: number) {
        return (
            Math.cos((latitude * Math.PI) / 180) *
            2 *
            Math.PI *
            this.EARTH_RADIUS /
            (256 * Math.pow(2, zoom))
        );
    }

    /**
     * Converts pixel buffer to meters.
     * @param lat Latitude of the location.
     * @param zoom Current map zoom.
     * @param bufferPx Will be added to the main interaction buffer.
     * @returns 
     */
    public static getBufferInMeters(lat: number, zoom: number, bufferPx = 0) {
        return Math.round(this.metersPerPixel(lat, zoom) * (bufferPx + this.interactionBufferPx));
    }
}
