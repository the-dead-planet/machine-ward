import { makeLiveEditStory } from 'storybook-addon-code-editor';
import preview from '../../../.storybook/preview';
import { Text } from '../../design-system/typography';
import { Button } from '../../gizmos/button';
import { exampleSource } from '../../storybook/exampleSource';
import { Transition } from './Transition';
import SlideExample from './Transition.example';
import example from './Transition.example.tsx?raw';

const meta = preview.meta({
    title: 'Motion/Transition',
    component: Transition,
});

export default meta;

export const Slide = meta.story({ render: SlideExample });

makeLiveEditStory(Slide, {
    availableImports: { '@web-ui': { Button, Text, Transition } },
    code: exampleSource(example),
});
