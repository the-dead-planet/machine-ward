import { Animatrix } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { DesignSystemColor } from "@the-dead-planet/machine-ward-ui-common";

export const CAMERA_CONTROL_SIZE = "xs";
export const CAMERA_ROLL_ENABLED = false;

export const cameraAxes = ["cameraBearing", "cameraPitch", "cameraRoll"] as const;
export type CameraAxis = typeof cameraAxes[number];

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

