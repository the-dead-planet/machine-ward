import {
    allColorShades,
    appearanceColorOptions,
    DEFAULT_COLOR,
    DEFAULT_FILL_VARIANT,
    DEFAULT_SIZE,
    fillVariantOptions,
    sizeOptions,
    SizeVariant,
    themeSizes,
} from "../../design-system";
import { StoryControls } from "../../storybook";
import { NumberInputProps } from "./model";

export const numberInputVariantOptions: NonNullable<NumberInputProps["variant"]>[] = [...fillVariantOptions, "ghost"];

export const getCompanionNumberInputWidth = (
    size: SizeVariant = DEFAULT_SIZE,
): number => themeSizes.control[size].fontSize * 5.5;

export const numberInputStoryArgs: Omit<NumberInputProps, "onChange"> = {
    label: "Value",
    value: 42,
    min: 0,
    max: 100,
    step: 1,
    color: DEFAULT_COLOR,
    glyphsShade: undefined,
    highlightColor: undefined,
    highlightGlyphsShade: undefined,
    size: DEFAULT_SIZE,
    variant: DEFAULT_FILL_VARIANT,
    autoSelect: false,
    ariaLabel: undefined,
    unit: "px",
    showStepControls: true,
    highlighted: false,
    disabled: false,
};

export const numberInputStoryControls: StoryControls<NumberInputProps> = {
    label: {
        control: "text",
    },
    value: {
        control: {
            type: "number",
        },
    },
    min: {
        control: {
            type: "number",
        },
    },
    max: {
        control: {
            type: "number",
        },
    },
    step: {
        control: {
            type: "number",
        },
    },
    stepControlGap: {
        control: {
            type: "number",
            min: 0,
        },
    },
    stepControlIconSize: {
        control: {
            type: "number",
            min: 1,
        },
    },
    stepControlMinHeight: {
        control: {
            type: "number",
            min: 0,
        },
    },
    color: {
        control: "select",
        options: appearanceColorOptions,
    },
    glyphsShade: {
        control: "select",
        options: ["Default", ...allColorShades],
        mapping: {
            Default: undefined,
        },
    },
    highlightColor: {
        control: "select",
        options: ["Default", ...appearanceColorOptions],
        mapping: {
            Default: undefined,
        },
    },
    highlightGlyphsShade: {
        control: "select",
        options: ["Default", ...allColorShades],
        mapping: {
            Default: undefined,
        },
    },
    size: {
        control: "select",
        options: sizeOptions,
    },
    variant: {
        control: "select",
        options: numberInputVariantOptions,
    },
    autoSelect: {
        control: "boolean",
    },
    commitOnBlur: {
        control: "boolean",
    },
    fitContent: {
        control: "boolean",
    },
    clampToBounds: {
        control: "boolean",
    },
    ariaLabel: {
        control: "text",
    },
    unit: {
        control: "text",
    },
    showStepControls: {
        control: "boolean",
    },
    stepTooltips: {
        control: "object",
    },
    textAlign: {
        control: "select",
        options: [undefined, "left", "right"],
    },
    highlighted: {
        control: "boolean",
    },
    disabled: {
        control: "boolean",
    },
};
