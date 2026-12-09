import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { livePlayground } from '../../storybook/livePlayground';
import { useArgs } from 'storybook/preview-api';
import {
    appearanceColorOptions,
    fillVariantOptions,
    toggleSwitchOrientations,
    toggleSwitchStoryArgs,
    toggleSwitchStoryControls,
} from '@ui';
import { VariantGallery } from '../../storybook/VariantGallery';
import { ToggleSwitch } from './ToggleSwitch';

const meta = {
    title: 'Forms/ToggleSwitch',
    component: ToggleSwitch,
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
        ...toggleSwitchStoryArgs,
        onChange: () => {},
    },
    argTypes: {
        ...toggleSwitchStoryControls,
        onChange: { control: false },
    },
} satisfies Meta<typeof ToggleSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
    name: 'Playground with Live code editor',
};

livePlayground(Playground, { ToggleSwitch }, meta);

export const Gallery: Story = {
    argTypes: {
        color: { table: { disable: true } },
        orientation: { table: { disable: true } },
        variant: { table: { disable: true } },
    },
    render: (args) => (
        <div style={{ display: 'grid', gap: 40 }}>
            {toggleSwitchOrientations.map((orientation) => (
                <section key={orientation}>
                    <h2>{orientation}</h2>
                    <VariantGallery
                        size={args.size}
                        colors={appearanceColorOptions}
                        variants={fillVariantOptions}
                        render={({ color, size, variant }) => (
                            <ToggleSwitch
                                {...args}
                                color={color}
                                orientation={orientation}
                                size={size}
                                variant={variant}
                                title={`Color: ${color}`}
                            />
                        )}
                    />
                </section>
            ))}
        </div>
    ),
};
