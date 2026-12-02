import { act, renderHook } from "@testing-library/react-native";
import { BehaviorSubject } from "rxjs";
import { CameraRef } from "@maplibre/maplibre-react-native";
import { MarkerImage } from "@apparatus";
import { Animatrix, getDisplayedImageCount$, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useMobileAnimationControls } from "../src/animation-controls/useMobileAnimationControls";
import { MobileMarkerImageData } from "../src/images/image-parser";

jest.mock("@apparatus", () => ({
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
        "@the-dead-planet/machine-ward-gears-route-story-common/src/animatrix/useAnimationControls",
    ),
}));

const mockIsPlaying = new BehaviorSubject(false);

test("counts the latest assigned photos only while Timing is visible", async () => {
    const animatrix = new Animatrix();
    const distanceFraction = jest.fn(() => 0);
    const images$ = new BehaviorSubject<MarkerImage<MobileMarkerImageData>[]>([
        { id: 1, name: "Displayed", progress: 1, get distanceFraction() { return distanceFraction(); } },
        { id: 2, name: "Unassigned", progress: 1 },
    ]);
    const displayedImageCount$ = getDisplayedImageCount$(images$);
    const { result, rerender } = await renderHook(
        ({ visible }) => useRecordingTiming(animatrix, displayedImageCount$, visible),
        { initialProps: { visible: false } },
    );
    expect(distanceFraction).not.toHaveBeenCalled();
    await rerender({ visible: true });
    expect(result.current.displayedImageCount).toBe(1);
    expect(result.current.totalRecordingDuration).toBe(33000);
    const reads = distanceFraction.mock.calls.length;
    const readCount = jest.fn();
    const summarySubscription = displayedImageCount$.subscribe(readCount);
    expect(readCount).toHaveBeenLastCalledWith(1);
    expect(distanceFraction).toHaveBeenCalledTimes(reads);
    summarySubscription.unsubscribe();
    await act(() => result.current.setAnimationControls((previous) => ({ ...previous, displayImageDuration: 5000 })));
    expect(result.current.totalRecordingDuration).toBe(35000);
    expect(distanceFraction).toHaveBeenCalledTimes(reads);
    await rerender({ visible: false });
    await act(() => images$.next([...images$.value, { id: 3, name: "New", progress: 1, distanceFraction: 1 }]));
    expect(distanceFraction).toHaveBeenCalledTimes(reads);
    expect(result.current.totalRecordingDuration).toBeUndefined();
    await rerender({ visible: true });
    expect(result.current.totalRecordingDuration).toBe(40000);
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
    expect(animatrix.controls$.value.cameraZoom).toBe(20);
    expect(animatrix.controls$.value.cameraTilt).toBe(85);
    expect(camera.zoomTo).toHaveBeenLastCalledWith(20, { duration: 0 });
    expect(camera.setStop).toHaveBeenLastCalledWith({ pitch: 85, duration: 0 });

    await act(() => mockIsPlaying.next(true));
    await act(() => {
        result.current.changeZoom(10);
        result.current.changePitch(30);
    });
    expect(animatrix.controls$.value.cameraZoom).toBe(10);
    expect(animatrix.controls$.value.cameraTilt).toBe(30);
    expect(camera.zoomTo).toHaveBeenCalledTimes(1);
    expect(camera.setStop).toHaveBeenCalledTimes(1);
    await unmount();
    mockIsPlaying.next(false);
});
