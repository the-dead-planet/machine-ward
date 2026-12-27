import { ComponentType, FC } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SvgProps } from 'react-native-svg';
import { badgeDefaults, BadgeProps, getBadgeDimensions, useTheme } from '@ui';
import { Icon } from '../../design-system/icons';
import { Text } from '../../design-system/typography';

const styles = StyleSheet.create({
    badge: {
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
});

interface Props extends BadgeProps {
    icon?: ComponentType<SvgProps>;
    style?: StyleProp<ViewStyle>;
}

export const Badge: FC<Props> = ({
    icon,
    value,
    color = badgeDefaults.color,
    size = badgeDefaults.size,
    variant = badgeDefaults.variant,
    style,
}) => {
    const theme = useTheme();
    const { diameter, iconSize, text, fontSize, padding } = getBadgeDimensions(theme.sizes.control[size].iconSize, value);

    if (!text && !icon) {
        return null;
    }

    const appearance = theme.resolveAppearance(variant, color);

    return (
        <View
            accessible={false}
            pointerEvents="none"
            style={[styles.badge, {
                minWidth: diameter,
                paddingHorizontal: padding,
                height: diameter,
                borderRadius: diameter / 2,
                backgroundColor: appearance.surface,
                borderColor: appearance.border.color,
                borderWidth: appearance.border.width,
                boxShadow: appearance.effects.depth === 'inset'
                    ? `3px 3px 4px ${appearance.effects.inset.shadow} inset, -2px -2px 4px ${appearance.effects.inset.highlight} inset`
                    : undefined,
            }, style]}
        >
            {text ? (
                <Text tabular numberOfLines={1} style={{ color: appearance.glyphs, fontSize, lineHeight: fontSize }}>
                    {text}
                </Text>
            ) : icon && <Icon icon={icon} width={iconSize} height={iconSize} color={appearance.glyphs} />}
        </View>
    );
};
