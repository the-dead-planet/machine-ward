import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { appearanceColorOptions, badgeStoryArgs, badgeStoryControls, Icons, surfaceVariantOptions } from '@ui';
import { livePlayground } from '../../storybook/livePlayground';
import { VariantGallery } from '../../storybook/VariantGallery';
import { Badge } from './Badge';

const meta = {
    title: 'Gizmos/Badge',
    component: Badge,
    args: { ...badgeStoryArgs, icon: Icons.NounProject.Link },
    argTypes: {
        ...badgeStoryControls,
        icon: {
            control: 'select',
            options: ['Link', 'Construction'],
            mapping: {
                Link: Icons.NounProject.Link,
                Construction: Icons.NounProject.UnderConstruction,
            },
        },
    },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
    name: 'Playground with Live code editor',
};
livePlayground(Playground, { Badge }, meta);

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
            render={({ color, size, variant }) => <Badge {...args} color={color} size={size} variant={variant} />}
        />
    ),
};
