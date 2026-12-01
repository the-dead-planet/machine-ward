import { FC, RefObject } from 'react';
import {
    Animated,
    HostInstance,
    Modal,
    Pressable,
    StyleSheet,
    View,
    StyleProp,
    ViewStyle,
} from 'react-native';
import { DEFAULT_COLOR, DEFAULT_FILL_VARIANT, PopupProps, useTheme } from '@ui';
import { HudContent } from '../../hud/HudContent';
import { Button } from '../../gizmos/button';
import { resolveLayerStyle } from '../../design-system/theme';
import { usePopupPosition } from './usePopupPosition';
import { usePopupTransition } from './usePopupTransition';

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    popup: {
        position: 'absolute',
    },
    content: {
        flexShrink: 1,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
});

interface Props extends PopupProps {
    modal?: boolean;
    overlayStyle?: StyleProp<ViewStyle>;
    popupStyle?: StyleProp<ViewStyle>;
}

export const Popup: FC<Props> = ({
    anchor,
    position,
    triggerAnchor = 'top-left',
    popupAnchor = 'bottom-left',
    slide = popupAnchor.startsWith('top') ? 'to-bottom' : 'to-top',
    dismissOnClickAway = true,
    visible,
    onClose,
    modal = true,
    overlayStyle,
    popupStyle,
    children,
    actions,
    variant = DEFAULT_FILL_VARIANT,
    color = DEFAULT_COLOR,
    highlightColor = color,
    highlighted = false,
    disabled = false,
    borderWidth,
}) => {
    const theme = useTheme();
    const layer = resolveLayerStyle(theme, 'popup');
    const appearance = theme.resolveAppearance(
        variant,
        color,
        highlightColor,
        disabled ? 'disabled' : highlighted ? 'active-pressed' : 'default',
    );
    const { overlayRef, popupPosition, onLayout } = usePopupPosition({
        visible,
        anchor: anchor as unknown as RefObject<HostInstance | null>,
        position,
        triggerAnchor,
        popupAnchor,
    });
    const positioned = popupPosition !== null || (!anchor && !position);
    const animatedStyle = usePopupTransition(visible && positioned, slide);
    const overlayStyles: StyleProp<ViewStyle> = [
        styles.overlay,
        { zIndex: layer.zIndex },
        overlayStyle,
    ];
    const popup = (
        <Animated.View
            onLayout={onLayout}
            pointerEvents={positioned ? 'auto' : 'none'}
            importantForAccessibility={positioned ? 'auto' : 'no-hide-descendants'}
            accessibilityElementsHidden={!positioned}
            style={[
                styles.popup,
                layer,
                {
                    backgroundColor: appearance.surface,
                    borderColor: appearance.border.color,
                    borderWidth:
                        appearance.border.width * Math.max(0, borderWidth ?? 1),
                },
                popupPosition,
                animatedStyle,
                popupStyle,
            ]}
        >
            <Pressable
                style={styles.content}
                onPress={(event) => event.stopPropagation()}
            >
                <HudContent appearance={appearance}>{children}</HudContent>
                {actions && (
                    <View style={styles.footer}>
                        {actions.secondary && (
                            <Button variant={variant} color={color} onPress={actions.secondary.onPress}>
                                {actions.secondary.label}
                            </Button>
                        )}
                        <Button variant="fill" color={color} onPress={actions.primary.onPress}>
                            {actions.primary.label}
                        </Button>
                    </View>
                )}
            </Pressable>
        </Animated.View>
    );

    if (!modal) {
        return visible ? (
            <View
                ref={overlayRef}
                pointerEvents="box-none"
                style={overlayStyles}
            >
                {popup}
            </View>
        ) : null;
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <Pressable
                ref={overlayRef}
                style={overlayStyles}
                onPress={dismissOnClickAway ? onClose : undefined}
            >
                {popup}
            </Pressable>
        </Modal>
    );
};
