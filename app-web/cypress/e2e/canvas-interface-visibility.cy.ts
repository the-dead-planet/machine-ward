import { hasTestTools, visitWithTestTools } from '../support/test-tools';

describe("Canvas interface visibility", () => {
    (hasTestTools ? it : it.skip)("hides controls without resizing the canvas or unmounting playback", () => {
        let changeVisibility: (visibility: 'visible' | 'hidden') => void;
        visitWithTestTools((_toolsStation, visibility$) => {
            changeVisibility = (visibility) => visibility$.next(visibility);
        });

        const playButton = 'button[aria-label="Play"]';
        const mapCanvas = '[data-testid="map-canvas"] canvas';
        const cameraValues = 'section[aria-label="Camera"] input[type="number"][aria-label="Bearing"]';
        let originalButton: HTMLElement;
        let originalCanvas: HTMLElement;
        let originalBounds: DOMRect;
        let originalCameraValues: HTMLElement;
        let originalDropdown: HTMLElement;

        cy.get(playButton, { timeout: 20000 }).should("be.visible").then(($button) => {
            originalButton = $button[0];
        });
        cy.get(mapCanvas, { timeout: 20000 }).should("be.visible").then(($canvas) => {
            originalCanvas = $canvas[0];
            originalBounds = originalCanvas.getBoundingClientRect();
        });
        cy.get(cameraValues).then(($button) => {
            originalCameraValues = $button[0];
        });
        cy.get('section[aria-label="Camera"]').should(($camera) => {
            const camera = $camera[0].getBoundingClientRect();
            const notices = $camera[0].ownerDocument.querySelector('[data-testid="notices-toolbar"]')!.getBoundingClientRect();
            const rightPanel = [...$camera[0].ownerDocument.querySelectorAll("div")]
                .find((element) => getComputedStyle(element).gridArea === "right-toolbar")!.getBoundingClientRect();
            expect(camera.top - notices.bottom).to.be.closeTo(6, 1);
            expect(rightPanel.left - camera.right).to.be.closeTo(4, 1);
        });
        cy.get('button[aria-label="Recording frame rate"]').click();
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
        cy.get(cameraValues).should("not.be.visible");
        cy.get('[role="listbox"]').should("not.be.visible");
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
        cy.get(playButton).should("be.visible").then(($button) => {
            expect($button[0]).to.equal(originalButton);
        });
        cy.get(cameraValues).should("be.visible").then(($button) => {
            expect($button[0]).to.equal(originalCameraValues);
        });
        cy.get('[role="listbox"]').should("be.visible").then(($dropdown) => {
            expect($dropdown[0]).to.equal(originalDropdown);
        });
        cy.get('[data-testid="canvas-interface"]').should("not.have.attr", "inert");
    });
});
