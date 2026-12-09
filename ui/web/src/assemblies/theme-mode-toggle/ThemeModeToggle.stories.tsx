import preview from '../../../.storybook/preview';
import { livePlayground } from '../../storybook/livePlayground';
import { ThemeModeToggle } from './ThemeModeToggle';

const meta = preview.meta({
    title: 'Assemblies/Theme Mode Toggle',
    component: ThemeModeToggle,
    args: {
        lightModeTooltip: 'Switch to light mode',
        darkModeTooltip: 'Switch to dark mode',
        onToggle: () => undefined,
    },
    argTypes: {
        onToggle: { control: false },
    },
});

export default meta;

export const Playground = meta.story({});

livePlayground(Playground, { ThemeModeToggle }, meta.input);

export const Gallery = meta.story({});
