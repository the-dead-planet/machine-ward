import { Animatrix } from "../animatrix";
import type { DesignSystemColor } from "@ui";

export const CAMERA_CONTROL_SIZE = "xs";

export const cameraAxes = ["cameraBearing", "cameraPitch", "cameraRoll"] as const;
export type CameraAxis = typeof cameraAxes[number];
export const enabledCameraAxes: readonly CameraAxis[] = ["cameraBearing", "cameraPitch"];

export const effectiveRoll = (roll: number) => enabledCameraAxes.includes("cameraRoll") ? roll : 0;

export const cameraAxisRanges = {
    cameraBearing: Animatrix.cameraBearingRange,
    cameraPitch: Animatrix.cameraPitchRange,
    cameraRoll: Animatrix.cameraRollRange,
};

export const cameraAxisColors: {
    cameraBearing: DesignSystemColor;
    cameraPitch: DesignSystemColor;
    cameraRoll: DesignSystemColor;
} = {
    cameraBearing: "primary",
    cameraPitch: "secondary",
    cameraRoll: "tertiary",
};
