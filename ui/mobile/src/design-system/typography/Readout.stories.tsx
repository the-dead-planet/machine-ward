import type { ComponentProps } from "react";
import { appearanceColorOptions, readoutStoryArgs, readoutStoryControls, surfaceVariantOptions } from "@ui";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Readout } from "./Readout";

const story: MobileStoryDefinition<ComponentProps<typeof Readout>> = {
    args: readoutStoryArgs,
    controls: readoutStoryControls,
    galleryEditableControls: ["children", "numeric", "fontType", "tabular", "nowrap"],
    renderPlayground: (props) => <Readout {...props} />,
    renderGallery: (props) => (
        <VariantGallery
            colors={appearanceColorOptions}
            variants={surfaceVariantOptions}
            render={({ color, variant }) => <Readout {...props} color={color} variant={variant} />}
        />
    ),
};

export default story;
