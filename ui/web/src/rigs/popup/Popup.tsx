import { ComponentProps, FC, useEffect } from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import { DEFAULT_FILL_VARIANT, PopupProps } from '@ui';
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
    className,
    style,
    children,
    actions,
    ...props
}) => {
    const { containerRef, popupPosition } = usePopupPosition({
        visible,
        anchor,
        position,
        triggerAnchor,
        popupAnchor,
    });
    useOverlayDismiss({
        visible,
        anchor,
        containerRef,
        dismissOnClickAway,
        onClose,
    });
    useEffect(() => {
        if (visible && initialFocus) {
            const panel = containerRef.current;
            const target = typeof initialFocus === 'string'
                ? panel?.querySelector<HTMLElement>(initialFocus) ?? panel
                : panel;
            target?.focus({ preventScroll: true });
        }
    }, [visible, initialFocus, containerRef]);

    if (!visible) {
        return null;
    }

    return createPortal(
        <div className={classNames(styles.overlay, overlayClassName)}>
            <Transition
                slide={slide}
                render
            >
                <Panel
                    {...props}
                    tabIndex={props.tabIndex ?? (initialFocus ? -1 : undefined)}
                    forwardRef={containerRef}
                    variant={variant}
                    className={classNames(
                        styles.popup,
                        popupClassName,
                        className,
                    )}
                    style={{ ...style, ...popupPosition }}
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
