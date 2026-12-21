import { useContext } from 'react';
import { VisibilityContext } from './VisibilityContext';

export const useInterfaceVisibility = (): boolean => useContext(VisibilityContext) === 'visible';
