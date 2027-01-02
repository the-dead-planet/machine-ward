import { ComponentType, FC } from "react";
import { BehaviorSubject, combineLatest, defer, distinctUntilChanged, EMPTY, filter, map, Observable, of, shareReplay, skip, Subscription, switchMap, take } from "rxjs";
import {
    ToolPanelProps,
    MarkerImage,
    OverlayComponentProps,
    Gear,
    TranslationTable,
    TranslationId,
    GearTranslationKey,
    ChronoLens,
    SurveillanceState,
    ToolPopupProps,
    TopToolsProps,
    MapEditTool,
} from "@apparatus";
import { GeoJson, ParsingResultWithError } from "@tinker-chest";
import { RouteStoryProps, RouteTimes, RouteStoryFile, RouteStoryTranslationKey, RouteStoryState, PlaybackPresets, RouteStoryLayerStylingPopupProps } from "./model";
import { FileOperator } from "./file-operator";
import { PlayerOperator } from "./player-operator";
import { getRouteGeometryData, RouteGeometryData } from "./tinkers";
import { Icons, SliderRange } from "@ui";
import * as Translations from "./translations";
import { Animatrix, getDisplayedImageCount$ } from "./animatrix";
import { defaultRouteStoryState, draggingImage$, draggingPlacement$ } from "./layer-specification";
import { ImageMarkerOperator } from "./image-marker-operator";
import { cleanUpRouteStoryState } from "./route-story-state";
import { getVisibleRouteRanges } from "./player/player-slider/route-ranges";
import { detectRouteStoryPreset, routeStoryPresets } from "./presets";
import { ManualRoute, type ManualRouteDraft, manualRouteData, readManualDraft } from "./manual-route";
import { useIncompleteRouteNotice } from "./useIncompleteRouteNotice";

const arePresetsDisabled = (state: SurveillanceState) => state !== SurveillanceState.Stopped;
const manualDraftKey = 'route-story:manual-draft';

export abstract class RouteStoryGear<TMap, TChronoLens extends ChronoLens, TFile extends RouteStoryFile, TImageData> extends Gear<TMap, TChronoLens> {
    public readonly id = 'route-story';
    public description: TranslationId<RouteStoryTranslationKey> = {
        n: this.id,
        t: RouteStoryTranslationKey.Description,
    };
    public translations: TranslationTable<GearTranslationKey | RouteStoryTranslationKey> = Translations;
    public internalTranslationKey = RouteStoryTranslationKey;

    public icon = Icons.NounProject.PinCinema as unknown as string;

    public animatrix = new Animatrix();
    private dataSubscription: Subscription | null = null;
    private stateStorageSubscription: Subscription | null = null;
    public readonly data$ = new BehaviorSubject<ParsingResultWithError>({});
    public readonly manualRoute = new ManualRoute();
    private manualDraftSubscription?: Subscription;
    private manualDraftWrite = Promise.resolve();
    private cleanedUp = false;
    public readonly routeGeometryData$ = new BehaviorSubject<RouteGeometryData | null>(null);
    public readonly state$ = new BehaviorSubject<RouteStoryState>(defaultRouteStoryState);
    public readonly routeTimes$ = new BehaviorSubject<RouteTimes | null>(null);
    public readonly images$ = new BehaviorSubject<MarkerImage<TImageData>[]>([]);
    public readonly displayedImageCount$ = getDisplayedImageCount$(this.images$);
    public readonly progressMs$ = new BehaviorSubject(0);
    protected readonly playerActive$ = this.apparatus.toolsStation.activeBottomPanelToolId$.pipe(
        map((id) => id === this.playerToolId),
        distinctUntilChanged(),
    );
    public readonly viewportRanges$: Observable<SliderRange[]> = combineLatest([
        this.state$.pipe(map((state) => state.viewportRangePlayerVisibility), distinctUntilChanged()),
        this.playerActive$,
    ]).pipe(
        switchMap(([visible, active]) => visible && active
            ? combineLatest([
                this.apparatus.cartomancer.bounds$,
                this.data$,
                this.routeGeometryData$,
                this.routeTimes$,
                this.animatrix.controls$.pipe(map((controls) => controls.playbackPacing), distinctUntilChanged()),
            ]).pipe(map(([bounds, { geojson }, geometry, times, pacing]) => getVisibleRouteRanges(geojson, geometry, times, bounds, pacing)))
            : of<SliderRange[]>([])),
        shareReplay({
            bufferSize: 1,
            refCount: true,
        }),
    );

    public readonly playbackPresets: PlaybackPresets = {
        selected$: this.animatrix.controls$.pipe(map(detectRouteStoryPreset), distinctUntilChanged()),
        disabled$: defer(() => this.apparatus.chronoLens.surveillanceState$).pipe(
            map(arePresetsDisabled),
            distinctUntilChanged(),
        ),
        apply: (id) => {
            if (arePresetsDisabled(this.apparatus.chronoLens.surveillanceState$.value)) {
                return;
            }
            const preset = routeStoryPresets[id];
            this.animatrix.controls$.next({ ...this.animatrix.controls$.value, ...preset.animation });
        },
    };

    public abstract fitBounds: (map: TMap, sw: [number, number], ne: [number, number]) => void;
    public abstract fileToText: (file: TFile,) => Promise<string>;
    public abstract readImage: (file: TFile, imageId: number, geojson?: GeoJson) => Promise<void>;
    public abstract onCleanupStory: (data: ParsingResultWithError, images: MarkerImage<TImageData>[]) => Promise<void>;

    public engageRouteStory?: () => void;
    public disengageRouteStory?: () => void;

    private subscribeToDataUpdates = (): Subscription => {
        return this.data$.pipe(map(({ geojson }) => geojson), distinctUntilChanged())
            .subscribe((geojson) => {
                this.progressMs$.next(0);
                const manual = this.routeSource === 'manual';
                this.routeGeometryData$.next(geojson && (!manual || geojson.features.length > 1) ? getRouteGeometryData(geojson, manual) : null);

                if (!geojson?.features[0] || (manual && geojson.features.length < 2)) {
                    this.routeTimes$.next(null);

                    return;
                }

                const startTime = geojson.features[0].properties.time;
                const endTime = geojson.features.slice(-1)[0]?.properties.time;
                const startTimeEpoch = new Date(startTime).valueOf();
                const endTimeEpoch = new Date(endTime).valueOf();

                this.routeTimes$.next({
                    startTime,
                    endTime,
                    startTimeEpoch,
                    endTimeEpoch,
                    duration: endTimeEpoch - startTimeEpoch,
                    generated: this.routeSource === 'manual',
                });
            });
    };

    public recTopBarToolId = 'rec';
    public abstract topBarChipComponent: ComponentType<RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;


    private layerStylingToolIconId = 'layer-styling';
    private markerLayerToolIconId = 'route-story-image-layer';
    public abstract layerStylingComponent: ComponentType<ToolPopupProps<TMap> & RouteStoryLayerStylingPopupProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;
    public abstract cameraComponent: ComponentType<TopToolsProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;

    private readonly playerToolId = 'player';
    private readonly cameraTopToolId = 'route-story-camera';
    private readonly routeEditorToolId = 'route-story-manual';
    public abstract playerComponent: ComponentType<ToolPanelProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;
    public abstract playerHeaderComponent: ComponentType<ToolPanelProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;


    private routeOverlayId = 'route';
    public abstract routeLayerComponent: ComponentType<OverlayComponentProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;

    private imagesOverlayId = 'images';
    public abstract imagesLayerComponent: ComponentType<OverlayComponentProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>>;

    /**
     * Wrapper to avoid binding issues in react native if components are wrapped in arg list.
     */
    public wrapProps<TProps extends {}, TToolProps extends {}>(
        Component: ComponentType<TToolProps & TProps>,
        props: TProps
    ): FC<TToolProps> {
        return (toolProps: TToolProps) => (
            <Component {...props} {...toolProps} />
        );
    }

    public getProps = (): RouteStoryProps<TMap, TChronoLens, TFile, TImageData> => ({
        gearId: this.id,
        translationKey: this.internalTranslationKey,
        animatrix: this.animatrix,
        playbackPresets: this.playbackPresets,
        data$: this.data$,
        routeGeometryData$: this.routeGeometryData$,
        state$: this.state$,
        routeTimes$: this.routeTimes$,
        images$: this.images$,
        displayedImageCount$: this.displayedImageCount$,
        progressMs$: this.progressMs$,
        viewportRanges$: this.viewportRanges$,
        fileOperator: this.fileOperator,
        renameRoute: this.renameRoute,
        resetStory: this.resetStory,
        playerOperator: this.playerOperator,
        imageMarkerOperator: this.imageMarkerOperator,
        fitBoundsHandler: this.fitBoundsHandler,
    });

    private registerMarkerLayerTool = (): Subscription => {
        const toolIcon = this.apparatus.toolsStation.addToolIcon(this.markerLayerToolIconId, {
            placement: 'left',
            tooltip: () => ({
                n: this.id,
                t: this.state$.value.markerLayerVisibility ? this.internalTranslationKey.HideImageLayer : this.internalTranslationKey.ShowImageLayer,
            }),
            onClick: () => this.state$.next({
                ...this.state$.value,
                markerLayerVisibility: !this.state$.value.markerLayerVisibility,
            }),
        });
        return this.state$.pipe(
            map((state) => state.markerLayerVisibility),
            distinctUntilChanged(),
        ).subscribe((visible) => {
            toolIcon.icon$.next((visible ? Icons.NounProject.ImageMarker : Icons.NounProject.ImageMarkerHidden) as unknown as string);
            toolIcon.active$.next(visible);
        });
    };

    public engage = () => {
        const stateSubscriptions = new Subscription();
        this.stateStorageSubscription = stateSubscriptions;
        this.animatrix.initialize(this.apparatus.storageKeeper, this.apparatus.translatron);
        this.apparatus.storageKeeper.synchronizeSubjectWithStorage(this.state$, 'route-story:state', cleanUpRouteStoryState)
            .then((subscription) => {
                stateSubscriptions.add(subscription);
            });
        this.engageRouteStory?.();
        this.dataSubscription = this.subscribeToDataUpdates();

        this.addPopupTool(
            this.layerStylingToolIconId,
            Icons.NounProject.Paint as unknown as string,
            { n: this.id, t: this.internalTranslationKey.LayerAestheticOptions },
            this.layerStylingComponent,
            { n: this.id, t: this.internalTranslationKey.OpenLayerAestheticOptions },
        );
        stateSubscriptions.add(this.registerMarkerLayerTool());
        this.apparatus.toolsStation.addTopTool(this.cameraTopToolId, this.wrapProps(this.cameraComponent, this.getProps()));
        stateSubscriptions.add(this.registerRouteEditor());

        this.apparatus.toolsStation.addToolPanel(
            this.playerToolId,
            {
                title: { n: this.id, t: this.internalTranslationKey.Player },
                placement: 'bottom',
                icon: Icons.NounProject.PlayerConfiguration as unknown as string,
                headerComponent: this.wrapProps(this.playerHeaderComponent, this.getProps()),
                contentComponent: this.wrapProps(this.playerComponent, this.getProps()),
            }
        );

        this.apparatus.toolsStation.activeBottomPanelToolId$.next(this.playerToolId);

        const RouteLayer = this.wrapProps<RouteStoryProps<TMap, TChronoLens, TFile, TImageData>, OverlayComponentProps<TMap>>(this.routeLayerComponent, this.getProps());
        const openEditor = () => this.openRouteEditor('draw');
        const RouteOverlay: FC<OverlayComponentProps<TMap>> = ({ map }) => {
            useIncompleteRouteNotice(this.id, this.manualRoute, this.images$, openEditor);

            return <RouteLayer map={map} />;
        };
        this.apparatus.cartomancer.addOverlay(this.routeOverlayId, RouteOverlay);
        this.apparatus.cartomancer.addOverlay(
            this.imagesOverlayId,
            this.wrapProps<RouteStoryProps<TMap, TChronoLens, TFile, TImageData>, OverlayComponentProps<TMap>>(this.imagesLayerComponent, this.getProps())
        );
        stateSubscriptions.add(this.fitInitialRoute());
    };

    protected cameraReady$(_map: TMap): Observable<boolean> {
        return of(true);
    }

    protected fitInitialRoute(): Subscription {
        const { cartomancer, toolsStation } = this.apparatus;
        return cartomancer.isStyleLoaded$.pipe(
            switchMap((loaded) => {
                const currentMap = cartomancer.map;
                if (!loaded || !currentMap) {
                    return EMPTY;
                }
                return combineLatest([
                    this.cameraReady$(currentMap),
                    toolsStation.measuredToolbarHeights$,
                    toolsStation.activeBottomPanelToolId$,
                ]).pipe(
                    filter(([ready, heights, panel]) => ready && currentMap === cartomancer.map && (!panel || heights.bottomPanel > 0)),
                    map(() => currentMap),
                );
            }),
            take(1),
        ).subscribe((currentMap) => {
            this.fitBoundsHandler(currentMap, this.data$.value.boundingBox);
        });
    }

    private addPopupTool(
        id: string,
        icon: string,
        title: TranslationId,
        Component: typeof this.layerStylingComponent,
        tooltip = title,
    ): void {
        const { toolsStation } = this.apparatus;
        const toolIcon = toolsStation.addToolIcon(id, {
            placement: 'left',
            order: 0,
            icon,
            tooltip,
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
            onClose: () => toolIcon.active$.next(false),
            contentComponent: this.wrapProps<RouteStoryLayerStylingPopupProps<TMap> & RouteStoryProps<TMap, TChronoLens, TFile, TImageData>, ToolPopupProps<TMap>>(Component, {
                ...this.getProps(),
                toolIcon,
            }),
        });
    }

    public disengage = () => {
        this.manualRoute.close();
        this.apparatus.toolsStation.removeToolIcon(this.routeEditorToolId);
        this.clearMarkerInteraction();
        this.apparatus.cartomancer.removeOverlay(this.imagesOverlayId);
        this.apparatus.cartomancer.removeOverlay(this.routeOverlayId);
        this.apparatus.toolsStation.removeToolPanel(this.playerToolId);
        this.apparatus.toolsStation.removeToolIcon(this.layerStylingToolIconId);
        this.apparatus.toolsStation.removeToolIcon(this.markerLayerToolIconId);
        this.apparatus.toolsStation.removeToolPopup(this.layerStylingToolIconId);
        this.apparatus.toolsStation.removeTopTool(this.cameraTopToolId);
        this.dataSubscription?.unsubscribe();
        this.stateStorageSubscription?.unsubscribe();
        this.disengageRouteStory?.();
        this.animatrix.cleanUp();
    };

    public override cleanup(): void {
        this.cleanedUp = true;
        this.manualRoute.close();
        this.manualDraftSubscription?.unsubscribe();
        this.clearMarkerInteraction();
        super.cleanup();
    }

    private clearMarkerInteraction(): void {
        this.imageMarkerOperator.clearImageMarkerSelection();
        draggingPlacement$.next(null);
        draggingImage$.next(null);
    }

    public renameRoute = (name: string): void => {
        const current = this.data$.value;
        const routeName = name.trim();
        if (current.geojson && routeName && routeName !== current.routeName) {
            if (this.routeSource === 'manual') {
                this.manualRoute.draft$.next({ ...this.manualRoute.draft$.value, name: routeName });
            } else {
                this.data$.next({ ...current, routeName });
            }
        }
    };

    public get routeSource(): 'manual' | 'gps' | null {
        return this.manualRoute.draft$.value.points.length ? 'manual' : this.data$.value.geojson ? 'gps' : null;
    }

    protected restoreManualRoute = async () => {
        const { storage } = this.apparatus.storageKeeper;
        try {
            const raw = await storage.getItem(manualDraftKey);
            const draft = raw ? readManualDraft(JSON.parse(raw)) : undefined;
            if (draft && !this.cleanedUp) {
                this.manualRoute.draft$.next(draft);
                this.data$.next(manualRouteData(draft));
                this.animatrix.distanceOnly$.next(true);
            }
        } catch (error) {
            this.reportManualDraftError(error);
        }

        if (!this.cleanedUp) {
            this.manualDraftSubscription = this.manualRoute.draft$.pipe(skip(1)).subscribe(draft => {
                this.animatrix.distanceOnly$.next(draft.points.length > 0);
                // A document reset has already removed the saved draft.
                if (!draft.points.length && !this.manualRoute.editTool$.value) {
                    return;
                }
                const controls = this.animatrix.controls$.value;
                if (draft.points.length && controls.playbackPacing !== 'distance') {
                    this.animatrix.controls$.next({ ...controls, playbackPacing: 'distance' });
                }
                this.data$.next(manualRouteData(draft));
                this.saveManualDraft(draft);
            });
        }

        return this.routeSource === 'manual';
    };

    private saveManualDraft = (draft: ManualRouteDraft) => {
        const { storage } = this.apparatus.storageKeeper;
        this.manualDraftWrite = this.manualDraftWrite.then(async () => {
            if (draft.points.length) {
                await storage.setItem(manualDraftKey, JSON.stringify(draft));
            } else {
                await storage.removeItem(manualDraftKey);
            }
        }).catch(this.reportManualDraftError);
        return this.manualDraftWrite;
    };

    private reportManualDraftError = (error: unknown) => {
        this.apparatus.signaliumBureau.addNotice({
            id: 'route-story-manual-draft',
            type: 'glitch',
            text: 'Could not load or save the manual route draft.',
            error: error instanceof Error ? error : new Error(String(error)),
        });
    };

    private registerRouteEditor = () => {
        const { toolsStation, cartomancer, chronoLens } = this.apparatus;
        const { editTool$, draft$ } = this.manualRoute;
        const subscriptions = new Subscription();
        subscriptions.add(cartomancer.registerMapEditor(this.routeEditorToolId, this.manualRoute, {
            openOnMap: () => this.openRouteEditor('draw'),
            showSinglePoint: true,
            shortcutOwner: { n: this.id, t: GearTranslationKey.GearName },
        }));
        const tool = toolsStation.addToolIcon(this.routeEditorToolId, {
            placement: 'left',
            icon: Icons.NounProject.DrawRoute as unknown as string,
            tooltip: { n: this.id, t: RouteStoryTranslationKey.DrawRoute },
            onClick: () => editTool$.value ? this.manualRoute.close() : this.openRouteEditor(this.routeSource === 'manual' ? 'select' : 'draw'),
        });
        subscriptions.add(combineLatest([editTool$, this.data$, draft$, this.images$, this.fileOperator.isLoading$, chronoLens.surveillanceState$, this.manualRoute.historyAvailability$])
            .subscribe(([activeTool]) => {
                tool.active$.next(activeTool !== null);
                tool.visibility$.next(this.routeSource === 'gps' ? 'hidden' : 'shown');
                tool.disabled$.next(!this.canEditRoute);
            }));
        let previousPanel: string | null = null;
        subscriptions.add(editTool$.pipe(map(Boolean), distinctUntilChanged(), skip(1)).subscribe(editing => {
            if (editing) {
                toolsStation.removeTopTool(this.cameraTopToolId);
                previousPanel = toolsStation.activeBottomPanelToolId$.value;
                if (previousPanel === this.playerToolId) {
                    toolsStation.activeBottomPanelToolId$.next(null);
                }
            } else {
                toolsStation.addTopTool(this.cameraTopToolId, this.wrapProps(this.cameraComponent, this.getProps()));
                if (previousPanel === this.playerToolId && toolsStation.activeBottomPanelToolId$.value === null) {
                    toolsStation.activeBottomPanelToolId$.next(previousPanel);
                }
            }
        }));
        subscriptions.add(this.animatrix.controls$.subscribe(controls => {
            if (this.routeSource === 'manual' && controls.playbackPacing !== 'distance') {
                this.animatrix.controls$.next({ ...controls, playbackPacing: 'distance' });
            }
        }));

        return subscriptions;
    };

    private get hasManualDocument(): boolean {
        const { canUndo, canRedo } = this.manualRoute.historyAvailability$.value;
        return this.routeSource === 'manual' || canUndo || canRedo;
    }

    private get canEditRoute(): boolean {
        return this.routeSource !== 'gps' && !this.fileOperator.isLoading$.value &&
            this.apparatus.chronoLens.surveillanceState$.value === SurveillanceState.Stopped &&
            (!this.images$.value.length || this.hasManualDocument);
    }

    private openRouteEditor = (tool: MapEditTool): boolean => {
        if (!this.canEditRoute) {
            return false;
        }

        this.playerOperator.stopForRouteChange();
        this.clearMarkerInteraction();
        this.manualRoute.editTool$.next(tool);

        return true;
    };

    private removeSavedDraft = async () => {
        this.manualRoute.close();
        if (!this.hasManualDocument) {
            return;
        }
        await this.manualDraftWrite;
        try {
            await this.apparatus.storageKeeper.storage.removeItem(manualDraftKey);
        } catch (error) {
            this.reportManualDraftError(error);
            throw error;
        }
        this.apparatus.signaliumBureau.removeNotice('route-story-manual-draft');
    };

    public setImportedTrack = async (result: ParsingResultWithError) => {
        this.playerOperator.stopForRouteChange();
        await this.removeSavedDraft();
        this.manualRoute.reset();
        this.data$.next(result);
    };

    public resetStory = async (): Promise<void> => {
        this.fileOperator.pendingTrack$.next(null);
        this.fileOperator.isLoading$.next(true);
        try {
            await this.removeSavedDraft();
            try {
                await this.onCleanupStory(this.data$.value, this.images$.value);
            } catch (error) {
                if (this.routeSource === 'manual') {
                    await this.saveManualDraft(this.manualRoute.draft$.value);
                }
                throw error;
            }
            this.manualRoute.reset();
            this.progressMs$.next(0);
            this.data$.next({});
            this.images$.next([]);
            this.imageMarkerOperator.clearImageMarkerSelection();
            this.routeTimes$.next(null);
        } finally {
            this.fileOperator.isLoading$.next(false);
        }
    };

    public fitBoundsHandler = (map: TMap, boundingBox?: GeoJSON.BBox) => {
        if (!boundingBox) {
            return;
        }

        const notificationId = 'route-fit-bounds';
        this.apparatus.signaliumBureau.removeNotice(notificationId);

        try {
            const sw: [number, number] = [boundingBox[0], boundingBox[1]];
            const ne: [number, number] = [boundingBox[2], boundingBox[3]];

            this.fitBounds(map, sw, ne);
        } catch (err) {
            this.apparatus.signaliumBureau.addNotice({
                type: 'glitch',
                id: notificationId,
                text: (err as Error).message ?? 'Could not fit bounds to route',
                error: err as Error,
            });
        }
    };

    public fileOperator = new FileOperator(this);
    public readonly imageMarkerOperator = new ImageMarkerOperator();
    private playerOperator = new PlayerOperator(this);

};
