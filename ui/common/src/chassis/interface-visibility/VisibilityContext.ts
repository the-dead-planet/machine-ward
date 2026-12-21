import { createContext } from 'react';

/**
 * Carries ancestor visibility into native modals and DOM portals.
 */
export const VisibilityContext = createContext<'visible' | 'hidden'>('visible');
