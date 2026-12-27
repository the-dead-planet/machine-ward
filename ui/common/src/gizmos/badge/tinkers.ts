import { appearanceColorOptions, DEFAULT_COLOR, DEFAULT_SIZE, sizeOptions, surfaceVariantOptions } from '../../design-system';
import { StoryControls } from '../../storybook';
import { BadgeProps, ButtonBadge } from './model';

export const badgeDefaults = {
    color: DEFAULT_COLOR,
    size: DEFAULT_SIZE,
    variant: 'fill',
} satisfies BadgeProps;

export const getButtonBadgeProps = <Icon>(badge: ButtonBadge<Icon>) =>
    typeof badge === 'object' ? badge : { value: badge };

export const getBadgeDimensions = (controlIconSize: number, value?: string | number) => {
    const diameter = controlIconSize - 4;
    const text = value === undefined ? '' : String(value);
    return {
        diameter,
        iconSize: diameter - 2,
        text,
        fontSize: Math.round(diameter * 0.7),
        padding: text.length > 1 ? Math.ceil(diameter / 5) : 0,
    };
};

export const badgeStoryArgs: BadgeProps = { ...badgeDefaults };

export const badgeStoryControls: StoryControls<BadgeProps> = {
    value: { control: 'text' },
    color: { control: 'select', options: appearanceColorOptions },
    size: { control: 'select', options: sizeOptions },
    variant: { control: 'select', options: surfaceVariantOptions },
};
