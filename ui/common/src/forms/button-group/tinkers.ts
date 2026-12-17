import { appearanceColorOptions, DEFAULT_COLOR, DEFAULT_SIZE, SizeVariant, sizeOptions } from "../../design-system";
import { buttonCorners } from "../../gizmos/button/tinkers";
import { StoryControls } from "../../storybook";
import { ButtonGroupProps, ButtonGroupVariant } from "./model";

export const DEFAULT_BUTTON_GROUP_VARIANT: ButtonGroupVariant = "fill-inverse";
export const buttonGroupVariants: readonly ButtonGroupVariant[] = ["fill-inverse", "fill-translucent", "outline", "inset"];
export const buttonGroupPadding: Readonly<Record<SizeVariant, number>> = {
    xs: 1,
    sm: 2,
    md: 3,
    lg: 4,
};

export const buttonGroupStoryArgs = {
    color: DEFAULT_COLOR,
    size: DEFAULT_SIZE,
    variant: DEFAULT_BUTTON_GROUP_VARIANT,
    corners: "square" as const,
    disabled: false,
    iconOnly: false,
};

export const buttonGroupStoryControls: StoryControls<ButtonGroupProps<string, unknown>> = {
    label: { control: "text" },
    color: { control: "select", options: appearanceColorOptions },
    size: { control: "select", options: sizeOptions },
    variant: { control: "select", options: buttonGroupVariants },
    corners: { control: "select", options: buttonCorners },
    disabled: { control: "boolean" },
    iconOnly: { control: "boolean" },
};

export const toggleButtonGroupValue = <Value extends string>(selected: readonly Value[], value: Value): Value[] =>
    selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
