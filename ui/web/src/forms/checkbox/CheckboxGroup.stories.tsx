import { useArgs } from "storybook/preview-api";
import { expect } from "storybook/test";
import { appearanceColorOptions, checkboxGroupStoryArgs, checkboxGroupStoryControls, cornerOptions, fillVariantOptions } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { CheckboxGroup } from "./CheckboxGroup";

const meta = preview.meta({
    title: "Forms/CheckboxGroup",
    component: CheckboxGroup,
    args: { ...checkboxGroupStoryArgs, onChange: () => {} },
    argTypes: { ...checkboxGroupStoryControls, onChange: { control: false } },
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return <Story args={{ ...context.args, onChange: (value: string[]) => updateArgs({ value }) }} />;
        },
    ],
});

export const Playground = meta.story({
    name: "Playground with Live code editor",
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("group", { name: "Route overlays" })).toBeVisible();
        const photos = canvas.getByRole("checkbox", { name: "Photos" });
        const timing = canvas.getByRole("checkbox", { name: "Timing" });
        await userEvent.click(timing);
        await expect(photos).toBeChecked();
        await expect(timing).toBeChecked();
        await userEvent.click(photos);
        await expect(photos).not.toBeChecked();
        await expect(timing).toBeChecked();
        await userEvent.click(timing);
        await userEvent.click(photos);
    },
});

livePlayground(Playground, { CheckboxGroup }, meta.input);

export const Gallery = meta.story({
    argTypes: {
        color: { table: { disable: true } },
        variant: { table: { disable: true } },
        corners: { table: { disable: true } },
    },
    render: (args) => (
        <>
            {cornerOptions.map((corners) => (
                <section key={corners}>
                    <h2>{corners}</h2>
                    <VariantGallery
                        size={args.size}
                        colors={appearanceColorOptions}
                        variants={fillVariantOptions}
                        render={(appearance) => <CheckboxGroup {...args} {...appearance} corners={corners} />}
                    />
                </section>
            ))}
        </>
    ),
});
