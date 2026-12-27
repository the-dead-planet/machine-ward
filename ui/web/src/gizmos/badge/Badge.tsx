import { FC } from 'react';
import classNames from 'classnames';
import { badgeDefaults, BadgeProps, getBadgeDimensions, useTheme } from '@ui';
import { Icon } from '../../design-system/icons';
import { HudSurface } from '../../hud/HudSurface';
import styles from './badge.module.css';

interface Props extends BadgeProps {
    icon?: string;
    className?: string;
}

export const Badge: FC<Props> = ({
    icon,
    value,
    color = badgeDefaults.color,
    size = badgeDefaults.size,
    variant = badgeDefaults.variant,
    className,
}) => {
    const theme = useTheme();
    const { diameter, iconSize, text, fontSize, padding } = getBadgeDimensions(theme.sizes.control[size].iconSize, value);
    
    if (!text && !icon) {
        return null;
    }

    return (
        <HudSurface
            as="span"
            color={color}
            size={size}
            variant={variant}
            data-depth={theme.appearancePolicies[variant].effects.depth}
            rectangle
            aria-hidden="true"
            className={classNames(styles.badge, className)}
            style={{ minWidth: diameter, height: diameter, borderRadius: diameter / 2, fontSize, paddingInline: padding }}
        >
            {text || (icon && <Icon src={icon} width={iconSize} height={iconSize} />)}
        </HudSurface>
    );
};
