import type { ReactNode } from 'react';

interface TestTool {
    title: { n: string; t: string };
    contentComponent: () => ReactNode;
}

interface TestToolsStation {
    addToolPanel(id: string, panel: TestTool & { placement: 'left'; icon: string }): void;
    addToolbarTuningContribution(id: string, contribution: TestTool & { side: 'right' }): void;
    activeBottomSecondaryPanelToolId$: { next(id: string): void };
}

const baseUrl = Cypress.config('baseUrl');
export const hasTestTools = baseUrl && new URL(baseUrl).hostname === 'localhost';

export const visitWithTestTools = (configure: (toolsStation: TestToolsStation) => void) => {
    cy.visit('/', {
        onBeforeLoad(window) {
            window.localStorage.clear();
            window.addEventListener('machine-ward:test-tools', (event) => {
                configure((event as CustomEvent<TestToolsStation>).detail);
            }, { once: true });
        },
    });
};
