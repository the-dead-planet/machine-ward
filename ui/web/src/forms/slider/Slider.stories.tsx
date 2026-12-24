import { expect, waitFor } from "storybook/test";
import { livePlayground } from "../../storybook/livePlayground";
import { useArgs } from "storybook/preview-api";
import { ComponentProps, useState } from "react";
import {
    appearanceColorOptions,
    fillVariantOptions,
    sliderStoryArgs,
    sliderStoryControls,
} from "@ui";
import preview from "../../../.storybook/preview";
import { Slider } from "./Slider";
import { VariantGallery } from "../../storybook/VariantGallery";

const StorySlider = (props: ComponentProps<typeof Slider>) => {
    const [value, setValue] = useState(props.value);
    const [previousValue, setPreviousValue] = useState(props.value);
    if (previousValue !== props.value) {
        setPreviousValue(props.value);
        setValue(props.value);
    }
    return (
        <Slider
            {...props}
            value={value}
            onChange={(nextValue) => {
                setValue(nextValue);
                props.onChange?.(nextValue);
            }}
        />
    );
};

const meta = preview.meta({
    title: "Forms/Slider",
    component: Slider,
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return <Story args={{ ...context.args, onChange: (value: number) => updateArgs({ value }) }} />;
        },
    ],
    args: sliderStoryArgs,
    argTypes: {
        ...sliderStoryControls,
        onChange: { control: false },
    },
});

export const Playground = meta.story({
    name: "Playground with Live code editor",
});

livePlayground(Playground, { Slider: StorySlider }, meta.input);

export const Gallery = meta.story({
    argTypes: {
        color: { table: { disable: true } },
        variant: { table: { disable: true } },
    },
    render: (args) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={fillVariantOptions}
            render={({ color, size, variant }) => (
                <StorySlider
                    {...args}
                    color={color}
                    size={size}
                    variant={variant}
                />
            )}
        />
    ),
});

export const Vertical = meta.story({
    args: {
        label: "Tilt",
        orientation: "vertical",
        showStepControls: true,
        showNumberInput: true,
        numberInputProps: { variant: "ghost" },
    },
    play: async ({ canvas, userEvent, args }) => {
        const slider = canvas.getByRole("slider", { name: "Tilt" });
        const number = canvas.getByRole("spinbutton", { name: "Tilt (#)" });
        await expect(slider).toHaveAttribute("aria-orientation", "vertical");
        await userEvent.click(canvas.getByRole("button", { name: "Tilt (+)" }));
        await waitFor(() => expect(number).toHaveValue(args.value + 1));
        await userEvent.click(canvas.getByRole("button", { name: "Tilt (−)" }));
        await waitFor(() => expect(number).toHaveValue(args.value));
    },
});
