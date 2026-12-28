import { ColorVariant, SizeVariant, SurfaceVariant } from '../../design-system/model';

export interface BadgeProps {
    value?: string | number;
    color?: ColorVariant;
    size?: SizeVariant;
    variant?: SurfaceVariant;
}

export type ButtonBadge<Icon> = string | number | { icon: Icon; color?: ColorVariant };
