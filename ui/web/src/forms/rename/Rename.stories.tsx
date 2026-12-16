import { useArgs } from "storybook/preview-api";
import { expect } from "storybook/test";
import { appearanceColorOptions, renameStoryArgs, renameStoryControls, surfaceVariantOptions } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Rename } from "./Rename";

const meta = preview.meta({
    component: Rename,
    args: renameStoryArgs,
    argTypes: renameStoryControls,
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return <Story args={{ ...context.args, onRename: (name: string) => updateArgs({ name }) }} />;
        },
    ],
});

export const Playground = meta.story({
    name: "Playground with Live code editor",
    args: {
        inputProps: {
            variant: "fill-translucent",
        },
    },
    play: async ({ args, canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Rename" }));
        const editor = canvas.getByRole("textbox", { name: "Rename" });
        if (args.inputProps?.variant) {
            await expect(editor.closest("[data-appearance-variant]")).toHaveAttribute("data-appearance-variant", args.inputProps.variant);
        }
        await userEvent.clear(editor);
        await userEvent.type(editor, "Morning walk{Enter}");
        await expect(canvas.getByText("Morning walk")).toBeVisible();
    },
});

livePlayground(Playground, { Rename }, meta.input);

export const Gallery = meta.story({
    render: (args) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={surfaceVariantOptions}
            render={({ color, variant, size }) => <Rename {...args} color={color} variant={variant} size={size} />}
        />
    ),
});
