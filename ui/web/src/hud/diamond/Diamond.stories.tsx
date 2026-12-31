import { appearanceColorOptions, diamondDefaults, diamondStates, diamondStoryControls } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Diamond } from "./Diamond";

const meta = preview.meta({
    title: "Hud/Diamond",
    component: Diamond,
    args: {
        size: diamondDefaults.size,
        color: diamondDefaults.color,
        state: diamondDefaults.state,
    },
    argTypes: diamondStoryControls,
});
export default meta;

export const Playground = meta.story({ name: "Playground with Live code editor" });
livePlayground(Playground, { Diamond }, meta.input);

export const Gallery = meta.story({
    parameters: { controls: { exclude: ["color", "state"] } },
    render: ({ size }) => (
        <VariantGallery
            size={size}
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
});
