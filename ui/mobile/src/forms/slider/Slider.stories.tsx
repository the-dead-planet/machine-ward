import { ComponentProps } from "react";
import { StyleSheet } from "react-native";
import {
    appearanceColorOptions,
    fillVariantOptions,
    sliderStoryArgs,
    sliderStoryControls,
} from "@ui";
import { Slider } from "./Slider";
import { VariantGallery } from "../../storybook/VariantGallery";
import { MobileStoryDefinition } from "../../storybook/model";

const styles = StyleSheet.create({
    horizontalPreview: {
        alignSelf: "stretch",
    },
});

const story: MobileStoryDefinition<ComponentProps<typeof Slider>> = {
    args: sliderStoryArgs,
    controls: sliderStoryControls,
    galleryEditableControls: [
        "value",
        "ranges",
        "min",
        "max",
        "step",
        "label",
        "highlightColor",
        "glyphsShade",
        "highlightGlyphsShade",
        "activeGlow",
        "highlighted",
        "disabled",
        "orientation",
        "showNumberInput",
        "numberInputProps",
        "showStepControls",
        "stepControlsProps",
    ],
    renderPlayground: (args, updateArgs) => (
        <Slider
            {...args}
            style={args.orientation === "vertical" ? undefined : styles.horizontalPreview}
            onChange={(value) => updateArgs({ value })}
        />
    ),
    renderGallery: (args, updateArgs) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={fillVariantOptions}
            render={({ color, size, variant }) => (
                <Slider
                    {...args}
                    onChange={(value) => updateArgs({ value })}
                    color={color}
                    size={size}
                    variant={variant}
                />
            )}
        />
    ),
};

export default story;
