import { BehaviorSubject, Subscription } from "rxjs";
import { validateBoolean, validateNumber } from "@tinker-chest";
import { AnimationControlsType, AnimatrixTranslationKey, PlaybackPacing } from "./model";
import { StorageKeeper, TranslationTable, Translatron } from "@apparatus";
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
        followCurrentPoint: true,
        cameraZoom: 15,
        cameraAngle: 0,
        cameraTilt: 45,
        cameraRoll: 0,
        easeDuration: 200,
        displayImageDuration: 3000,
        routePlaybackDuration: 30000,
        autoRotate: true,
        panToWholeRouteAtEnd: true,
    };

    public static displayImageDurationRange: [number, number] = [1000, 10000];
    public static zoomRange: [number, number] = [0, 20];
    public static cameraTiltRange: [number, number] = [0, 85];
    public static cameraAngleRange: [number, number] = [CLOCK_INPUT_RANGE[0], CLOCK_INPUT_RANGE[1]];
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
        const { cameraAngle, playbackPacing, displayImageDuration, routePlaybackDuration, ...controls } =
            (state ?? {}) as Partial<AnimationControlsType>;
        const restoreDuration = (value: unknown, [min, max]: [number, number], fallback: number) =>
            typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
        return {
            cameraAngle: typeof cameraAngle === 'number' ? cameraAngle : Animatrix.defaultControls.cameraAngle,
            playbackPacing: playbackPacing === 'timeline' ? 'timeline' : 'distance',
            ...controls,
            displayImageDuration: restoreDuration(displayImageDuration, Animatrix.displayImageDurationRange, Animatrix.defaultControls.displayImageDuration),
            routePlaybackDuration: restoreDuration(routePlaybackDuration, Animatrix.routePlaybackDurationRange, Animatrix.defaultControls.routePlaybackDuration),
        };
    };

    public static validateAnimationControls = (animationControls: Partial<AnimationControlsType>) => {
        if (animationControls.playbackPacing !== undefined && animationControls.playbackPacing !== 'timeline' && animationControls.playbackPacing !== 'distance') {
            throw new Error('Playback pacing should be timeline or distance');
        }
        validateBoolean(animationControls.followCurrentPoint, 'Follow current point');
        validateBoolean(animationControls.autoRotate, "Auto rotate");
        validateBoolean(animationControls.panToWholeRouteAtEnd, 'Pan to whole route at end');
        validateNumber(animationControls.cameraAngle, 'Camera angle', Animatrix.cameraAngleRange);
        validateNumber(animationControls.cameraRoll, 'Camera roll', Animatrix.cameraRollRange);
        validateNumber(animationControls.cameraTilt, 'Pitch', Animatrix.cameraTiltRange);
        validateNumber(animationControls.cameraZoom, 'Zoom', Animatrix.zoomRange);
        validateNumber(animationControls.displayImageDuration, 'Image pause duration', Animatrix.displayImageDurationRange);
        validateNumber(animationControls.routePlaybackDuration, 'Route animation duration', Animatrix.routePlaybackDurationRange);
        validateNumber(animationControls.easeDuration, 'Ease duration', Animatrix.easeDurationRange);
    }
}
