import { useArgs } from "storybook/preview-api";
import { expect } from "storybook/test";
import { appearanceColorOptions, cornerOptions, fillVariantOptions, radioGroupStoryArgs, radioGroupStoryControls } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { RadioGroup } from "./RadioGroup";

const meta = preview.meta({
    title: "Forms/RadioGroup",
    component: RadioGroup,
    args: { ...radioGroupStoryArgs, onChange: () => {} },
    argTypes: { ...radioGroupStoryControls, onChange: { control: false } },
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return <Story args={{ ...context.args, onChange: (value: string) => updateArgs({ value }) }} />;
        },
    ],
});

export const Playground = meta.story({
    name: "Playground with Live code editor",
    play: async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("radiogroup", { name: "Route import" })).toBeVisible();
        const stitch = canvas.getByRole("radio", { name: "Stitch tracks" });
        const replace = canvas.getByRole("radio", { name: "Replace route" });
        await expect(canvas.getByRole("radio", { name: "Start a new route" })).toBeDisabled();
        await userEvent.click(replace);
        await expect(replace).toBeChecked();
        await expect(stitch).not.toBeChecked();
        await userEvent.click(stitch);
    },
});

livePlayground(Playground, { RadioGroup }, meta.input);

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
                        render={(appearance) => <RadioGroup {...args} {...appearance} corners={corners} />}
                    />
                </section>
            ))}
        </>
    ),
});
