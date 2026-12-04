import { useEffect, useState } from "react";
import { distinctUntilChanged, map, Observable, shareReplay } from "rxjs";
import { MarkerImage, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { millisecondsToDurationParts } from "@ui";
import { Animatrix } from "./animatrix";
import { AnimatrixTranslationKey } from "./model";

const formatRecordingTime = (milliseconds: number, alwaysShowMinutes = false): string => {
    const { minutes, seconds } = millisecondsToDurationParts(milliseconds);
    return alwaysShowMinutes || minutes > 0 ? `${minutes}min ${seconds}s` : `${seconds}s`;
};

export const recordingTimeColumns = (formattedTime: string): number =>
    formattedTime.indexOf(' ') + 4;

export interface RecordingTimingTerm {
    value: string;
    operator?: '+' | '=';
    icon?: boolean;
}

export const getDisplayedImageCount$ = <T>(images$: Observable<MarkerImage<T>[]>) => images$.pipe(
    map((images) => images.reduce((count, image) => count + Number(image.distanceFraction !== undefined), 0)),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
);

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
    const terms: Record<'route' | 'photos' | 'pause' | 'total', RecordingTimingTerm> = {
        route: { value: formatRecordingTime(animationControls.routePlaybackDuration), operator: '+' },
        photos: { value: `${displayedImageCount ?? '–'} ×`, icon: true },
        pause: { value: formatRecordingTime(animationControls.displayImageDuration), operator: '=' },
        total: { value: totalRecordingDuration === undefined ? '–' : formatRecordingTime(totalRecordingDuration, true) },
    };
    return { animationControls, displayedImageCount, totalRecordingDuration, terms };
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
