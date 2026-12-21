import { FC, RefObject, useContext } from 'react';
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
import { DEFAULT_COLOR, DEFAULT_FILL_VARIANT, PopupProps, useTheme, useInterfaceVisibility } from '@ui';
import { useSubjectState } from '@tinker-chest';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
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
    hidden: {
        display: 'none',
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
    compactPlacement,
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
    const { effectiveInterfaceVisible } = useInterfaceVisibility(visible);
    const [{ isLessThanSm }] = useSubjectState(theme.media$);
    const insets = useContext(SafeAreaInsetsContext);
    const topAligned = compactPlacement === 'top' && isLessThanSm;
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
    const positioned = topAligned || popupPosition !== null || (!anchor && !position);
    const animatedStyle = usePopupTransition(visible && positioned, topAligned ? 'to-bottom' : slide);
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
                !topAligned && popupPosition,
                animatedStyle,
                popupStyle,
                topAligned && { top: insets?.top ?? 0, left: insets?.left ?? 0, right: insets?.right ?? 0, width: 'auto', minWidth: 0, maxWidth: '100%', height: 'auto', maxHeight: '90%' },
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
                pointerEvents={effectiveInterfaceVisible ? "box-none" : "none"}
                style={[overlayStyles, !effectiveInterfaceVisible && styles.hidden]}
            >
                {popup}
            </View>
        ) : null;
    }

    return (
        <Modal
            visible={effectiveInterfaceVisible}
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
