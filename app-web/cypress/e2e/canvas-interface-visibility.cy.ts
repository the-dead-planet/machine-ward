import { hasTestTools, visitWithTestTools } from '../../../cypress/support/test-tools';

describe("Canvas interface visibility", () => {
    (hasTestTools ? it : it.skip)("hides controls without resizing the canvas or allowing focus inside the hidden interface", () => {
        let changeVisibility: (visibility: 'visible' | 'hidden') => void;
        visitWithTestTools((_toolsStation, visibility$) => {
            changeVisibility = (visibility) => visibility$.next(visibility);
        });

        const mapCanvas = '[data-testid="map-canvas"] canvas';
        let originalCanvas: HTMLElement;
        let originalBounds: DOMRect;

        cy.get('[data-testid="canvas-interface"] button:enabled:visible', { timeout: 20000 }).first().as('control', { type: 'static' });
        cy.get(mapCanvas, { timeout: 20000 }).should("be.visible").and(($canvas) => {
            const container = $canvas[0].closest('[data-testid="map-canvas"]')!;
            const bounds = $canvas[0].getBoundingClientRect();
            expect(bounds.width).to.equal(container.clientWidth);
            expect(bounds.height).to.equal(container.clientHeight);
        }).then(($canvas) => {
            originalCanvas = $canvas[0];
            originalBounds = originalCanvas.getBoundingClientRect();
        });
        cy.then(() => changeVisibility('hidden'));
        cy.get('[data-testid="canvas-interface"]').should("have.attr", "inert", "").and("have.attr", "aria-hidden", "true");
        cy.get('@control').should("not.be.visible").then(($button) => {
            $button[0].focus();
            expect($button[0].ownerDocument.activeElement).not.to.equal($button[0]);
        });
        cy.get('button[aria-label="Application menu"]').should("be.visible").click();
        cy.get('[role="menu"]').should("be.visible");
        cy.get('body').type('{esc}');
        cy.get('[role="menu"]').should("not.exist");
        cy.get(mapCanvas).should("be.visible").then(($canvas) => {
            expect($canvas[0]).to.equal(originalCanvas);
            const bounds = $canvas[0].getBoundingClientRect();
            expect([bounds.x, bounds.y, bounds.width, bounds.height])
                .to.deep.equal([originalBounds.x, originalBounds.y, originalBounds.width, originalBounds.height]);
        });

        cy.then(() => changeVisibility('visible'));
        cy.get('@control').should("be.visible");
        cy.get('[data-testid="canvas-interface"]').should("not.have.attr", "inert");
    });
});
