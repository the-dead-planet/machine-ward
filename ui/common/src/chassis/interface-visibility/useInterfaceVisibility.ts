import { useContext } from 'react';
import { VisibilityContext } from './VisibilityContext';

export const useInterfaceVisibility = (visible = true) => {
    const interfaceVisible = useContext(VisibilityContext) === 'visible';
    return {
        interfaceVisible,
        effectiveInterfaceVisible: interfaceVisible && visible,
    };
};
