import type { FrameRate } from "@apparatus";
import { themeSizes, type Option } from "@ui";

export const PLAYBACK_CONTROL_SIZE = "sm";
export const PLAYBACK_CONTROL_ROW_HEIGHT = themeSizes.control[PLAYBACK_CONTROL_SIZE].height;

export const playbackStepControlLayout = {
    stepControlGap: 0,
    stepControlIconSize: 10,
    stepControlMinHeight: PLAYBACK_CONTROL_ROW_HEIGHT / 2,
};

export const recordingFrameRateOptions: Option<FrameRate>[] = [
    { value: 30, label: "30 FPS" },
    { value: 60, label: "60 FPS" },
];
