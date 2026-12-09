import { livePlayground } from "../../storybook/livePlayground";
import { useArgs } from "storybook/preview-api";
import {
    appearanceColorOptions,
    fillVariantOptions,
    textInputStoryArgs,
    textInputStoryControls,
} from "@ui";
import { VariantGallery } from "../../storybook/VariantGallery";
import preview from "../../../.storybook/preview";
import { TextInput } from "./TextInput";

const meta = preview.meta({
    title: "Forms/TextInput",
    component: TextInput,
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return (
                <Story
                    args={{
                        ...context.args,
                        onChange: (value: string) => updateArgs({ value }),
                    }}
                />
            );
        },
    ],
    args: {
        ...textInputStoryArgs,
        onChange: () => {},
    },
    argTypes: {
        ...textInputStoryControls,
        onChange: { control: false },
    },
});

export const Playground = meta.story({
    name: "Playground with Live code editor",
});

livePlayground(Playground, { TextInput }, meta.input);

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
            render={({ color, variant, size }) => (
                <TextInput
                    {...args}
                    color={color}
                    variant={variant}
                    size={size}
                />
            )}
        />
    ),
});
