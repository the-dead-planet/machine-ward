import { act, renderHook } from "@testing-library/react-native";
import { BehaviorSubject } from "rxjs";
import { CameraRef } from "@maplibre/maplibre-react-native";
import { MarkerImage } from "@apparatus";
import { ParsingResultWithError } from "@tinker-chest";
import { Animatrix, getDisplayedImageCount$, getRecordingDurationInput, RouteTimes, usePlaybackSpeed, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useMobileAnimationControls } from "../src/animation-controls/useMobileAnimationControls";
import { MobileMarkerImageData } from "../src/images/image-parser";

jest.mock("@apparatus", () => ({
    Cartomancer: { maxPitch: 60, maxZoom: 18 },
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
        "@the-dead-planet/machine-ward-gears-route-story-common/src/animatrix/hooks/useRecordingTiming",
    ),
}));

const mockIsPlaying = new BehaviorSubject(false);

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

test("previews native camera changes only while paused", async () => {
    const animatrix = new Animatrix();
    const camera: CameraRef = {
        jumpTo: jest.fn(),
        easeTo: jest.fn(),
        flyTo: jest.fn(),
        fitBounds: jest.fn(),
        zoomTo: jest.fn(),
        setStop: jest.fn(() => Promise.resolve()),
    };
    const map = { camera$: new BehaviorSubject<CameraRef | null>(camera) };
    const { result, unmount } = await renderHook(() =>
        useMobileAnimationControls(animatrix, map),
    );

    await act(() => {
        result.current.changeZoom(100);
        result.current.changePitch(100);
    });
    expect(animatrix.controls$.value.cameraZoom).toBe(18);
    expect(animatrix.controls$.value.cameraPitch).toBe(60);
    expect(camera.zoomTo).toHaveBeenLastCalledWith(18, { duration: 0 });
    expect(camera.setStop).toHaveBeenLastCalledWith({ pitch: 60, duration: 0 });

    await act(() => mockIsPlaying.next(true));
    await act(() => {
        result.current.changeZoom(10);
        result.current.changePitch(30);
    });
    expect(animatrix.controls$.value.cameraZoom).toBe(10);
    expect(animatrix.controls$.value.cameraPitch).toBe(30);
    expect(camera.zoomTo).toHaveBeenCalledTimes(1);
    expect(camera.setStop).toHaveBeenCalledTimes(1);
    await unmount();
    mockIsPlaying.next(false);
});
