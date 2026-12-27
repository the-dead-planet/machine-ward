import { hasTestTools, visitWithTestTools } from '../../../../../cypress/support/test-tools';

describe("Route Story interface visibility", () => {
    (hasTestTools ? it : it.skip)("positions the mast and keeps playback, camera and the open frame rate selector mounted", () => {
        let changeVisibility: (visibility: 'visible' | 'hidden') => void;
        visitWithTestTools((_toolsStation, visibility$) => {
            changeVisibility = (visibility) => visibility$.next(visibility);
        });

        const mast = 'section[aria-label="Camera"]';
        cy.get(mast, { timeout: 20000 }).should(($camera) => {
            const camera = $camera[0].getBoundingClientRect();
            const document = $camera[0].ownerDocument;
            const notices = document.querySelector('[data-testid="notices-toolbar"]')!.getBoundingClientRect();
            const rightPanel = [...document.querySelectorAll("div")]
                .find((element) => getComputedStyle(element).gridArea === "right-toolbar")!.getBoundingClientRect();
            expect(camera.top - notices.bottom).to.be.closeTo(6, 1);
            expect(rightPanel.left - camera.right).to.be.closeTo(4, 1);
        });
        cy.get('button[aria-label="Play"]').should("be.visible").as("play", { type: "static" });
        cy.get(`${mast} input[aria-label="Bearing"]`).should("be.visible").as("bearing", { type: "static" });
        cy.get('button[aria-label="Recording frame rate"]').click();
        cy.get('[role="listbox"]').should("be.visible").as("frameRates", { type: "static" });

        cy.then(() => changeVisibility('hidden'));
        cy.get('@play').should("not.be.visible");
        cy.get('@bearing').should("not.be.visible");
        cy.get('@frameRates').should("not.be.visible");
        cy.then(() => changeVisibility('visible'));
        cy.get('@play').should("be.visible");
        cy.get('@bearing').should("be.visible");
        cy.get('@frameRates').should("be.visible");
    });
});
