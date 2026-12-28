import { ComponentProps } from 'react';
import { appearanceColorOptions, badgeStoryArgs, badgeStoryControls, Icons, surfaceVariantOptions } from '@ui';
import { VariantGallery } from '../../storybook/VariantGallery';
import { MobileStoryDefinition } from '../../storybook/model';
import { Badge } from './Badge';

const story: MobileStoryDefinition<ComponentProps<typeof Badge>> = {
    args: { ...badgeStoryArgs, icon: Icons.NounProject.Link },
    controls: {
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
    galleryEditableControls: ['icon', 'value'],
    renderPlayground: (args) => <Badge {...args} />,
    renderGallery: (args) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={surfaceVariantOptions}
            render={({ color, size, variant }) => <Badge {...args} color={color} size={size} variant={variant} />}
        />
    ),
};
export default story;
