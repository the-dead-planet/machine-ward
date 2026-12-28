import { ComponentRef, FC, ReactNode, useCallback, useEffect } from "react";
import { BehaviorSubject } from "rxjs";
import { GestureResponderEvent, StyleSheet, View } from "react-native";
import { Camera, Map as MaplibreMap, LogManager, StyleSpecification } from "@maplibre/maplibre-react-native";
import { Cartomancer } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useMapTools } from "./useMapTools";
import { useMapPanResponder } from "./useMapPanResponder";
import { MapCanvasContainer } from "./MapCanvasContainer";
import { useMapLoading } from './useMapLoading';

const styles = StyleSheet.create({
    recordingView: {
        flex: 1,
    },
    mapView: {
        flex: 1,
    },
    onTopBorder: {
        borderWidth: 2,
        zIndex: 2,
    },
});

export const dragPan$ = new BehaviorSubject(true);
export const cameraMoving$ = new BehaviorSubject(false);
export const onPressHandlers$ = new BehaviorSubject(new Map());
export const onLongPressHandlers$ = new BehaviorSubject(new Map());
export const onPanResponderStartHandlers$ = new BehaviorSubject(new Map());
export const onPanResponderShouldStartHandlers$ =
    new BehaviorSubject<Map<string, (event: GestureResponderEvent) => boolean>>(new Map());
export const onPanResponderMoveHandlers$ = new BehaviorSubject(new Map());
export const onPanResponderEndHandlers$ = new BehaviorSubject(new Map());

interface Props {
    map: MobileMap;
    /**
     * Will be unmounted for the duration of style updates.
     */
    children?: ReactNode;
}

export const MapCanvas: FC<Props> = ({
    map,
    children,
}) => {
    const { cartomancer, signaliumBureau } = useMobileMachineWard();
    const [dragPan] = useSubjectState(map.dragPan$);
    const [blocked] = useSubjectState(map.navigationBlocked$);
    const [onPressHandlers] = useSubjectState(map.onPressHandlers$);
    const [onLongPressHandlers] = useSubjectState(map.onLongPressHandlers$);
    const panResponder = useMapPanResponder(map);
    const setMapRef = useCallback((ref: ComponentRef<typeof MaplibreMap> | null) => {
        map.map$.next(ref);
    }, [map]);
    const setCameraRef = useCallback((ref: ComponentRef<typeof Camera> | null) => {
        map.camera$.next(ref);
    }, [map]);

    useEffect(() => {
        return () => cartomancer.bounds$.next(null);
    }, [cartomancer]);

    useEffect(() => {
        const notificationId = 'maplibre-map';

        LogManager.onLog((event) => {
            if (event.level === 'error') {
                signaliumBureau.addNotice({
                    id: notificationId,
                    type: 'glitch',
                    text: `${event.message} (${event.tag})`,
                    error: new Error(event.message, { cause: event.tag }),
                });
            }

            return true;
        });

        return () => {
            signaliumBureau.removeNotice(notificationId);
        };
    }, []);

    const {
        isReady,
        onMapFailed,
        onMapRendered,
        onStyleLoaded,
        selectedStyle,
    } = useMapLoading();

    useMapTools(map, isReady);

    return (
        <>
            <MapCanvasContainer map={map}>
                <View
                    style={styles.mapView}
                    {...panResponder.panHandlers}
                    onTouchMove={blocked ? cartomancer.navigationBlocker : undefined}
                >
                    <MaplibreMap
                        ref={setMapRef}
                        style={styles.mapView}
                        androidView="texture"
                        dragPan={dragPan && !blocked}
                        touchZoom={!blocked}
                        doubleTapZoom={!blocked}
                        doubleTapHoldZoom={!blocked}
                        touchRotate={!blocked}
                        touchPitch={!blocked}
                        mapStyle={Cartomancer.styles[selectedStyle.id]?.style as StyleSpecification}
                        onDidFinishRenderingMapFully={onMapRendered}
                        onDidFinishLoadingStyle={onStyleLoaded}
                        logo={false}
                        attribution={false}
                        compass={false}
                        scaleBar={false}
                        onDidFailLoadingMap={onMapFailed}
                        onRegionWillChange={() => {
                            cartomancer.bounds$.next(null);
                            map.cameraMoving$.next(true);
                        }}
                        onRegionDidChange={(event) => {
                            cartomancer.bounds$.next(event.nativeEvent.bounds);
                            const bearing = event.nativeEvent.bearing;
                            const pitch = event.nativeEvent.pitch;
                            if (event.nativeEvent.userInteraction) {
                                map.cameraRequest = undefined;
                                map.cameraNavigation$.next({ bearing, pitch });
                            }
                            cartomancer.zoom$.next(parseFloat(event.nativeEvent.zoom.toFixed(1)));
                            cartomancer.bearing$.next(bearing);
                            cartomancer.updateCompass(bearing, pitch);
                            cartomancer.updateZoom(event.nativeEvent.zoom);
                            map.cameraMoving$.next(false);
                        }}
                        onPress={(event) => {
                            for (const [_handlerId, handler] of onPressHandlers) {
                                handler(event.nativeEvent);
                            }
                        }}
                        onLongPress={(event) => {
                            for (const [_handlerId, handler] of onLongPressHandlers) {
                                handler(event.nativeEvent);
                            }
                        }}
                    >
                        <Camera ref={setCameraRef} maxZoom={Cartomancer.maxZoom} />
                        {isReady ? children : null}
                    </MaplibreMap>
                </View>
            </MapCanvasContainer>
        </>
    );
};
