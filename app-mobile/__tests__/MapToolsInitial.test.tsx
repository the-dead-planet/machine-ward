import { act, renderHook } from '@testing-library/react-native';
import { BehaviorSubject } from 'rxjs';
import { ToolsStation } from '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/tools-station/tools-station';
import type { MobileMap } from '@mobile-apparatus';
import type { CameraRef, MapRef } from '@maplibre/maplibre-react-native';
import { useMapTools } from '../src/machine/map-canvas/useMapTools';

const mockToolsStation = new ToolsStation();
const mockCartomancer = {
    gaugeControls$: new BehaviorSubject({ showCompass: true, showZoomButtons: true }),
    namespace: 'cartomancer',
    translationKey: {
        Compass: 'compass',
        ZoomIn: 'zoom-in',
        ZoomOut: 'zoom-out',
        RoundCurrentZoom: 'round-current-zoom',
        CartoConfig: 'carto-config',
    },
};
const mapRef = {
    getViewState: jest.fn().mockResolvedValue({ center: [0, 0], bearing: 30, pitch: 10, zoom: 8 }),
} as unknown as MapRef;
const cameraRef = { easeTo: jest.fn() } as unknown as CameraRef;
const map = {
    map$: new BehaviorSubject<MapRef | null>(null),
    camera$: new BehaviorSubject<CameraRef | null>(cameraRef),
} as unknown as MobileMap;

jest.mock('@mobile-apparatus', () => ({
    useMobileMachineWard: () => ({
        cartomancer: mockCartomancer,
        toolsStation: mockToolsStation,
    }),
}));

jest.mock('@ui', () => ({
    Icons: {
        NounProject: {
            North: 'north',
            Plus: 'plus',
            Minus: 'minus',
            MapLayout: 'map-layout',
        },
    },
}));

jest.mock('../src/machine/controls/CartoConfigPanel', () => ({
    CartoConfigPanel: () => null,
}));

test('waits for the native map to be ready before adding compass and zoom tools', async () => {
    const { rerender, unmount } = await renderHook((ready: boolean) => useMapTools(map, ready), { initialProps: false });
    expect(mockToolsStation.toolIcons$.value.size).toBe(0);

    await act(() => map.map$.next(mapRef));
    expect(mockToolsStation.toolIcons$.value.size).toBe(0);
    expect(mapRef.getViewState).not.toHaveBeenCalled();

    await rerender(true);
    expect([...mockToolsStation.toolIcons$.value.keys()]).toEqual([
        'cartomancer-compass',
        'cartomancer-zoom-out',
        'cartomancer-current-zoom',
        'cartomancer-zoom-in',
    ]);

    const mountedIcons = mockToolsStation.toolIcons$.value;
    await act(() => {
        map.map$.next(null);
        map.map$.next({ ...mapRef });
    });
    expect(mockToolsStation.toolIcons$.value).toBe(mountedIcons);

    await unmount();
    expect(mockToolsStation.toolIcons$.value.size).toBe(0);
    mockToolsStation.cleanUp();
});
