import { act, render } from "@testing-library/react-native";
import { ComponentProps } from "react";
import { BehaviorSubject, Subject } from "rxjs";
import { ToolsStation } from "@thedeadplanet/machine-ward-apparatus-common/src/machine-ward/tools-station/tools-station";
import { Map as MaplibreMap } from "@maplibre/maplibre-react-native";
import { MobileMap } from "@mobile-apparatus";
import { MapCanvas } from "../src/machine/map-canvas/MapCanvas";

const mockCartomancer = {
    bounds$: new BehaviorSubject<GeoJSON.BBox | null>(null),
    zoom$: new BehaviorSubject(0),
    bearing$: new BehaviorSubject(0),
    isInitialised$: new BehaviorSubject(false),
    isStyleLoaded$: new BehaviorSubject(false),
    selectedStyle$: new BehaviorSubject({ id: "background" }),
    mountNavigationTools: jest.fn(),
    updateCompass: jest.fn(),
    updateZoom: jest.fn(),
};
let mockMapProps: ComponentProps<typeof MaplibreMap>;
const mockToolsStation = new ToolsStation();

jest.mock("@mobile-apparatus", () => ({
    useMobileMachineWard: () => ({
        namespace: "machine-ward",
        translationKey: { LoadingMap: "loading-map", MapLoadingFailed: "map-loading-failed" },
        cartomancer: mockCartomancer,
        toolsStation: mockToolsStation,
        signaliumBureau: { addNotice: jest.fn(), removeNotice: jest.fn() },
    }),
}));
jest.mock("@apparatus", () => ({
    ...jest.requireActual("@apparatus"),
    Cartomancer: { styles: { background: { style: {} } } },
    useMapStyle: () => ({ style: {}, cacheLoadedStyle: jest.fn() }),
    useMapLoadStatusTool: jest.fn(),
    useTranslate: () => () => '',
}));
jest.mock("@ui", () => ({
    Icons: { NounProject: { Loading: "loading", Hazard: "hazard" } },
}));
jest.mock("@maplibre/maplibre-react-native", () => {
    const { View } = jest.requireActual<typeof import("react-native")>("react-native");
    return {
        Map: (props: ComponentProps<typeof MaplibreMap>) => {
            mockMapProps = props;
            return <View />;
        },
        Camera: () => null,
        LogManager: { onLog: jest.fn() },
    };
});
jest.mock("../src/machine/map-canvas/useMapTools", () => ({ useMapTools: () => {} }));
jest.mock("../src/machine/map-canvas/useMapPanResponder", () => ({ useMapPanResponder: () => ({ panHandlers: {} }) }));
jest.mock("../src/machine/map-canvas/MapCanvasContainer", () => ({ MapCanvasContainer: ({ children }: { children: React.ReactNode }) => children }));

test("clears native bounds during movement, publishes them at region end, and clears them on unmount", async () => {
    const map = {
        map$: new BehaviorSubject(null),
        dragPan$: new BehaviorSubject(true),
        cameraMoving$: new BehaviorSubject(false),
        cameraNavigation$: new Subject(),
        navigationBlocked$: new BehaviorSubject(false),
        onPressHandlers$: new BehaviorSubject(new Map()),
        onLongPressHandlers$: new BehaviorSubject(new Map()),
    } as unknown as MobileMap;
    const screen = await render(<MapCanvas map={map} />);
    const navigate = jest.fn();
    map.cameraNavigation$.subscribe(navigate);
    const event = {
        nativeEvent: {
            center: [2, 3],
            bounds: [1, 2, 3, 4],
            zoom: 12.3,
            bearing: 45,
            pitch: 0,
            animated: false,
            userInteraction: true,
        },
    } as Parameters<NonNullable<typeof mockMapProps.onRegionDidChange>>[0];
    await act(() => mockCartomancer.bounds$.next([-10, -5, 10, 5]));
    await act(() => mockMapProps.onRegionWillChange?.(event));
    expect(mockCartomancer.bounds$.value).toBeNull();
    expect(mockMapProps.onRegionIsChanging).toBeUndefined();
    await act(() => mockMapProps.onRegionDidChange?.(event));
    expect(mockCartomancer.bounds$.value).toEqual([1, 2, 3, 4]);
    expect(mockCartomancer.zoom$.value).toBe(12.3);
    expect(mockCartomancer.bearing$.value).toBe(45);
    expect(navigate).toHaveBeenCalledWith({ bearing: 45, pitch: 0 });
    await act(() => map.navigationBlocked$.next(true));
    expect(mockMapProps).toMatchObject({ dragPan: false, touchRotate: false, touchZoom: false, touchPitch: false });
    await act(() => mockMapProps.onRegionDidChange?.({ ...event, nativeEvent: { ...event.nativeEvent, userInteraction: false } }));
    expect(navigate).toHaveBeenCalledTimes(1);
    await screen.unmount();
    expect(mockCartomancer.bounds$.value).toBeNull();
});
