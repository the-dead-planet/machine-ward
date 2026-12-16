let restoringTarget: HTMLElement | null = null;

export const isRestoringFocus = (target: Element) => restoringTarget === target;

export const restoreFocus = (target: HTMLElement | null | undefined) => {
    if (!target?.isConnected) {
        return;
    }

    const previousTarget = restoringTarget;
    restoringTarget = target;
    try {
        target.focus({ preventScroll: true });
    } finally {
        restoringTarget = previousTarget;
    }
};
