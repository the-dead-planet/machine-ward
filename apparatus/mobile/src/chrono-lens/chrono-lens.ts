import RNFS from 'react-native-fs';
import { viewDocument } from '@react-native-documents/viewer'
import { ViewRecorder } from "react-native-view-recorder";
import { Platform } from "react-native";
import { BehaviorSubject } from "rxjs";
import { CanvasInterfaceVisibility, ChronoLens, glitchmitter, Individuator, SignaliumBureau, SurveillanceState } from "@apparatus";

export class MobileChronoLens extends ChronoLens {
    public viewRecorder: ViewRecorder | null = null;
    public fileType = "mp4";
    private isRecording = false;
    private recording: Promise<string | null> | null = null;

    public constructor(individuator: Individuator, private readonly canvasInterfaceVisibility$: BehaviorSubject<CanvasInterfaceVisibility>) {
        super(individuator);
        this.setUpFolder();
    }

    public startRecording = async (
        _signaliumBureau: SignaliumBureau,
        onError: (stage: string, error: Error) => void,
        abortSignal: AbortSignal,
    ) => {
        const fail = (stage: string, error: Error) => {
            onError(stage, error);
            this.surveillanceState$.next(SurveillanceState.Stopped);
        };
        // Let synchronous start handlers finish before publishing a setup failure.
        if (this.isRecording) {
            await Promise.resolve();
            fail("setup", new Error("A recording is still finishing."));
            return;
        }
        if (!this.viewRecorder) {
            await Promise.resolve();
            fail("setup", new Error("No view recorder attached."));
            return;
        }
        this.isPlaying$.next(true);
        this.updateWorkingFileName();

        this.isRecording = true;
        const previousVisibility = this.canvasInterfaceVisibility$.value;
        this.canvasInterfaceVisibility$.next('hidden');
        this.recording = this.viewRecorder.record({
            output: this.getWorkingFilePath(),
            fps: this.fps$.value,
            quality: 1,
            signal: abortSignal,
        }).catch((err) => {
            fail("recording", err as Error);
            return null;
        }).finally(() => {
            this.isRecording = false;
            this.canvasInterfaceVisibility$.next(previousVisibility);
        });
    };

    public stopRecording = async (signaliumBureau: SignaliumBureau) => {
        const recording = this.recording;
        this.recording = null;
        if (!recording) {
            return;
        }
        this.viewRecorder?.stop();
        const path = await recording;
        if (!path) {
            return;
        }
        if (Platform.OS === "android") {
            await RNFS.scanFile(path).catch((err) => {
                signaliumBureau.addNotice({
                    id: this.noticeId,
                    type: 'glitch',
                    error: err as Error,
                    text: `Cannot add the recording video to the gallery.`
                });
            });
        }
        await this.download(signaliumBureau, path);
        this.destroyRecording();
    };

    public download = async (signaliumBureau: SignaliumBureau, path = this.getWorkingFilePath()) => {
        await viewDocument({
            uri: "file://" + path,
            mimeType: 'video/mp4',
        }).catch((err) => {
            signaliumBureau.addNotice({
                id: this.noticeId,
                type: 'glitch',
                error: err as Error,
                text: `Cannot view the recording video.`
            });
        });
    };

    public destroyRecording = () => {
        // Done by useViewRecorder on component unmount
    };

    private setUpFolder = async (): Promise<void> => {
        const appFolder = this.getAppFolderPath();
        const exists = await RNFS.exists(appFolder);
        if (!exists) {
            try {
                await RNFS.mkdir(appFolder);
            } catch (err) {
                glitchmitter.transmit("Error creating app folder", err);
            }
        }
    };

    /**
     * To save the name for current recording. Includes timestamp of the recording start.
     */
    private workingFileName = this.getDownloadFileName();

    private updateWorkingFileName = () => {
        this.workingFileName = this.getDownloadFileName();
    };

    private getWorkingFilePath = (): string => {
        return `${this.getAppFolderPath()}/${this.workingFileName}`;
    };

    private getAppFolderPath = (): string => {
        return `${RNFS.DownloadDirectoryPath}/TheDeadPlanet/RouteStory`;
    };
}
