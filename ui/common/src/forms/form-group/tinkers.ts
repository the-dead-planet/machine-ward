import {
    appearanceColorOptions,
    cornerOptions,
    DEFAULT_COLOR,
    DEFAULT_CORNERS,
    DEFAULT_FILL_VARIANT,
    DEFAULT_GLYPH_CORNERS,
    DEFAULT_SIZE,
    fillVariantOptions,
    sizeOptions,
} from "../../design-system";
import { StoryControls } from "../../storybook";
import { CheckboxGroupProps, FormGroupProps, RadioGroupProps } from "./model";

const formGroupStoryArgs = {
    color: DEFAULT_COLOR,
    size: DEFAULT_SIZE,
    variant: DEFAULT_FILL_VARIANT,
    disabled: false,
};

const formGroupStoryControls: StoryControls<FormGroupProps<string>> = {
    label: { control: "text" },
    color: { control: "select", options: appearanceColorOptions },
    size: { control: "select", options: sizeOptions },
    variant: { control: "select", options: fillVariantOptions },
    corners: { control: "select", options: cornerOptions },
    disabled: { control: "boolean" },
};

export const radioGroupStoryArgs: Omit<RadioGroupProps<string>, "onChange"> = {
    ...formGroupStoryArgs,
    label: "Route import",
    corners: DEFAULT_GLYPH_CORNERS,
    options: [
        { value: "stitch", label: "Stitch tracks" },
        { value: "replace", label: "Replace route" },
        { value: "new", label: "Start a new route", disabled: true },
    ],
    value: "stitch",
};

export const radioGroupStoryControls: StoryControls<RadioGroupProps<string>> = {
    ...formGroupStoryControls,
    value: { control: "select", options: ["stitch", "replace"] },
};

export const checkboxGroupStoryArgs: Omit<CheckboxGroupProps<string>, "onChange"> = {
    ...formGroupStoryArgs,
    label: "Route overlays",
    corners: DEFAULT_CORNERS,
    options: [
        { value: "photos", label: "Photos" },
        { value: "timing", label: "Timing" },
    ],
    value: ["photos"],
};

export const checkboxGroupStoryControls: StoryControls<CheckboxGroupProps<string>> = {
    ...formGroupStoryControls,
    value: { control: "object" },
};
