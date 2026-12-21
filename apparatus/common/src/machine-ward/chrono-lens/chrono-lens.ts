import { BehaviorSubject, distinctUntilChanged, pairwise, Subscription } from "rxjs";
import { FrameRate, SurveillanceState } from "./model";
import { SignaliumBureau } from "../signalium-bureau";
import { Individuator } from "../individuator";

/**
 * Records the videos.
 */
export abstract class ChronoLens {
    protected individuator: Individuator;

    /**
     * Frames per second. Defaults to 60.
     */
    public fps$ = new BehaviorSubject<FrameRate>(60);
    public surveillanceState$ = new BehaviorSubject<SurveillanceState>(SurveillanceState.Stopped);
    public isPlaying$ = new BehaviorSubject(false);
    public hasRecordingData$ = new BehaviorSubject(false);
    public downloadName$ = new BehaviorSubject('Voyage Log');

    /**
     * For example "webm" or "mp4". Format in which videos are generated. Will be used in the file name.
     */
    public abstract fileType: string;

    private subscription: Subscription | null = null;
    protected noticeId = 'chrono-lens-recording';

    public constructor(individuator: Individuator) {
        this.individuator = individuator;
    }

    public setUpSurveillance = (
        signaliumBureau: SignaliumBureau,
        abortSignal: AbortSignal,
    ) => {
        this.clearSurveillance();
        this.subscription = this.surveillanceState$
            .pipe(distinctUntilChanged(), pairwise())
            .subscribe(([prev, next]) => {
                switch (next) {
                    case SurveillanceState.Stopped:
                        this.stop(signaliumBureau);
                        break;
                    case SurveillanceState.Paused:
                        this.pauseRecording?.();
                        break;
                    case SurveillanceState.InProgress: {
                        if (prev === SurveillanceState.Paused) {
                            this.resumeRecording?.();
                        } else {
                            this.startRecording(signaliumBureau, (stage, error) => {
                                signaliumBureau.addNotice({
                                    id: this.noticeId,
                                    type: 'glitch',
                                    error,
                                    text: `Something went wrong during the ${stage} stage.`
                                });
                            }, abortSignal);
                        }
                        break;
                    }
                }
            })
    };

    public clearSurveillance = () => {
        this.subscription?.unsubscribe();
        this.subscription = null;
    };

    private stop = (signaliumBureau: SignaliumBureau) => {
        this.isPlaying$.next(false);
        this.stopRecording(signaliumBureau);
    }

    /**
     * Removes characters that are unsafe in file names and paths.
     */
    public static sanitiseName(value: string): string {
        return value.replaceAll(/[.:_\s\\/]/g, "");
    }

    /**
     * Provides the sanitised name with a timestamp formatted according to individuator settings.
     * @example getDownloadFileName() "VoyageLog_Sat13032026092231.webm"
     */
    protected getDownloadFileName = (): string => {
        const timestamp = this.individuator.formatTimestamp(new Date().valueOf(), this.individuator.settings$.value);
        return `${ChronoLens.sanitiseName(this.downloadName$.value + timestamp)}.${this.fileType}`;
    };

    /**
     * Callback to trigger when user starts the screen recording
     */
    public abstract startRecording: (
        signaliumBureau: SignaliumBureau,
        onError: (stage: string, error: Error) => void,
        abortSignal: AbortSignal,
    ) => Promise<void>;

    /**
     * Callback to pause recording (user should be able to resume later).
     */
    public pauseRecording?: () => Promise<void>;

    /**
     * Callback to resume recording.
     */
    public resumeRecording?: () => Promise<void>;

    /**
     * Callback to stop the recorder.
     */
    public abstract stopRecording: (signaliumBureau: SignaliumBureau) => Promise<void>;

    /**
     * Creates a video file with the data recorded by the screen recorder.
     */
    public abstract download: (signaliumBureau: SignaliumBureau) => Promise<void>;

    /**
     * Resets the recorder and any files created on the way completely.
     */
    public abstract destroyRecording: () => void;
}
