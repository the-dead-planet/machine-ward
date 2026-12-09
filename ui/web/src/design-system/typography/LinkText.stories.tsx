import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { livePlayground } from '../../storybook/livePlayground';
import { appearanceColorOptions, typographyStoryArgs, typographyStoryControls } from '@ui';
import { LinkText } from './LinkText';
import styles from './typography-gallery.module.css';

const { usage: _usage, ...args } = typographyStoryArgs;
const { usage: _usageControl, ...controls } = typographyStoryControls;
const meta = {
    title: 'Design System/LinkText',
    component: LinkText,
    args: {
        ...args,
        href: 'https://openstreetmap.org/copyright',
        children: 'OpenStreetMap copyright',
    },
    argTypes: controls,
} satisfies Meta<typeof LinkText>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
    name: 'Playground with Live code editor',
};
livePlayground(Playground, { LinkText }, meta);

export const Gallery: Story = {
    argTypes: {
        color: {
            table: {
                disable: true,
            },
        },
    },
    render: (props) => (
        <div className={styles.gallery}>
            {appearanceColorOptions.map((color) => <LinkText {...props} key={color} color={color} />)}
        </div>
    ),
};
