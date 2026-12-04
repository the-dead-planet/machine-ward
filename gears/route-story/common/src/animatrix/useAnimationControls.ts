import { useEffect, useState } from "react";
import { distinctUntilChanged, map, Observable, shareReplay } from "rxjs";
import { ChronoLens, MarkerImage, SurveillanceState, useMultipleTranslations, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { millisecondsToDurationParts } from "@ui";
import { Animatrix } from "./animatrix";
import { AnimatrixTranslationKey } from "./model";

export const formatRecordingTime = (milliseconds: number, { alwaysShowMinutes = false } = {}): string => {
    const { minutes, seconds } = millisecondsToDurationParts(milliseconds);
    return alwaysShowMinutes || minutes > 0 ? `${minutes}min ${seconds}s` : `${seconds}s`;
};

export const playerPacingLayout = {
    width: 48,
    gap: 18,
};

export const recordingTimeColumns = (formattedTime: string): number =>
    formattedTime.indexOf(' ') + 4;

export const getDisplayedImageCount$ = <T>(images$: Observable<MarkerImage<T>[]>) => images$.pipe(
    map((images) => images.reduce((count, image) => count + Number(image.distanceFraction !== undefined), 0)),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
);

export const useCameraControls = (animatrix: Animatrix) => {
    const [animationControls, setAnimationControls] = useSubjectState(animatrix.controls$);
    const [followCurrentPointLabel, autoRotateLabel, pitchLabel, cameraAngleLabel, cameraRollLabel, zoomLabel] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.FollowCurrentPoint },
        { n: animatrix.namespace, t: animatrix.translationKey.AutoRotate },
        { n: animatrix.namespace, t: animatrix.translationKey.Pitch },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraAngle },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraRoll },
        { n: animatrix.namespace, t: animatrix.translationKey.Zoom },
    ]);
    return { animationControls, setAnimationControls, followCurrentPointLabel, autoRotateLabel, pitchLabel, cameraAngleLabel, cameraRollLabel, zoomLabel };
};

export const useRecordingTiming = (
    animatrix: Animatrix,
    displayedImageCount$: Observable<number>,
) => {
    const [animationControls] = useSubjectState(animatrix.controls$);
    const [displayedImageCount, setDisplayedImageCount] = useState<number>();
    useEffect(() => {
        const subscription = displayedImageCount$.subscribe(setDisplayedImageCount);
        return () => subscription.unsubscribe();
    }, [displayedImageCount$]);
    const totalRecordingDuration = displayedImageCount !== undefined
        ? animationControls.routePlaybackDuration + displayedImageCount * animationControls.displayImageDuration
        : undefined;
    return { animationControls, displayedImageCount, totalRecordingDuration };
};

const recordingDurationSettings = {
    routePlaybackDuration: {
        range: Animatrix.routePlaybackDurationRange,
        increase: AnimatrixTranslationKey.IncreaseRoutePlaybackDuration,
        decrease: AnimatrixTranslationKey.DecreaseRoutePlaybackDuration,
    },
    displayImageDuration: {
        range: Animatrix.displayImageDurationRange,
        increase: AnimatrixTranslationKey.IncreaseImagePauseDuration,
        decrease: AnimatrixTranslationKey.DecreaseImagePauseDuration,
    },
};

export const useRecordingDurationSteps = (animatrix: Animatrix) => {
    const translate = useTranslate();
    return (field: keyof typeof recordingDurationSettings, value: number) => {
        const { range: [min, max], increase, decrease } = recordingDurationSettings[field];
        const step = 1000;
        const directions: readonly (1 | -1)[] = [1, -1];
        const options = {
            value,
            step,
            min,
            max,
            onChange: (nextValue: number) => {
                const controls = animatrix.controls$.value;
                animatrix.controls$.next({ ...controls, [field]: nextValue });
            },
        };
        const buttons = directions.map((direction) => ({
            direction,
            label: translate({
                n: animatrix.namespace,
                t: direction > 0 ? increase : decrease,
            }),
            disabled: value + direction * step < min || value + direction * step > max,
        }));
        return { options, buttons };
    };
};

export const usePlaybackPacingOptions = (animatrix: Animatrix) => {
    const translate = useTranslate();
    return Animatrix.playbackPacingOptions.map(({ value, translationKey }) => ({
        value,
        label: translate({ n: animatrix.namespace, t: translationKey }),
    }));
};

export const usePlaybackPacing = (animatrix: Animatrix, chronoLens: ChronoLens) => {
    const [{ playbackPacing }, setControls] = useSubjectState(animatrix.controls$);
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);
    const [surveillanceState] = useSubjectState(chronoLens.surveillanceState$);
    return {
        playbackPacing,
        disabled: isPlaying || surveillanceState !== SurveillanceState.Stopped,
        setPlaybackPacing: (nextPacing: typeof playbackPacing) => {
            if (!chronoLens.isPlaying$.value && chronoLens.surveillanceState$.value === SurveillanceState.Stopped) {
                setControls((controls) => ({ ...controls, playbackPacing: nextPacing }));
            }
        },
    };
};
