import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { MenuAnchor, useInterfaceVisibility } from '@ui';
import { restoreFocus } from '../../tinkers';
import { useOverlayDismiss } from '../useOverlayDismiss';
import { usePopupPosition } from '../popup/usePopupPosition';

export const useMenu = ({
    disabled,
    triggerAnchor,
    popupAnchor,
}: {
    disabled: boolean;
    triggerAnchor: MenuAnchor;
    popupAnchor: MenuAnchor;
}) => {
    const [open, setOpen] = useState(false);
    const visible = open && !disabled;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const { effectiveInterfaceVisible } = useInterfaceVisibility(visible);
    const { containerRef, popupPosition } = usePopupPosition({
        visible: effectiveInterfaceVisible,
        anchor: triggerRef,
        triggerAnchor,
        popupAnchor,
    });
    const close = () => {
        setOpen(false);
        restoreFocus(triggerRef.current);
    };

    useOverlayDismiss({
        visible: effectiveInterfaceVisible,
        anchor: triggerRef,
        containerRef,
        onClose: close,
    });

    useEffect(() => {
        if (disabled) {
            setOpen(false);
        }
    }, [disabled]);

    useEffect(() => {
        if (effectiveInterfaceVisible) {
            containerRef.current
                ?.querySelector<HTMLElement>(
                    '[role^="menuitem"]:not([aria-disabled="true"])',
                )
                ?.focus();
        }
    }, [effectiveInterfaceVisible]);

    const onMenuKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            close();
            return;
        }
        if (event.key === 'Tab') {
            close();
            return;
        }
        const items = Array.from(
            containerRef.current?.querySelectorAll<HTMLElement>(
                '[role^="menuitem"]:not([aria-disabled="true"])',
            ) ?? [],
        );
        if (items.length === 0) {
            return;
        }
        const currentIndex = items.findIndex(
            (item) => item === document.activeElement,
        );
        let nextIndex: number;
        switch (event.key) {
            case 'ArrowDown':
                nextIndex = (currentIndex + 1) % items.length;
                break;
            case 'ArrowUp':
                nextIndex = (currentIndex - 1 + items.length) % items.length;
                break;
            case 'Home':
                nextIndex = 0;
                break;
            case 'End':
                nextIndex = items.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        items[nextIndex]?.focus();
    };

    return {
        visible,
        effectiveInterfaceVisible,
        toggle: () => setOpen((current) => !current),
        close,
        triggerRef,
        containerRef,
        popupPosition,
        onMenuKeyDown,
    };
};
