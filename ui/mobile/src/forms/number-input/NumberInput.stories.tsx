import { useState } from "react";
import { View } from "react-native";
import {
    appearanceColorOptions,
    Icons,
    numberInputVariantOptions,
    numberInputStoryArgs,
    numberInputStoryControls,
    NumberInputProps,
} from "@ui";
import { Icon } from "../../design-system/icons";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { NumberInput } from "./NumberInput";

const StoryNumberInput = (args: NumberInputProps) => {
    const [value, setValue] = useState(args.value);

    return <NumberInput {...args} value={value} onChange={setValue} />;
};

const story: MobileStoryDefinition<NumberInputProps> = {
    args: {
        ...numberInputStoryArgs,
        onChange: () => {},
    },
    controls: numberInputStoryControls,
    galleryEditableControls: [
        "glyphsShade",
        "highlightColor",
        "highlightGlyphsShade",
        "highlighted",
        "disabled",
        "autoSelect",
        "showStepControls",
        "unit",
    ],
    renderPlayground: (args) => (
        <View style={{ width: 240 }}>
            <StoryNumberInput key={String(args.value)} {...args} />
        </View>
    ),
    renderGallery: (args) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={numberInputVariantOptions}
            render={({ color, variant, size }) => (
                <StoryNumberInput
                    key={`${String(args.value)}-${color}-${variant}-${size}`}
                    {...args}
                    color={color}
                    highlightColor={args.highlightColor}
                    variant={variant}
                    size={size}
                    prepend={<Icon icon={Icons.NounProject.Speed} size={size} color={color} />}
                    ariaLabel={`${color} ${variant} ${size}`}
                />
            )}
        />
    ),
};

export default story;
