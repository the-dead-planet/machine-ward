import type { Meta, StoryObj } from "storybook-react-rsbuild";
import { livePlayground } from "../../storybook/livePlayground";
import { useArgs } from "storybook/preview-api";
import {
    appearanceColorOptions,
    buttonCorners,
    radioStoryArgs,
    radioStoryControls,
    fillVariantOptions,
} from "@ui";
import { VariantGallery } from "../../storybook/VariantGallery";
import { Radio } from "./Radio";

const meta = {
    title: "Forms/Radio",
    component: Radio,
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return (
                <Story
                    args={{
                        ...context.args,
                        onChange: (checked: boolean) => updateArgs({ checked }),
                    }}
                />
            );
        },
    ],
    args: {
        ...radioStoryArgs,
        onChange: () => {},
    },
    argTypes: {
        ...radioStoryControls,
        onChange: { control: false },
    },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
    name: "Playground with Live code editor",
};

livePlayground(Playground, { Radio }, meta);

export const Gallery: Story = {
    argTypes: {
        color: { table: { disable: true } },
        variant: { table: { disable: true } },
        corners: { table: { disable: true } },
        children: { table: { disable: true } },
    },
    render: (args) => (
        <>
            {buttonCorners.map((corners) => (
                <section key={corners}>
                    <h2>{corners}</h2>
                    <VariantGallery
                        size={args.size}
                        colors={appearanceColorOptions}
                        variants={fillVariantOptions}
                        render={({ color, variant, size }) => (
                            <Radio
                                {...args}
                                color={color}
                                variant={variant}
                                size={size}
                                corners={corners}
                            >
                                {color}
                            </Radio>
                        )}
                    />
                </section>
            ))}
        </>
    ),
};
