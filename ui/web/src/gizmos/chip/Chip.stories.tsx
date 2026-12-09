import type { Meta, StoryObj } from "storybook-react-rsbuild";
import { livePlayground } from "../../storybook/livePlayground";
import {
    appearanceColorOptions,
    chipStoryArgs,
    chipStoryControls,
    Icons,
    surfaceVariantOptions,
} from "@ui";
import { Chip } from "./Chip";
import { VariantGallery } from "../../storybook/VariantGallery";

const meta = {
    title: "Gizmos/Chip",
    component: Chip,
    args: {
        ...chipStoryArgs,
        icon: Icons.NounProject.UnderConstruction,
    },
    argTypes: {
        ...chipStoryControls,
        icon: {
            control: "select",
            options: ["None", "Construction"],
            mapping: {
                None: undefined,
                Construction: Icons.NounProject.UnderConstruction,
            },
        },
    },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
    name: "Playground with Live code editor",
};
livePlayground(Playground, { Chip }, meta);

export const Gallery: Story = {
    argTypes: {
        color: { table: { disable: true } },
        variant: { table: { disable: true } },
    },
    render: (args) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={surfaceVariantOptions}
            render={({ color, size, variant }) => (
                <Chip {...args} color={color} size={size} variant={variant} />
            )}
        />
    ),
};
