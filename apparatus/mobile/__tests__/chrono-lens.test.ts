import { Platform } from "react-native";
import RNFS from "react-native-fs";
import { viewDocument } from "@react-native-documents/viewer";
import { CanvasInterfaceVisibility, Individuator, SignaliumBureau, SurveillanceState } from "@apparatus";
import { ViewRecorder } from "react-native-view-recorder";
import { MobileChronoLens } from "../src/chrono-lens/chrono-lens";
import { BehaviorSubject } from "rxjs";

jest.mock("react-native-fs", () => ({
    DownloadDirectoryPath: "/downloads",
    exists: jest.fn().mockResolvedValue(true),
    scanFile: jest.fn().mockResolvedValue("/video.mp4"),
}));
jest.mock("@react-native-documents/viewer", () => ({
    viewDocument: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@apparatus", () => ({
    ChronoLens: class {
        public isPlaying$ = { next: jest.fn() };
        public fps$ = new (jest.requireActual("rxjs").BehaviorSubject)(60);
        public surveillanceState$ = new (jest.requireActual("rxjs").BehaviorSubject)("stopped");
        protected noticeId = "recording";
        protected getDownloadFileName = () => "video.mp4";
    },
    glitchmitter: { transmit: jest.fn() },
    SurveillanceState: { Stopped: "stopped", InProgress: "in-progress" },
}));

const originalPlatform = Platform.OS;

beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = "android";
});

afterAll(() => {
    Platform.OS = originalPlatform;
});

test.each<30 | 60>([30, 60])("records at %i FPS and indexes and opens only the finalized video", async (fps) => {
    let finish: (path: string) => void = () => {};
    const record = jest.fn(() => new Promise<string>((resolve) => { finish = resolve; }));
    const stop = jest.fn();
    const canvasInterfaceVisibility$ = new BehaviorSubject<CanvasInterfaceVisibility>('visible');
    const lens = new MobileChronoLens({} as Individuator, canvasInterfaceVisibility$);
    lens.fps$.next(fps);
    lens.viewRecorder = { record, stop } as unknown as ViewRecorder;
    const bureau = { addNotice: jest.fn() } as unknown as SignaliumBureau;

    await lens.startRecording(bureau, jest.fn(), new AbortController().signal);
    expect(record).toHaveBeenCalledWith(expect.objectContaining({ fps }));
    expect(canvasInterfaceVisibility$.value).toBe('hidden');
    const stopping = lens.stopRecording(bureau);
    expect(stop).toHaveBeenCalled();
    expect(canvasInterfaceVisibility$.value).toBe('hidden');
    expect(RNFS.scanFile).not.toHaveBeenCalled();
    expect(viewDocument).not.toHaveBeenCalled();

    finish("/downloads/video.mp4");
    await stopping;
    expect(canvasInterfaceVisibility$.value).toBe('visible');
    expect(RNFS.scanFile).toHaveBeenCalledWith("/downloads/video.mp4");
    expect(viewDocument).toHaveBeenCalledWith({ uri: "file:///downloads/video.mp4", mimeType: "video/mp4" });
});

test("keeps an already hidden interface hidden after recording finishes", async () => {
    const canvasInterfaceVisibility$ = new BehaviorSubject<CanvasInterfaceVisibility>('hidden');
    const lens = new MobileChronoLens({} as Individuator, canvasInterfaceVisibility$);
    lens.viewRecorder = {
        record: jest.fn().mockResolvedValue("/downloads/video.mp4"),
        stop: jest.fn(),
    } as unknown as ViewRecorder;
    const bureau = { addNotice: jest.fn() } as unknown as SignaliumBureau;

    await lens.startRecording(bureau, jest.fn(), new AbortController().signal);
    await lens.stopRecording(bureau);
    expect(canvasInterfaceVisibility$.value).toBe('hidden');
});

test("still opens the saved video if gallery indexing fails", async () => {
    jest.mocked(RNFS.scanFile).mockRejectedValueOnce(new Error("scan failed"));
    const lens = new MobileChronoLens({} as Individuator, new BehaviorSubject<CanvasInterfaceVisibility>('visible'));
    lens.viewRecorder = {
        record: jest.fn().mockResolvedValue("/downloads/video.mp4"),
        stop: jest.fn(),
    } as unknown as ViewRecorder;
    const addNotice = jest.fn();
    const bureau = { addNotice } as unknown as SignaliumBureau;

    await lens.startRecording(bureau, jest.fn(), new AbortController().signal);
    await lens.stopRecording(bureau);
    expect(addNotice).toHaveBeenCalledWith(expect.objectContaining({ text: "Cannot add the recording video to the gallery." }));
    expect(viewDocument).toHaveBeenCalledWith({ uri: "file:///downloads/video.mp4", mimeType: "video/mp4" });
});

test("does not index or open a failed recording", async () => {
    const error = new Error("recording failed");
    const onError = jest.fn();
    const canvasInterfaceVisibility$ = new BehaviorSubject<CanvasInterfaceVisibility>('visible');
    const lens = new MobileChronoLens({} as Individuator, canvasInterfaceVisibility$);
    lens.viewRecorder = {
        record: jest.fn().mockRejectedValue(error),
        stop: jest.fn(),
    } as unknown as ViewRecorder;
    const bureau = { addNotice: jest.fn() } as unknown as SignaliumBureau;

    lens.surveillanceState$.next(SurveillanceState.InProgress);
    lens.surveillanceState$.subscribe((state) => {
        if (state === SurveillanceState.Stopped) {
            void lens.stopRecording(bureau);
        }
    });
    await lens.startRecording(bureau, onError, new AbortController().signal);
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(onError).toHaveBeenCalledWith("recording", error);
    expect(lens.surveillanceState$.value).toBe(SurveillanceState.Stopped);
    expect(canvasInterfaceVisibility$.value).toBe('visible');
    expect(RNFS.scanFile).not.toHaveBeenCalled();
    expect(viewDocument).not.toHaveBeenCalled();
});

test("rejects a new start while finalizing without exporting the old video twice", async () => {
    let finish: (path: string) => void = () => {};
    const record = jest.fn(() => new Promise<string>((resolve) => { finish = resolve; }));
    const canvasInterfaceVisibility$ = new BehaviorSubject<CanvasInterfaceVisibility>('visible');
    const lens = new MobileChronoLens({} as Individuator, canvasInterfaceVisibility$);
    lens.viewRecorder = { record, stop: jest.fn() } as unknown as ViewRecorder;
    const bureau = { addNotice: jest.fn() } as unknown as SignaliumBureau;
    const onError = jest.fn();
    await lens.startRecording(bureau, onError, new AbortController().signal);
    const stopping = lens.stopRecording(bureau);
    lens.surveillanceState$.next(SurveillanceState.InProgress);
    await lens.startRecording(bureau, onError, new AbortController().signal);
    expect(record).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith("setup", expect.any(Error));
    expect(lens.surveillanceState$.value).toBe(SurveillanceState.Stopped);
    expect(canvasInterfaceVisibility$.value).toBe('hidden');
    await lens.stopRecording(bureau);
    finish("/downloads/video.mp4");
    await stopping;
    expect(RNFS.scanFile).toHaveBeenCalledTimes(1);
    expect(viewDocument).toHaveBeenCalledTimes(1);
});
