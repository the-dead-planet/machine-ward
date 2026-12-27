import { act, renderHook } from "@testing-library/react-native";
import { BehaviorSubject, Subject } from "rxjs";
import { CameraRef } from "@maplibre/maplibre-react-native";
import { MarkerImage } from "@apparatus";
import { ParsingResultWithError } from "@tinker-chest";
import { Animatrix, getDisplayedImageCount$, getRecordingDurationInput, RouteTimes, usePlaybackSpeed, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useMobileCameraMast } from "../src/animation-controls/camera-control/useMobileCameraMast";
import { MobileMarkerImageData } from "../src/images/image-parser";

jest.mock("@apparatus", () => ({
    Cartomancer: { maxPitch: 60, maxZoom: 18 },
    compassToolIconId: "compass",
    useMachineWard: () => ({ toolsStation: { toolIcons$: mockTools } }),
    useTranslation: ({ t }: { t: string }) => t,
    useMultipleTranslations: (keys: { t: string }[]) => keys.map(({ t }) => t),
    useTranslate:
        () =>
        ({ t }: { t: string }) =>
            t,
    glitchmitter: { transmit: jest.fn() },
}));

jest.mock("@mobile-apparatus", () => ({
    useMobileMachineWard: () => ({
        chronoLens: { isPlaying$: mockIsPlaying },
        cartomancer: mockCartomancer,
        signaliumBureau: mockNotices,
    }),
}));

jest.mock("@the-dead-planet/machine-ward-gears-route-story-common", () => ({
    ...jest.requireActual(
        "@the-dead-planet/machine-ward-gears-route-story-common/src/animatrix/animatrix",
    ),
    ...jest.requireActual(
        "@the-dead-planet/machine-ward-gears-route-story-common/src/animatrix/hooks/useAnimationControls",
    ),
    ...jest.requireActual(
        "@the-dead-planet/machine-ward-gears-route-story-common/src/animatrix/hooks/useCameraMastSettings",
    ),
    ...jest.requireActual(
        "@the-dead-planet/machine-ward-gears-route-story-common/src/animatrix/hooks/useRecordingTiming",
    ),
}));

const mockIsPlaying = new BehaviorSubject(false);
const mockBadge = new BehaviorSubject(undefined);
const mockTools = new BehaviorSubject(new Map([["compass", { badge$: mockBadge }]]));
const mockCartomancer = { navigationBlocker: undefined };
const mockNotices = { removeNotice: jest.fn() };

test("uses the playback camera zoom only while following the current point", async () => {
    const animatrix = new Animatrix();
    animatrix.controls$.next({
        ...animatrix.controls$.value,
        playbackPacing: 'distance',
        routePlaybackDuration: 4_000,
        followCurrentPointPosition: true,
        cameraZoom: 1,
    });
    const startTime = '2026-01-01T00:00:00Z';
    const endTime = '2026-01-01T00:00:06Z';
    const data$ = new BehaviorSubject<ParsingResultWithError>({
        geojson: {
            type: 'FeatureCollection',
            features: [startTime, endTime].map((time, id) => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [id * 90, 0] },
                properties: { id, time },
            })),
        },
    });
    const routeTimes$ = new BehaviorSubject<RouteTimes | null>({
        startTime,
        endTime,
        startTimeEpoch: Date.parse(startTime),
        endTimeEpoch: Date.parse(endTime),
        duration: 6_000,
    });
    const zoom$ = new BehaviorSubject(0);
    const { result } = await renderHook(() => usePlaybackSpeed(animatrix, data$, routeTimes$, zoom$));
    expect(result.current?.value).toBe(64);
    expect(zoom$.observed).toBe(false);

    await act(() => zoom$.next(2));
    expect(result.current?.value).toBe(64);

    await act(() => animatrix.controls$.next({ ...animatrix.controls$.value, followCurrentPointPosition: false }));
    expect(result.current?.value).toBe(128);
    expect(zoom$.observed).toBe(true);

    await act(() => result.current?.onChange(64));
    expect(animatrix.controls$.value.routePlaybackDuration).toBe(8_000);
    expect(result.current?.value).toBe(64);

    await act(() => animatrix.controls$.next({ ...animatrix.controls$.value, playbackPacing: 'timeline' }));
    expect(result.current?.value).toBe(0.75);
    expect(zoom$.observed).toBe(false);
    expect(result.current?.displayValue).toBe(0.8);
    await act(() => result.current?.onChange(1.6));
    expect(animatrix.controls$.value.routePlaybackDuration).toBe(3_750);
    expect(result.current?.value).toBe(1.6);
    expect(result.current?.displayValue).toBe(1.6);
    await act(() => result.current?.onChange(0));
    expect(animatrix.controls$.value.routePlaybackDuration).toBe(3_750);
    await act(() => animatrix.controls$.next({ ...animatrix.controls$.value, playbackPacing: 'distance' }));
    expect(result.current?.value).toBeCloseTo(512 / 3.75);
    expect(result.current?.displayValue).toBe(137);
    await act(() => animatrix.controls$.next({ ...animatrix.controls$.value, playbackPacing: 'timeline' }));
    await act(() => result.current?.onChange(42));
    expect(animatrix.controls$.value.routePlaybackDuration).toBe(3_000);
    expect(result.current?.value).toBe(result.current?.max);
});

test("converts duration input seconds to milliseconds within the playback bounds", () => {
    const animatrix = new Animatrix();
    const route = getRecordingDurationInput(animatrix, "routePlaybackDuration", 30_000);
    const pause = getRecordingDurationInput(animatrix, "displayImageDuration", 3_000);
    expect(route.value).toBe(30);
    route.onChange(0);
    expect(animatrix.controls$.value.routePlaybackDuration).toBe(3000);
    pause.onChange(0);
    expect(animatrix.controls$.value.displayImageDuration).toBe(1000);
    pause.onChange(12);
    expect(animatrix.controls$.value.displayImageDuration).toBe(10_000);
    route.onChange(3.456);
    route.onChange(Infinity);
    expect(animatrix.controls$.value.routePlaybackDuration).toBe(3456);
    expect(getRecordingDurationInput(animatrix, "routePlaybackDuration", animatrix.controls$.value.routePlaybackDuration)).toMatchObject({ value: 3.456, displayValue: 3 });
    expect(getRecordingDurationInput(animatrix, "displayImageDuration", 3456)).toMatchObject({ value: 3.456, displayValue: 3 });
});

test("counts the latest assigned photos only while Timing is mounted", async () => {
    const animatrix = new Animatrix();
    const distanceFraction = jest.fn(() => 0);
    const images$ = new BehaviorSubject<MarkerImage<MobileMarkerImageData>[]>([
        { id: 1, name: "Displayed", progress: 1, get distanceFraction() { return distanceFraction(); } },
        { id: 2, name: "Unassigned", progress: 1 },
    ]);
    const displayedImageCount$ = getDisplayedImageCount$(images$);
    expect(distanceFraction).not.toHaveBeenCalled();
    const renderTiming = () => renderHook(() => useRecordingTiming(animatrix, displayedImageCount$));
    const { result, unmount } = await renderTiming();
    expect(result.current.displayedImageCount).toBe(1);
    const reads = distanceFraction.mock.calls.length;
    const readCount = jest.fn();
    const summarySubscription = displayedImageCount$.subscribe(readCount);
    expect(readCount).toHaveBeenLastCalledWith(1);
    expect(distanceFraction).toHaveBeenCalledTimes(reads);
    summarySubscription.unsubscribe();
    await act(() => animatrix.controls$.next({ ...animatrix.controls$.value, displayImageDuration: 5000 }));
    expect(result.current.displayedImageCount).toBe(1);
    expect(distanceFraction).toHaveBeenCalledTimes(reads);
    await unmount();
    await act(() => images$.next([...images$.value, { id: 3, name: "New", progress: 1, distanceFraction: 1 }]));
    expect(distanceFraction).toHaveBeenCalledTimes(reads);
    const remounted = await renderTiming();
    expect(remounted.result.current.displayedImageCount).toBe(2);
});

test("previews native settings, hands tracked playback to the player and links free navigation", async () => {
    const animatrix = new Animatrix();
    const camera: CameraRef = {
        jumpTo: jest.fn(),
        easeTo: jest.fn(),
        flyTo: jest.fn(),
        fitBounds: jest.fn(),
        zoomTo: jest.fn(),
        setStop: jest.fn(() => Promise.resolve()),
    };
    const map = {
        camera$: new BehaviorSubject<CameraRef | null>(camera),
        cameraNavigation$: new Subject<{ bearing: number; pitch: number }>(),
        navigationBlocked$: new BehaviorSubject(false),
    };
    const { result, unmount } = await renderHook(() =>
        useMobileCameraMast(animatrix, map, () => 40),
    );

    await act(() => {
        result.current.updateCamera("cameraZoom", 100);
        result.current.updateCamera("cameraPitch", 100);
        result.current.updateCamera("cameraBearing", 20);
    });
    expect(animatrix.controls$.value.cameraZoom).toBe(18);
    expect(animatrix.controls$.value.cameraPitch).toBe(60);
    expect(camera.setStop).toHaveBeenCalledWith({ zoom: 18, duration: 0 });
    expect(camera.setStop).toHaveBeenCalledWith({ pitch: 60, duration: 0 });
    expect(camera.setStop).toHaveBeenLastCalledWith({ bearing: 60, duration: 0 });

    await act(() => mockIsPlaying.next(true));
    await act(() => {
        animatrix.beginMastDrag();
        result.current.updateCamera("cameraZoom", 10);
        result.current.updateCamera("cameraPitch", 30);
    });
    expect(map.navigationBlocked$.value).toBe(true);
    expect(animatrix.liveControls.cameraPitch).toBe(30);
    expect(animatrix.controls$.value.cameraPitch).toBe(60);
    await act(animatrix.endMastDrag);
    expect(animatrix.controls$.value.cameraZoom).toBe(10);
    expect(animatrix.controls$.value.cameraPitch).toBe(30);
    expect(camera.setStop).toHaveBeenCalledTimes(3);
    await act(result.current.toggleTracking);
    expect(map.navigationBlocked$.value).toBe(false);
    expect(mockBadge.value).toMatchObject({ tooltip: { t: animatrix.translationKey.LinkedCameraCompass } });
    expect(camera.setStop).toHaveBeenLastCalledWith({ bearing: 20, pitch: 30, duration: 0 });
    await act(() => map.cameraNavigation$.next({ bearing: -20, pitch: 15 }));
    expect(animatrix.controls$.value).toMatchObject({ cameraBearing: 340, cameraPitch: 15, cameraZoom: 10 });
    await act(result.current.toggleTracking);
    expect(mockBadge.value).toBeUndefined();
    await unmount();
    expect(map.navigationBlocked$.value).toBe(false);
    expect(mockCartomancer.navigationBlocker).toBeUndefined();
    mockIsPlaying.next(false);
});
