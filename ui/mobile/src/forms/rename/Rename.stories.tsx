import { appearanceColorOptions, RenameProps, renameStoryArgs, renameStoryControls, surfaceVariantOptions } from "@ui";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Rename } from "./Rename";

const story: MobileStoryDefinition<RenameProps> = {
    args: renameStoryArgs,
    controls: renameStoryControls,
    galleryEditableControls: ["name", "noNameLabel", "renameLabel", "inputProps", "disabled"],
    renderPlayground: (args, updateArgs) => <Rename {...args} onRename={(name) => updateArgs({ name })} />,
    renderGallery: (args, updateArgs) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={surfaceVariantOptions}
            render={({ color, variant, size }) => (
                <Rename {...args} color={color} variant={variant} size={size} onRename={(name) => updateArgs({ name })} />
            )}
        />
    ),
};

export default story;
