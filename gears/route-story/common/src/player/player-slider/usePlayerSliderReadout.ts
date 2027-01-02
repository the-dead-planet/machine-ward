import { BehaviorSubject, Observable } from "rxjs";
import { useMachineWard, useMultipleTranslations } from "@apparatus";
import { formatDistance, formatTimeMsAsStandard, ParsingResultWithError, useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";
import { Animatrix } from "../../animatrix";
import type { RouteTimes } from "../../model";
import { getProgressPercentage, getRouteDistanceFraction } from "../../tinkers/player";
import type { RouteGeometryData } from "../../tinkers/source-layers";
import { estimateRecordingTiming, RecordingImage, useRecordingImagePositions } from "./recording-timing";

export interface PlayerSliderReadoutProps {
    animatrix: Animatrix;
    data$: BehaviorSubject<ParsingResultWithError>;
    images$: Observable<readonly RecordingImage[]>;
    progressMs$: BehaviorSubject<number>;
    routeGeometryData$: BehaviorSubject<RouteGeometryData | null>;
    routeTimes$: BehaviorSubject<RouteTimes | null>;
}

export const usePlayerSliderReadout = ({ animatrix, data$, images$, progressMs$, routeGeometryData$, routeTimes$ }: PlayerSliderReadoutProps) => {
    const [media] = useSubjectState(useTheme().media$);
    const [routeTimes] = useSubjectState(routeTimes$);
    const [progressMs] = useSubjectState(progressMs$);
    const [{ geojson }] = useSubjectState(data$);
    const [geometry] = useSubjectState(routeGeometryData$);
    const imagePositions = useRecordingImagePositions(images$);
    const [animationControls] = useSubjectState(animatrix.controls$);
    const { individuator } = useMachineWard();
    const [settings] = useSubjectState(individuator.settings$);
    const [estimateLabel, estimateHint] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.EstimatedRecordingDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.RecordingDurationEstimateHint },
    ]);

    const distanceFraction = getRouteDistanceFraction(progressMs, geojson, routeTimes, geometry);
    const progress = animationControls.playbackPacing === 'distance'
        ? distanceFraction * 100
        : getProgressPercentage(progressMs, routeTimes);
    const timeEpoch = routeTimes ? routeTimes.startTimeEpoch + progressMs : NaN;
    const atEnd = !!routeTimes && routeTimes.duration > 0 && progressMs >= routeTimes.duration;

    return {
        percentage: `${progress.toFixed(0)}%`,
        readout: {
            distance: formatDistance(distanceFraction * (geometry?.totalDistanceMeters ?? 0), settings.distanceUnit, settings.locale),
            elapsed: routeTimes?.generated ? null : formatTimeMsAsStandard(progressMs),
            timestamp: !routeTimes?.generated && Number.isFinite(timeEpoch) ? individuator.formatTimestamp(timeEpoch, settings, { short: media.isLessThanMd }) : null,
        },
        ...estimateRecordingTiming(animationControls, imagePositions, progress, distanceFraction, { atEnd }),
        estimateLabel,
        estimateHint,
    };
};
