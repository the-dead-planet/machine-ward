import { useArgs } from "storybook/preview-api";
import { expect } from "storybook/test";
import { appearanceColorOptions, buttonCorners, buttonGroupStoryArgs, buttonGroupStoryControls, buttonGroupVariants, Icons } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { RadioButtonGroup } from "./RadioButtonGroup";

const meta = preview.meta({
    title: "Forms/RadioButtonGroup",
    component: RadioButtonGroup,
    args: {
        ...buttonGroupStoryArgs,
        label: "Playback pacing",
        options: [
            { value: "constant", label: "Constant", icon: Icons.NounProject.ChartLineConstant, tooltip: "Play at a constant speed" },
            { value: "timeline", label: "Timeline", icon: Icons.NounProject.ChartLineVariable, tooltip: "Follow recorded timing" },
        ],
        value: "constant",
        onChange: () => {},
    },
    argTypes: {
        ...buttonGroupStoryControls,
        value: { control: "select", options: ["constant", "timeline"] },
        onChange: { control: false },
    },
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
        const constant = canvas.getByRole("radio", { name: "Constant" });
        const timeline = canvas.getByRole("radio", { name: "Timeline" });
        await userEvent.tab();
        await expect(constant).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(timeline).toHaveFocus();
        await expect(timeline).toBeChecked();
        await expect(constant).not.toBeChecked();
    },
});

livePlayground(Playground, { RadioButtonGroup }, meta.input);

export const Gallery = meta.story({
    argTypes: {
        color: { table: { disable: true } },
        variant: { table: { disable: true } },
        corners: { table: { disable: true } },
    },
    render: (args) => (
        <>
            {buttonCorners.map((corners) => (
                <section key={corners}>
                    <h2>{corners}</h2>
                    <VariantGallery
                        size={args.size}
                        colors={appearanceColorOptions}
                        variants={buttonGroupVariants}
                        render={(appearance) => <RadioButtonGroup {...args} {...appearance} corners={corners} />}
                    />
                </section>
            ))}
        </>
    ),
});
