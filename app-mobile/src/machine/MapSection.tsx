import { FC, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { BehaviorSubject, Subject } from "rxjs";
import { CameraRef, MapRef } from "@maplibre/maplibre-react-native";
import { useMapSection, useSelectedStyleTheme } from "@apparatus";
import { useMobileMachineWard } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { MobileMap } from "@mobile-apparatus";
import { MapToolsGridAreas } from "./map-tools-grid/MapToolsGridAreas";
import { Popups } from "./Popups";
import {
    MapCanvas,
    dragPan$,
    cameraMoving$,
    onPressHandlers$,
    onLongPressHandlers$,
    onPanResponderStartHandlers$,
    onPanResponderShouldStartHandlers$,
    onPanResponderMoveHandlers$,
    onPanResponderEndHandlers$
} from "./map-canvas/MapCanvas";
import { ErrorBoundary, ThemeContext, VisibilityContext } from "@ui";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
    },
    mapView: {
        flex: 1,
    },
});

const map: MobileMap = {
    panResponderOffset: [0, 0],
    map$: new BehaviorSubject<MapRef | null>(null),
    camera$: new BehaviorSubject<CameraRef | null>(null),
    mapSize$: new BehaviorSubject<{ width: number; height: number; }>({ width: 100, height: 100 }),
    dragPan$,
    cameraMoving$,
    cameraNavigation$: new Subject(),
    navigationBlocked$: new BehaviorSubject(false),
    onPressHandlers$,
    onLongPressHandlers$,
    onPanResponderStartHandlers$,
    onPanResponderShouldStartHandlers$,
    onPanResponderMoveHandlers$,
    onPanResponderEndHandlers$,
};

export const MapSection: FC = () => {
    const { cartomancer, canvasInterfaceVisibility$ } = useMobileMachineWard();
    const selectedStyleTheme = useSelectedStyleTheme(cartomancer);
    const [overlays] = useSubjectState(cartomancer.overlays$);
    const [canvasInterfaceVisibility] = useSubjectState(canvasInterfaceVisibility$);
    const hideInterface = canvasInterfaceVisibility === 'hidden';
    const { handleError } = useMapSection();

    useEffect(() => {
        cartomancer.map = map;

        return () => {
            cartomancer.map = null;
        };
    }, []);

    return (
        <View style={styles.container}>
            <ErrorBoundary onError={handleError}>
                <ThemeContext.Provider value={selectedStyleTheme}>
                    <MapCanvas map={map}>
                        {[...overlays.entries()].map(([id, OverlayComponent]) => (
                            <ErrorBoundary key={id} onError={handleError}>
                                <OverlayComponent key={id} map={map} />
                            </ErrorBoundary>
                        ))}
                    </MapCanvas>
                    <ErrorBoundary onError={handleError}>
                        <VisibilityContext.Provider value={canvasInterfaceVisibility}>
                            <Popups map={map} />
                        </VisibilityContext.Provider>
                    </ErrorBoundary>
                </ThemeContext.Provider>
            </ErrorBoundary>
            {/* Keep playback and panel state alive while the interface is hidden. */}
            <VisibilityContext.Provider value={canvasInterfaceVisibility}>
                <View style={styles.mapView} pointerEvents="box-none">
                    <MapToolsGridAreas map={map} selectedStyleTheme={selectedStyleTheme} hideInterface={hideInterface} />
                </View>
            </VisibilityContext.Provider>
        </View>
    );
};
