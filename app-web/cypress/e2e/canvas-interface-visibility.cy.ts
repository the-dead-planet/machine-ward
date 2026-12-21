import { hasTestTools, visitWithTestTools } from '../support/test-tools';

describe("Canvas interface visibility", () => {
    (hasTestTools ? it : it.skip)("hides controls without resizing the canvas or unmounting playback", () => {
        let changeVisibility: (visibility: 'visible' | 'hidden') => void;
        visitWithTestTools((_toolsStation, visibility$) => {
            changeVisibility = (visibility) => visibility$.next(visibility);
        });

        const playButton = 'button[aria-label="Play"]';
        const cameraPopup = '[role="dialog"][aria-label="Recording camera configuration"]';
        let originalButton: HTMLElement;
        let originalCanvas: HTMLElement;
        let originalBounds: DOMRect;
        let originalPopup: HTMLElement;
        let originalDropdown: HTMLElement;

        cy.get(playButton, { timeout: 20000 }).should("be.visible").then(($button) => {
            originalButton = $button[0];
        });
        cy.get('.test-map canvas', { timeout: 20000 }).should("be.visible").then(($canvas) => {
            originalCanvas = $canvas[0];
            originalBounds = originalCanvas.getBoundingClientRect();
        });
        cy.get('button[aria-label="Recording camera configuration"]').click();
        cy.get(cameraPopup).should("be.visible").then(($popup) => {
            originalPopup = $popup[0];
        });
        cy.get('button[aria-label="Camera preset"]').click();
        cy.get('[role="listbox"]').should("be.visible").then(($dropdown) => {
            originalDropdown = $dropdown[0];
        });
        cy.then(() => changeVisibility('hidden'));
        cy.get('[data-testid="canvas-interface"]').should("have.attr", "inert", "").and("have.attr", "aria-hidden", "true");
        cy.get(playButton).should("not.be.visible").then(($button) => {
            expect($button[0]).to.equal(originalButton);
            originalButton.focus();
            expect(originalButton.ownerDocument.activeElement).not.to.equal(originalButton);
        });
        cy.get(cameraPopup).should("not.be.visible");
        cy.get('[role="listbox"]').should("not.be.visible");
        cy.get('button[aria-label="Application menu"]').should("be.visible").click();
        cy.get('[role="menu"]').should("be.visible");
        cy.get('body').type('{esc}');
        cy.get('[role="menu"]').should("not.exist");
        cy.get('.test-map canvas').should("be.visible").then(($canvas) => {
            expect($canvas[0]).to.equal(originalCanvas);
            const bounds = $canvas[0].getBoundingClientRect();
            expect([bounds.x, bounds.y, bounds.width, bounds.height])
                .to.deep.equal([originalBounds.x, originalBounds.y, originalBounds.width, originalBounds.height]);
        });

        cy.then(() => changeVisibility('visible'));
        cy.get(playButton).should("be.visible").then(($button) => {
            expect($button[0]).to.equal(originalButton);
        });
        cy.get(cameraPopup).should("be.visible").then(($popup) => {
            expect($popup[0]).to.equal(originalPopup);
        });
        cy.get('[role="listbox"]').should("be.visible").then(($dropdown) => {
            expect($dropdown[0]).to.equal(originalDropdown);
        });
        cy.get('[data-testid="canvas-interface"]').should("not.have.attr", "inert");
    });
});
