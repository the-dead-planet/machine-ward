import { FC, useEffect, useMemo } from "react";
import * as maplibregl from "maplibre-gl";
import { CAMERA_ROLL_ENABLED } from "../animation-controls/tinkers";
import { OverlayComponentProps } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { getRouteSourceData } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { emptyCollection, useSubjectState } from "@tinker-chest";
import { updateRouteLayer } from "../tinkers";
import { useLoadedWebImages } from "../hooks";
import { RouteLineLayer } from "./RouteLineLayer";
import { RouteCurrentPointLayer } from "./RouteCurrentPointLayer";
import { WebRouteStoryProps } from "../model";
import { DebugRouteCameraLineLayer } from "./DebugRouteCameraLineLayer";

export const RouteLayer: FC<OverlayComponentProps<maplibregl.Map> & WebRouteStoryProps> = ({
    map,
    animatrix,
    data$,
    routeGeometryData$,
    state$,
    routeTimes$,
    images$,
    progressMs$,
    playerOperator,
}) => {
    const [{ geojson }] = useSubjectState(data$);
    const [routeGeometryData] = useSubjectState(routeGeometryData$);
    const [routeTimes] = useSubjectState(routeTimes$);
    const [images] = useSubjectState(images$);
    const [progressMs] = useSubjectState(progressMs$);
    const { chronoLens, individuator } = useWebMachineWard();
    const [settings] = useSubjectState(individuator.settings$);
    const [state] = useSubjectState(state$);
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);

    const loadedImages = useLoadedWebImages(images);

    const sources = useMemo((): { [key in 'line' | 'currentPoint']: GeoJSON.GeoJSON } => {
        if (!geojson || !routeTimes || !routeGeometryData) {
            return { currentPoint: emptyCollection, line: emptyCollection };
        }

        return getRouteSourceData(
            state,
            geojson,
            routeTimes.startTimeEpoch,
            progressMs, // Not a dependency of this memo, data is updated later in the animateRoute hook
            routeGeometryData,
        );
    }, [geojson, routeTimes, routeGeometryData, state.routeStyleActive.showRouteLine, state.routeStyleActive.showRoutePoints, state.routeStyleInactive.showRouteLine, state.routeStyleInactive.showRoutePoints]);

    useEffect(() => {
        if (!isPlaying || !geojson || !routeTimes) {
            return;
        }
        const scrollEnabled = map.scrollZoom.isEnabled();
        map.scrollZoom.disable();
        playerOperator.animateRoute(loadedImages,
            (currentPoint, lines) => {
                updateRouteLayer(map, lines, currentPoint, state);
            },
            (position, bearing) => {
                const { cameraPitch, cameraZoom, cameraRoll, easeDuration } = animatrix.controls$.value;
                map.easeTo({
                    easeId: 'follow-current-point',
                    animate: true,
                    center: position ? new maplibregl.LngLat(position[0], position[1]) : undefined,
                    essential: true,
                    duration: easeDuration,
                    zoom: cameraZoom,
                    pitch: cameraPitch,
                    bearing,
                    roll: CAMERA_ROLL_ENABLED ? cameraRoll : 0,
                });
            },
        );

        return () => {
            playerOperator.cleanupAnimateRoute();
            if (scrollEnabled) {
                map.scrollZoom.enable();
            }
        };
    }, [isPlaying, loadedImages, state.routeStyleActive, state.routeStyleInactive, state.currentPoint]);

    return (
        <>
            {settings.debugMode && routeGeometryData ? (
                <DebugRouteCameraLineLayer map={map} routeGeometryData={routeGeometryData} />
            ) : null}
            <RouteLineLayer map={map} source={sources.line} state={state} />
            <RouteCurrentPointLayer map={map} source={sources.currentPoint} state={state} />
        </>
    );
};
