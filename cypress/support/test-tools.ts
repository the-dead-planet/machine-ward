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

interface TestCanvasInterfaceVisibility {
    value: 'visible' | 'hidden';
    next(visibility: 'visible' | 'hidden'): void;
}

interface TestApp {
    toolsStation: TestToolsStation;
    canvasInterfaceVisibility$: TestCanvasInterfaceVisibility;
}

const baseUrl = Cypress.config('baseUrl');
export const hasTestTools = baseUrl && new URL(baseUrl).hostname === 'localhost';

export const visitWithTestTools = (configure: (toolsStation: TestToolsStation, canvasInterfaceVisibility$: TestCanvasInterfaceVisibility) => void) => {
    cy.visit('/', {
        onBeforeLoad(window) {
            window.localStorage.clear();
            window.addEventListener('machine-ward:test-tools', (event) => {
                const { toolsStation, canvasInterfaceVisibility$ } = (event as CustomEvent<TestApp>).detail;
                configure(toolsStation, canvasInterfaceVisibility$);
            }, { once: true });
        },
    });
};
