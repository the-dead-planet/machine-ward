import { useMemo } from "react";
import { map, Observable } from "rxjs";
import { clampZeroOne, useObservableState } from "@tinker-chest";
import { millisecondsToDurationParts } from "@ui";
import type { AnimationControlsType } from "../../animatrix";

export interface RecordingImage {
    id: number;
    distanceFraction?: number;
}

interface RecordingImagePositions {
    sortedFractions: number[];
    fractionsById: Map<number, number>;
}

export const indexRecordingImages = (images: readonly RecordingImage[]): RecordingImagePositions => {
    const fractionsById = new Map<number, number>();
    const sortedFractions: number[] = [];
    for (const { id, distanceFraction } of images) {
        if (distanceFraction !== undefined) {
            fractionsById.set(id, distanceFraction);
            sortedFractions.push(distanceFraction);
        }
    }
    sortedFractions.sort((first, second) => first - second);
    return { sortedFractions, fractionsById };
};

const emptyImagePositions = indexRecordingImages([]);

export const useRecordingImagePositions = (images$: Observable<readonly RecordingImage[]>): RecordingImagePositions => {
    const positions$ = useMemo(() => images$.pipe(map(indexRecordingImages)), [images$]);
    return useObservableState(positions$, emptyImagePositions);
};

const formatRecordingDuration = (milliseconds: number): string => {
    const { minutes, seconds } = millisecondsToDurationParts(milliseconds);
    return [Math.floor(minutes / 60), minutes % 60, seconds]
        .map((part) => String(part).padStart(2, '0')).join(':');
};

export const estimateRecordingTiming = (
    { displayImageDuration, routePlaybackDuration }: AnimationControlsType,
    { sortedFractions, fractionsById }: RecordingImagePositions,
    progressPercent: number,
    distanceFraction: number,
    { atEnd = false, draggedImageId }: { atEnd?: boolean; draggedImageId?: number } = {},
) => {
    let first = 0;
    let last = sortedFractions.length;
    while (first < last) {
        const middle = Math.floor((first + last) / 2);
        if (sortedFractions[middle] < distanceFraction) {
            first = middle + 1;
        } else {
            last = middle;
        }
    }

    const originalFraction = draggedImageId === undefined ? undefined : fractionsById.get(draggedImageId);
    const passedImages = first - Number(originalFraction !== undefined && originalFraction < distanceFraction);
    const playbackFraction = Number.isFinite(progressPercent) ? clampZeroOne(progressPercent / 100) : 0;
    const total = routePlaybackDuration + sortedFractions.length * displayImageDuration;
    const position = atEnd ? total : playbackFraction * routePlaybackDuration + passedImages * displayImageDuration;
    return {
        recordingPosition: formatRecordingDuration(position),
        estimate: formatRecordingDuration(total),
    };
};
