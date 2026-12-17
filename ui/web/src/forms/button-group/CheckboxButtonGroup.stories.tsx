import { useArgs } from "storybook/preview-api";
import { expect } from "storybook/test";
import { appearanceColorOptions, buttonCorners, buttonGroupStoryArgs, buttonGroupStoryControls, buttonGroupVariants, Icons } from "@ui";
import preview from "../../../.storybook/preview";
import { livePlayground } from "../../storybook/livePlayground";
import { VariantGallery } from "../../storybook/VariantGallery";
import { CheckboxButtonGroup } from "./CheckboxButtonGroup";

const meta = preview.meta({
    title: "Forms/CheckboxButtonGroup",
    component: CheckboxButtonGroup,
    args: {
        ...buttonGroupStoryArgs,
        label: "Route overlays",
        options: [
            { value: "photos", label: "Photos", icon: Icons.NounProject.ImageMarker, tooltip: "Show route photos" },
            { value: "timing", label: "Timing", icon: Icons.NounProject.RouteTime, tooltip: "Show route timing" },
        ],
        value: ["photos"],
        onChange: () => {},
    },
    argTypes: {
        ...buttonGroupStoryControls,
        value: { control: "object" },
        onChange: { control: false },
    },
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
        const photos = canvas.getByRole("checkbox", { name: "Photos" });
        const timing = canvas.getByRole("checkbox", { name: "Timing" });
        await userEvent.click(timing);
        await expect(photos).toBeChecked();
        await expect(timing).toBeChecked();
        await userEvent.click(photos);
        await expect(photos).not.toBeChecked();
        await expect(timing).toBeChecked();
    },
});

livePlayground(Playground, { CheckboxButtonGroup }, meta.input);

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
                        render={(appearance) => <CheckboxButtonGroup {...args} {...appearance} corners={corners} />}
                    />
                </section>
            ))}
        </>
    ),
});
