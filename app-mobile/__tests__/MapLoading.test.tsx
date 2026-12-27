import { ReactNode } from 'react';
import { Text as NativeText } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { BehaviorSubject, Subject } from 'rxjs';
import { ToolsStation } from '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/tools-station/tools-station';
import type { MobileMap } from '@mobile-apparatus';
import type { CameraRef, MapRef } from '@maplibre/maplibre-react-native';
import { MapCanvas } from '../src/machine/map-canvas/MapCanvas';
import { Cartomancer, StorageKeeper, Translatron } from '@apparatus';
import { Cartomancer as SharedCartomancer } from '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/cartomancer/cartomancer';

const mapLoadingToolIconId = 'map-load-status';
const mockCartomancer = new SharedCartomancer<MobileMap>();
const mockSignaliumBureau = {
    addNotice: jest.fn(),
    removeNotice: jest.fn(),
};
const mockToolsStation = new ToolsStation<MobileMap>();

jest.mock('@apparatus', () => ({
    ...jest.requireActual('@apparatus'),
    Cartomancer: {
        cartomancerFailedNoticeId: 'cartomancer-failed',
        styles: { background: { style: {} }, osm: { style: {} } },
    },
}));

jest.mock('@mobile-apparatus', () => ({
    useMobileMachineWard: () => ({
        namespace: 'machine-ward',
        translationKey: { LoadingMap: 'loading-map', MapLoadingFailed: 'map-loading-failed', MapStyleUpdating: 'map-style-updating', Close: 'close' },
        cartomancer: mockCartomancer,
        signaliumBureau: mockSignaliumBureau,
        toolsStation: mockToolsStation,
    }),
}));

jest.mock('@ui', () => ({
    Icons: { NounProject: { Loading: 'loading', Glitch: 'glitch' } },
}));

jest.mock('../../apparatus/common/src/machine-ward/useMachineWard', () => ({
    useMachineWard: jest.requireMock('@mobile-apparatus').useMobileMachineWard,
}));

jest.mock('../../apparatus/common/src/machine-ward/translatron/hooks/useTranslate', () => ({
    useTranslate: () => ({ t }: { t: string }) => ({
        'map-style-updating': 'The map style is being updated.',
        'map-loading-failed': 'The map could not be loaded.',
    })[t],
}));

jest.mock('@maplibre/maplibre-react-native', () => {
    const { View } = jest.requireActual<typeof import('react-native')>('react-native');
    return {
        Map: (props: import('react-native').ViewProps) => <View {...props} testID="native-map" />,
        Camera: () => null,
        LogManager: { onLog: jest.fn() },
    };
});

jest.mock('../src/machine/map-canvas/MapCanvasContainer', () => {
    const { View } = jest.requireActual<typeof import('react-native')>('react-native');
    return {
        MapCanvasContainer: ({ children }: { children: ReactNode }) => <View testID="recording-view">{children}</View>,
    };
});
jest.mock('../src/machine/map-canvas/useMapTools', () => ({ useMapTools: () => { } }));
jest.mock('../src/machine/map-canvas/useMapPanResponder', () => ({ useMapPanResponder: () => ({ panHandlers: {} }) }));

const map: MobileMap = {
    panResponderOffset: [0, 0],
    mapSize$: new BehaviorSubject({ width: 400, height: 800 }),
    dragPan$: new BehaviorSubject(true),
    cameraMoving$: new BehaviorSubject(false),
    cameraNavigation$: new Subject(),
    navigationBlocked$: new BehaviorSubject(false),
    onPressHandlers$: new BehaviorSubject(new Map()),
    onLongPressHandlers$: new BehaviorSubject(new Map()),
    onPanResponderStartHandlers$: new BehaviorSubject(new Map()),
    onPanResponderShouldStartHandlers$: new BehaviorSubject(new Map()),
    onPanResponderMoveHandlers$: new BehaviorSubject(new Map()),
    onPanResponderEndHandlers$: new BehaviorSubject(new Map()),
    map$: new BehaviorSubject<MapRef | null>(null),
    camera$: new BehaviorSubject<CameraRef | null>(null),
};

const getLoadingToolIcon = () => mockToolsStation.toolIcons$.value.get(mapLoadingToolIconId);

beforeEach(async () => {
    const storage = new StorageKeeper({ getItem: () => null, setItem: () => {}, removeItem: () => {} });
    await mockCartomancer.initialize(storage, new Translatron(), mockToolsStation);
    mockToolsStation.toolIcons$.next(new Map());
    map.map$.next({} as MapRef);
    mockCartomancer.selectedStyle$.next({ id: 'background' });
    mockCartomancer.isInitialised$.next(false);
    mockCartomancer.isStyleLoaded$.next(false);
    jest.clearAllMocks();
});

afterEach(() => mockCartomancer.cleanUp());

test.each([
    ['didFinishLoadingStyle', 'didFinishRenderingMapFully'],
    ['didFinishRenderingMapFully', 'didFinishLoadingStyle'],
])('keeps the map mounted when readiness events arrive as %s then %s', async (firstEvent, secondEvent) => {
    const screen = await render(<MapCanvas map={map}><NativeText>Map overlay</NativeText></MapCanvas>);
    const toolIcon = getLoadingToolIcon();
    expect(toolIcon?.visibility$.value).toBe('shown');
    expect(screen.queryByText('Map overlay')).toBeNull();

    await fireEvent(screen.getByTestId('native-map'), firstEvent);
    expect(toolIcon?.visibility$.value).toBe('shown');
    await fireEvent(screen.getByTestId('native-map'), secondEvent);
    expect(getLoadingToolIcon()).toBe(toolIcon);
    expect(toolIcon?.visibility$.value).toBe('hidden');
    expect(screen.getByText('Map overlay')).toBeVisible();
    expect(screen.getByTestId('native-map')).toBeVisible();
});

test('removes the loading tool icon when the map canvas unmounts', async () => {
    const screen = await render(<MapCanvas map={map} />);
    const toolIcon = getLoadingToolIcon();
    expect(toolIcon).toBeDefined();
    expect(toolIcon?.visibility$.value).toBe('shown');
    expect(toolIcon?.icon$.value).toBe('loading');
    expect(toolIcon?.iconMotion$.value).toBe('spin');

    await screen.unmount();
    expect(mockToolsStation.toolIcons$.value.has(mapLoadingToolIconId)).toBe(false);
});

test('shows a static Glitch icon and a dismissible notice when loading fails', async () => {
    const screen = await render(<MapCanvas map={map} />);
    const toolIcon = getLoadingToolIcon();
    await fireEvent(screen.getByTestId('native-map'), 'didFailLoadingMap');

    expect(getLoadingToolIcon()).toBe(toolIcon);
    expect(toolIcon?.visibility$.value).toBe('shown');
    expect(toolIcon?.icon$.value).toBe('glitch');
    expect(toolIcon?.iconMotion$.value).toBeUndefined();
    expect(mockSignaliumBureau.addNotice).toHaveBeenCalledWith(expect.objectContaining({
        id: Cartomancer.cartomancerFailedNoticeId,
        type: 'glitch',
        text: 'The map could not be loaded.',
    }));
    const [failureNotice] = mockSignaliumBureau.addNotice.mock.lastCall!;
    mockSignaliumBureau.addNotice.mockClear();
    toolIcon?.onClick?.(map);
    expect(mockSignaliumBureau.addNotice).toHaveBeenCalledWith(failureNotice);
    expect(screen.getByTestId('native-map')).toBeVisible();
});

test('activating the loading icon posts intel only while the map style is updating', async () => {
    const screen = await render(<MapCanvas map={map} />);
    const toolIcon = getLoadingToolIcon();

    toolIcon?.onClick?.(map);
    const notice = { id: 'map-style-updating', type: 'intel', text: 'The map style is being updated.' };
    expect(mockSignaliumBureau.addNotice).toHaveBeenCalledWith(notice);

    await fireEvent(screen.getByTestId('native-map'), 'didFinishLoadingStyle');
    await fireEvent(screen.getByTestId('native-map'), 'didFinishRenderingMapFully');
    expect(mockSignaliumBureau.removeNotice).toHaveBeenCalledWith(notice.id);
    mockSignaliumBureau.addNotice.mockClear();
    toolIcon?.onClick?.(map);
    expect(mockSignaliumBureau.addNotice).not.toHaveBeenCalled();
});

test('keeps map tools mounted while a new style loads', async () => {
    const screen = await render(<MapCanvas map={map}><NativeText>Map overlay</NativeText></MapCanvas>);
    await fireEvent(screen.getByTestId('native-map'), 'didFinishLoadingStyle');
    await fireEvent(screen.getByTestId('native-map'), 'didFinishRenderingMapFully');
    expect(getLoadingToolIcon()?.visibility$.value).toBe('hidden');
    expect(mockCartomancer.isInitialised$.value).toBe(true);

    await act(() => mockCartomancer.selectedStyle$.next({ id: 'osm' }));
    expect(getLoadingToolIcon()?.visibility$.value).toBe('shown');
    expect(getLoadingToolIcon()?.icon$.value).toBe('loading');
    expect(mockCartomancer.isInitialised$.value).toBe(true);
    expect(screen.queryByText('Map overlay')).toBeNull();
    expect(screen.getByTestId('native-map')).toBeVisible();
});
