import { act, renderHook } from '@testing-library/react-native';
import { BehaviorSubject, Subject } from 'rxjs';
import { ToolsStation } from '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/tools-station/tools-station';
import type { MobileMap } from '@mobile-apparatus';
import type { CameraRef, MapRef } from '@maplibre/maplibre-react-native';
import { Cartomancer, glitchmitter, StorageKeeper, Translatron, useToolbarTuning, useToolbarTuningSelection } from '@apparatus';
import { useMapTools } from '../src/machine/map-canvas/useMapTools';

const mockToolsStation = new ToolsStation<MobileMap>();
const mockCartomancer = new Cartomancer<MobileMap>();
const mapRef = {
    getViewState: jest.fn().mockResolvedValue({ center: [0, 0], bearing: 30, pitch: 10, zoom: 8 }),
} as unknown as MapRef;
const cameraRef = { setStop: jest.fn().mockResolvedValue(undefined) } as unknown as CameraRef;
const map = {
    map$: new BehaviorSubject<MapRef | null>(null),
    camera$: new BehaviorSubject<CameraRef | null>(cameraRef),
    cameraNavigation$: new Subject(),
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

jest.mock('../src/machine/controls/CartoConfigPopup', () => ({ CartoConfigPopup: () => null }));
jest.mock('../src/machine/controls/GaugeControlsPopup', () => ({ GaugeControlsPopup: () => null }));

test('keeps one tuning popup and follows gear registration while it is open', async () => {
    const station = new ToolsStation<unknown>();
    const contentComponent = () => null;
    const title = { n: 'test', t: 'tuning' };
    station.addToolbarTuningContribution('built-in', { side: 'left', title, contentComponent, order: 0 });
    station.addToolbarTuningContribution('gear:camera', { side: 'left', title, contentComponent });
    const { result, unmount } = await renderHook(() => ({
        left: useToolbarTuning(station, 'left', title, contentComponent),
        right: useToolbarTuning(station, 'right', title, contentComponent),
        choice: useToolbarTuningSelection(station, 'left'),
    }));

    await act(() => result.current.left.toggle());
    expect(result.current.left.active).toBe(true);
    expect(result.current.right.available).toBe(false);
    expect(result.current.choice.selected).toBeUndefined();
    await act(() => result.current.choice.select('gear:camera'));
    expect(result.current.choice.selected?.id).toBe('gear:camera');

    await act(() => station.removeToolbarTuningContribution('gear:camera'));
    expect(result.current.choice.selected?.id).toBe('built-in');
    await act(() => station.removeToolbarTuningContribution('built-in'));
    expect(result.current.left.active).toBe(false);
    expect(result.current.left.available).toBe(false);
    await unmount();
    station.cleanUp();
});

test('waits for the native map to be ready before adding compass and zoom tools', async () => {
    const storage = new StorageKeeper({ getItem: () => null, setItem: () => {}, removeItem: () => {} });
    await mockCartomancer.initialize(storage, new Translatron(), mockToolsStation);
    const { rerender, unmount } = await renderHook((ready: boolean) => useMapTools(map, ready), { initialProps: false });
    expect([...mockToolsStation.toolIcons$.value.keys()]).toEqual(['map-layout-controls']);
    const tuning = jest.fn();
    const tuningSubscription = mockToolsStation.toolbarTuningContributions$.subscribe(tuning);
    expect(tuning).toHaveBeenLastCalledWith([
        expect.objectContaining({ id: 'cartomancer:gauge-controls', side: 'right' }),
    ]);

    await act(() => map.map$.next(mapRef));
    expect([...mockToolsStation.toolIcons$.value.keys()]).toEqual(['map-layout-controls']);
    expect(mapRef.getViewState).not.toHaveBeenCalled();

    await rerender(true);
    expect([...mockToolsStation.toolIcons$.value.keys()]).toEqual([
        'map-layout-controls',
        'cartomancer-compass',
        'cartomancer-zoom-out',
        'cartomancer-current-zoom',
        'cartomancer-zoom-in',
    ]);

    const mountedIcons = mockToolsStation.toolIcons$.value;
    const compass = mountedIcons.get('cartomancer-compass')!;
    const navigate = jest.fn();
    const navigation = map.cameraNavigation$.subscribe(navigate);
    const report = jest.spyOn(glitchmitter, 'transmit').mockImplementation(() => {});
    const failure = new Error('camera unavailable');
    jest.mocked(cameraRef.setStop).mockRejectedValueOnce(failure);
    await act(async () => compass.onClick?.(map));
    expect(report).toHaveBeenCalledWith('Cannot navigate map', failure);
    expect(navigate).not.toHaveBeenCalled();
    await act(async () => compass.onClick?.(map));
    expect(navigate).toHaveBeenCalledWith({ bearing: 0, pitch: 0 });
    navigation.unsubscribe();
    report.mockRestore();
    await act(() => {
        map.map$.next(null);
        map.map$.next({ ...mapRef });
    });
    expect(mockToolsStation.toolIcons$.value).toBe(mountedIcons);

    await act(() => mockCartomancer.gaugeControls$.next({ ...mockCartomancer.gaugeControls$.value, showZoomButtons: false }));
    expect(mockToolsStation.toolIcons$.value.has('cartomancer-zoom-in')).toBe(false);
    expect(mockToolsStation.toolIcons$.value.get('cartomancer-compass')).toBe(mountedIcons.get('cartomancer-compass'));

    await unmount();
    expect(mockToolsStation.toolIcons$.value.size).toBe(0);
    expect(tuning).toHaveBeenLastCalledWith([]);
    tuningSubscription.unsubscribe();
    mockCartomancer.cleanUp();
    mockToolsStation.cleanUp();
});
