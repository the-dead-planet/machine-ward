import { BehaviorSubject, Observable } from "rxjs";
import { useMachineWard } from "@apparatus";
import { formatDistance, formatTimeMsAsStandard, ParsingResultWithError, useObservableState, useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";
import { Animatrix } from "../../../animatrix";
import { draggingImage$, draggingPlacement$ } from "../../../layer-specification/images/images-layers";
import { RouteTimes } from "../../../model";
import { getDistanceFractionPercent, getRouteTimelinePositionForDistanceFraction, RouteGeometryData } from "../../../tinkers/source-layers";
import { getRecordingReadout, RecordingReadoutImage } from "../recording-readout";

export interface SliderMarkerReadoutProps {
    data$: BehaviorSubject<ParsingResultWithError>;
    routeGeometryData$: BehaviorSubject<RouteGeometryData | null>;
    routeTimes$: BehaviorSubject<RouteTimes | null>;
    images$: Observable<readonly RecordingReadoutImage[]>;
    animatrix: Animatrix;
    distanceFraction?: number;
}

export const useSliderMarkerReadout = ({ data$, routeGeometryData$, routeTimes$, images$, animatrix, distanceFraction }: SliderMarkerReadoutProps) => {
    const [placement] = useSubjectState(draggingPlacement$);
    const [draggingImage] = useSubjectState(draggingImage$);
    const images = useObservableState(images$, []);
    const [{ geojson }] = useSubjectState(data$);
    const [geometry] = useSubjectState(routeGeometryData$);
    const [times] = useSubjectState(routeTimes$);
    const [controls] = useSubjectState(animatrix.controls$);
    const { individuator } = useMachineWard();
    const [settings] = useSubjectState(individuator.settings$);
    const theme = useTheme();
    const [media] = useSubjectState(theme.media$);

    const fraction = distanceFraction ?? placement?.distanceFraction;
    if (fraction === undefined || !geojson?.features.length || !geometry) {
        return null;
    }

    const hasTime = times !== null && Number.isFinite(times.startTimeEpoch) && Number.isFinite(times.duration);
    const position = hasTime
        ? getDistanceFractionPercent(fraction, geojson, geometry, times.startTimeEpoch, times.duration, controls.playbackPacing)
        : fraction * 100;
    const elapsedMs = hasTime
        ? getRouteTimelinePositionForDistanceFraction(geojson, geometry, times.startTimeEpoch, fraction)
        : NaN;
    const timeEpoch = hasTime ? times.startTimeEpoch + elapsedMs : NaN;
    const { recordingPosition } = getRecordingReadout(controls, images, position, fraction, false, distanceFraction === undefined ? draggingImage?.id : undefined);

    return {
        position,
        recordingPosition,
        percentage: `${position.toFixed(0)}%`,
        readout: {
            distance: formatDistance(fraction * geometry.totalDistanceMeters, settings.distanceUnit, settings.locale),
            elapsed: Number.isFinite(elapsedMs) ? formatTimeMsAsStandard(elapsedMs) : null,
            timestamp: Number.isFinite(timeEpoch) ? individuator.formatTimestamp(timeEpoch, settings, { short: media.isLessThanMd }) : null,
        },
    };
};
