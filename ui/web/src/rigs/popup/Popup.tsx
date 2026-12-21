import { ComponentProps, FC, useEffect } from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import { DEFAULT_FILL_VARIANT, PopupProps, useTheme, useInterfaceVisibility } from '@ui';
import { useSubjectState } from '@tinker-chest';
import { Transition } from '../../motion/transition';
import { Panel } from '../../hud';
import { Button } from '../../gizmos/button';
import { useOverlayDismiss } from '../useOverlayDismiss';
import { usePopupPosition } from './usePopupPosition';
import styles from './popup.module.css';

interface Props
    extends PopupProps, Omit<ComponentProps<'div'>, keyof PopupProps> {
    overlayClassName?: string;
    popupClassName?: string;
    /** Focus the panel itself, or a child matching a selector, when it opens. */
    initialFocus?: true | string;
}

export const Popup: FC<Props> = ({
    anchor,
    position,
    triggerAnchor = 'top-left',
    popupAnchor = 'bottom-left',
    slide = popupAnchor.startsWith('top') ? 'to-bottom' : 'to-top',
    dismissOnClickAway = true,
    variant = DEFAULT_FILL_VARIANT,
    visible,
    onClose,
    overlayClassName,
    popupClassName,
    initialFocus,
    compactPlacement,
    className,
    style,
    children,
    actions,
    ...props
}) => {
    const { effectiveInterfaceVisible } = useInterfaceVisibility(visible);
    const [{ isLessThanSm }] = useSubjectState(useTheme().media$);
    const topAligned = compactPlacement === 'top' && isLessThanSm;
    const { containerRef, popupPosition } = usePopupPosition({
        visible: effectiveInterfaceVisible,
        anchor,
        position,
        triggerAnchor,
        popupAnchor,
    });
    useOverlayDismiss({
        visible: effectiveInterfaceVisible,
        anchor,
        containerRef,
        dismissOnClickAway,
        onClose,
    });
    useEffect(() => {
        if (effectiveInterfaceVisible && initialFocus) {
            const panel = containerRef.current;
            const target = typeof initialFocus === 'string'
                ? panel?.querySelector<HTMLElement>(initialFocus) ?? panel
                : panel;
            target?.focus({ preventScroll: true });
        }
    }, [effectiveInterfaceVisible, initialFocus, containerRef]);

    if (!visible) {
        return null;
    }

    return createPortal(
        <div className={classNames({
            [styles.overlay]: true,
            [styles.hidden]: !effectiveInterfaceVisible,
        }, overlayClassName)}>
            <Transition
                slide={topAligned ? 'to-bottom' : slide}
                render
            >
                <Panel
                    {...props}
                    tabIndex={props.tabIndex ?? (initialFocus ? -1 : undefined)}
                    forwardRef={containerRef}
                    variant={variant}
                    className={classNames(
                        styles.popup,
                        topAligned && styles['top-aligned'],
                        popupClassName,
                        className,
                    )}
                    style={topAligned ? undefined : { ...style, ...popupPosition }}
                    elevationLayer="popup"
                >
                    {children}
                    {actions && (
                        <footer className={styles.footer}>
                            {actions.secondary && (
                                <Button variant={variant} color={props.color} onClick={actions.secondary.onPress}>
                                    {actions.secondary.label}
                                </Button>
                            )}
                            <Button variant="fill" color={props.color} onClick={actions.primary.onPress}>
                                {actions.primary.label}
                            </Button>
                        </footer>
                    )}
                </Panel>
            </Transition>
        </div>,
        document.body,
    );
};
