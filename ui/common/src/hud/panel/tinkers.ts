import {
    DEFAULT_ELEVATION,
    elevationLevelOptions,
    fillVariantOptions,
} from "../../design-system/tinkers";
import { Theme } from "../../design-system/theme/theme";
import { StoryControls } from "../../storybook/model";
import { hudSurfaceStoryArgs, hudSurfaceStoryControls } from "../tinkers";
import { PanelProps } from "./model";

export const panelVariants: readonly NonNullable<PanelProps["variant"]>[] = [...fillVariantOptions, "inset"];

export const panelStoryArgs: PanelProps = {
    ...hudSurfaceStoryArgs,
    elevation: DEFAULT_ELEVATION,
};

export const panelStoryControls: StoryControls<PanelProps> = {
    ...hudSurfaceStoryControls,
    variant: {
        control: "select",
        options: panelVariants,
    },
    borderWidth: {
        control: { type: "range", min: 0, max: 8, step: 1 },
    },
    elevation: {
        control: "select",
        options: elevationLevelOptions,
    },
    elevationLayer: {
        control: "select",
        options: [undefined, ...Object.keys(Theme.layers)],
    },
};
