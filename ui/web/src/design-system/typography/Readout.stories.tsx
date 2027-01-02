import { appearanceColorOptions, readoutStoryArgs, readoutStoryControls, surfaceVariantOptions } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Readout } from "./Readout";

const meta = preview.meta({
    title: "Design System/Readout",
    component: Readout,
    args: { children: readoutStoryArgs.children, numeric: readoutStoryArgs.numeric },
    argTypes: readoutStoryControls,
});
export default meta;

export const Playground = meta.story({ name: "Playground with Live code editor" });
livePlayground(Playground, { Readout }, meta.input);

export const Gallery = meta.story({
    parameters: { controls: { exclude: ["color", "variant"] } },
    render: (props) => (
        <VariantGallery
            colors={appearanceColorOptions}
            variants={surfaceVariantOptions}
            render={({ color, variant }) => <Readout {...props} color={color} variant={variant} />}
        />
    ),
});
