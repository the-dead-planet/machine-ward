import { appearanceColorOptions, DiamondProps, diamondDefaults, diamondStates, diamondStoryControls } from "@ui";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Diamond } from "./Diamond";

const story: MobileStoryDefinition<DiamondProps> = {
    args: diamondDefaults,
    controls: diamondStoryControls,
    renderPlayground: (args) => <Diamond {...args} />,
    renderGallery: () => (
        <VariantGallery
            colors={appearanceColorOptions}
            variants={diamondStates}
            render={({ color, size, variant }) => (
                <Diamond
                    color={color}
                    size={size}
                    state={variant}
                />
            )}
        />
    ),
};

export default story;
