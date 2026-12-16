import { DEFAULT_COLOR, DEFAULT_SIZE, DEFAULT_SURFACE_VARIANT } from "../../design-system";
import { buttonStoryControls } from "../../gizmos/button";
import { StoryControls } from "../../storybook";
import { RenameProps } from "./model";

export const renameStoryArgs: RenameProps = {
    name: "Evening walk",
    noNameLabel: "Untitled",
    renameLabel: "Rename",
    color: DEFAULT_COLOR,
    variant: DEFAULT_SURFACE_VARIANT,
    size: DEFAULT_SIZE,
    disabled: false,
};

export const renameStoryControls: StoryControls<RenameProps> = {
    name: { control: "text" },
    noNameLabel: { control: "text" },
    renameLabel: { control: "text" },
    inputProps: { control: "object" },
    color: buttonStoryControls.color,
    variant: buttonStoryControls.variant,
    size: buttonStoryControls.size,
    disabled: buttonStoryControls.disabled,
};
