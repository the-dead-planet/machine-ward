import { clampZeroOne } from "@tinker-chest";
import { millisecondsToDurationParts } from "@ui";
import type { AnimationControlsType } from "../../animatrix";

export interface RecordingReadoutImage {
    id: number;
    distanceFraction?: number;
}

const formatRecordingDuration = (milliseconds: number): string => {
    const { minutes, seconds } = millisecondsToDurationParts(milliseconds);
    return [Math.floor(minutes / 60), minutes % 60, seconds]
        .map((part) => String(part).padStart(2, '0')).join(':');
};

export const getRecordingReadout = (
    { displayImageDuration, routePlaybackDuration }: AnimationControlsType,
    images: readonly RecordingReadoutImage[],
    progress: number,
    distanceFraction: number,
    atEnd = false,
    draggedImageId?: number,
) => {
    let displayedImages = 0;
    let passedImages = 0;
    for (const image of images) {
        if (image.distanceFraction !== undefined) {
            displayedImages++;
        }
        if (image.id !== draggedImageId && image.distanceFraction !== undefined && image.distanceFraction < distanceFraction) {
            passedImages++;
        }
    }

    const playbackFraction = Number.isFinite(progress) ? clampZeroOne(progress / 100) : 0;
    const total = routePlaybackDuration + displayedImages * displayImageDuration;
    const position = atEnd ? total : playbackFraction * routePlaybackDuration + passedImages * displayImageDuration;
    return {
        recordingPosition: formatRecordingDuration(position),
        estimate: formatRecordingDuration(total),
    };
};
