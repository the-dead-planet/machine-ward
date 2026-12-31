import { appearanceColorOptions, DEFAULT_COLOR, DEFAULT_SIZE, sizeOptions } from "../../design-system";
import type { StoryControls } from "../../storybook";
import type { DiamondProps, DiamondState } from "./model";

export const diamondStates: DiamondState[] = ["default", "hovered", "selected", "dragging", "insertion", "disabled"];
export const diamondDefaults: Required<DiamondProps> = { size: DEFAULT_SIZE, color: DEFAULT_COLOR, state: "default" };
export const diamondTransitionMs = 120;
export const diamondStoryControls: StoryControls<DiamondProps> = {
    size: { control: "select", options: sizeOptions },
    color: { control: "select", options: appearanceColorOptions },
    state: { control: "select", options: diamondStates },
};
