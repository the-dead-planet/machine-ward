import { BehaviorSubject, Subscription } from "rxjs";
import { clamp, validateBoolean, validateNumber } from "@tinker-chest";
import { AnimationControlsType, AnimatrixTranslationKey, PlaybackPacing } from "./model";
import { Cartomancer, StorageKeeper, TranslationTable, Translatron } from "@apparatus";
import * as Translations from "./translations";
import { CLOCK_INPUT_RANGE } from "@ui";

/**
 * Animation central processing unit.
 */
export class Animatrix {
    public namespace = 'animatrix';
    public translations: TranslationTable<AnimatrixTranslationKey> = Translations;
    public translationKey = AnimatrixTranslationKey;

    public static defaultControls: AnimationControlsType = {
        playbackPacing: 'distance',
        followCurrentPointPosition: true,
        cameraZoom: 15,
        cameraBearing: 0,
        cameraPitch: 0,
        cameraRoll: 0,
        showRollDial: false,
        easeDuration: 200,
        displayImageDuration: 3000,
        routePlaybackDuration: 30000,
        followCurrentPointBearing: true,
        panToWholeRouteAtEnd: true,
    };

    public static displayImageDurationRange: [number, number] = [1000, 10000];
    public static zoomRange: [number, number] = [0, Cartomancer.maxZoom];
    public static readonly zoomStep = 0.5;
    public static cameraPitchRange: [number, number] = [0, Cartomancer.maxPitch];
    public static cameraBearingRange: [number, number] = [CLOCK_INPUT_RANGE[0], CLOCK_INPUT_RANGE[1]];
    public static cameraRollRange: [number, number] = [CLOCK_INPUT_RANGE[0], CLOCK_INPUT_RANGE[1]];
    public static routePlaybackDurationRange: [number, number] = [3000, Number.POSITIVE_INFINITY];
    public static easeDurationRange: [number, number] = [0, 1000];
    public static playbackPacingOptions: {
        value: PlaybackPacing;
        translationKey: AnimatrixTranslationKey;
        tooltipKey: AnimatrixTranslationKey;
    }[] = [
        {
            value: 'timeline',
            translationKey: AnimatrixTranslationKey.TimePacing,
            tooltipKey: AnimatrixTranslationKey.TimePacingTooltip,
        },
        {
            value: 'distance',
            translationKey: AnimatrixTranslationKey.DistancePacing,
            tooltipKey: AnimatrixTranslationKey.DistancePacingTooltip,
        },
    ];

    private controlsStorageId = 'animatrix:controls';
    private controlsStorageSubscription: Subscription | null = null;
    public controls$: BehaviorSubject<AnimationControlsType>;
    public readonly cameraPreview$ = new BehaviorSubject<Partial<Pick<AnimationControlsType, 'cameraPitch' | 'cameraBearing' | 'cameraZoom' | 'cameraRoll'>> | null>(null);
    private mastDragging = false;

    public get liveControls() {
        const preview = this.cameraPreview$.value;
        return preview ? { ...this.controls$.value, ...preview } : this.controls$.value;
    }

    public beginMastDrag = () => {
        this.mastDragging = true;
    };

    public updateMast = (setting: 'cameraBearing' | 'cameraPitch' | 'cameraZoom' | 'cameraRoll', value: number) => {
        if (this.liveControls[setting] === value) {
            return;
        }
        if (this.mastDragging) {
            this.cameraPreview$.next({ ...this.cameraPreview$.value, [setting]: value });
        } else {
            this.controls$.next({ ...this.controls$.value, [setting]: value });
        }
    };

    public endMastDrag = () => {
        if (this.mastDragging) {
            this.mastDragging = false;
            if (this.cameraPreview$.value) {
                this.controls$.next(this.liveControls);
                this.cameraPreview$.next(null);
            }
        }
    };

    public previewMapCamera = (change: { pitch?: number; bearing?: number }) => {
        if (this.mastDragging || this.controls$.value.followCurrentPointPosition) {
            return;
        }
        const preview = { ...this.cameraPreview$.value };
        if (change.pitch !== undefined) {
            preview.cameraPitch = clamp(change.pitch, Animatrix.cameraPitchRange);
        }
        if (change.bearing !== undefined) {
            preview.cameraBearing = (change.bearing % 360 + 360) % 360;
        }
        this.cameraPreview$.next(preview);
    };

    public commitMapCamera = () => {
        const preview = this.cameraPreview$.value;
        if (preview && !this.mastDragging) {
            this.cameraPreview$.next(null);
            if (!this.controls$.value.followCurrentPointPosition) {
                this.controls$.next({ ...this.controls$.value, ...preview });
            }
        }
    };
    public searchQuery$ = new BehaviorSubject<string>('');

    public constructor() {
        this.controls$ = new BehaviorSubject(Animatrix.defaultControls);
    }

    public initialize = (
        storageKeeper: StorageKeeper,
        translatron: Translatron,
    ) => {
        translatron.register(this.namespace, this.translations);
        storageKeeper.synchronizeSubjectWithStorage(this.controls$, this.controlsStorageId, this.cleanUpAnimationControls)
            .then((s) => {
                this.controlsStorageSubscription = s;
            });
    };

    public cleanUp = () => {
        this.controlsStorageSubscription?.unsubscribe();
    };

    /**
     * Which image should be in display now.
     */
    public displayImageId$ = new BehaviorSubject<number | null>(null);

    public cleanUpAnimationControls = (state: unknown): Partial<AnimationControlsType> => {
        const { cameraBearing, cameraPitch, cameraAngle, cameraTilt, playbackPacing, displayImageDuration, routePlaybackDuration, ...controls } =
            (state ?? {}) as Partial<AnimationControlsType> & { cameraAngle?: unknown; cameraTilt?: unknown };
        const restoreNumber = (value: unknown, [min, max]: [number, number], fallback: number) =>
            typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
        return {
            cameraBearing: restoreNumber(cameraBearing ?? cameraAngle, Animatrix.cameraBearingRange, Animatrix.defaultControls.cameraBearing),
            cameraPitch: restoreNumber(cameraPitch ?? cameraTilt, Animatrix.cameraPitchRange, Animatrix.defaultControls.cameraPitch),
            playbackPacing: playbackPacing === 'timeline' ? 'timeline' : 'distance',
            ...controls,
            followCurrentPointPosition: typeof controls.followCurrentPointPosition === 'boolean'
                ? controls.followCurrentPointPosition : Animatrix.defaultControls.followCurrentPointPosition,
            followCurrentPointBearing: typeof controls.followCurrentPointBearing === 'boolean'
                ? controls.followCurrentPointBearing : Animatrix.defaultControls.followCurrentPointBearing,
            cameraZoom: Math.round(restoreNumber(controls.cameraZoom, Animatrix.zoomRange, Animatrix.defaultControls.cameraZoom) / Animatrix.zoomStep) * Animatrix.zoomStep,
            cameraRoll: restoreNumber(controls.cameraRoll, Animatrix.cameraRollRange, Animatrix.defaultControls.cameraRoll),
            showRollDial: typeof controls.showRollDial === 'boolean' ? controls.showRollDial : Animatrix.defaultControls.showRollDial,
            displayImageDuration: restoreNumber(displayImageDuration, Animatrix.displayImageDurationRange, Animatrix.defaultControls.displayImageDuration),
            routePlaybackDuration: restoreNumber(routePlaybackDuration, Animatrix.routePlaybackDurationRange, Animatrix.defaultControls.routePlaybackDuration),
        };
    };

    public static validateAnimationControls = (animationControls: Partial<AnimationControlsType>) => {
        if (animationControls.playbackPacing !== undefined && animationControls.playbackPacing !== 'timeline' && animationControls.playbackPacing !== 'distance') {
            throw new Error('Playback pacing should be timeline or distance');
        }
        validateBoolean(animationControls.followCurrentPointPosition, 'Follow current point position');
        validateBoolean(animationControls.followCurrentPointBearing, "Follow current point bearing");
        validateBoolean(animationControls.showRollDial, 'Show roll dial');
        validateBoolean(animationControls.panToWholeRouteAtEnd, 'Pan to whole route at end');
        validateNumber(animationControls.cameraBearing, 'Bearing', Animatrix.cameraBearingRange);
        validateNumber(animationControls.cameraRoll, 'Camera roll', Animatrix.cameraRollRange);
        validateNumber(animationControls.cameraPitch, 'Pitch', Animatrix.cameraPitchRange);
        validateNumber(animationControls.cameraZoom, 'Zoom', Animatrix.zoomRange);
        validateNumber(animationControls.displayImageDuration, 'Image pause duration', Animatrix.displayImageDurationRange);
        validateNumber(animationControls.routePlaybackDuration, 'Route animation duration', Animatrix.routePlaybackDurationRange);
        validateNumber(animationControls.easeDuration, 'Ease duration', Animatrix.easeDurationRange);
    }
}
