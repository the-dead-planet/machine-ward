import { hasTestTools, visitWithTestTools } from '../../../cypress/support/test-tools';

describe("Carto config popup", () => {
    it("starts with style selection and keeps layout controls reachable on short screens", () => {
        cy.viewport(390, 280);
        cy.visit("/", { onBeforeLoad: (window) => window.localStorage.clear() });
        const trigger = 'button[aria-label="Carto config"]';
        const dialog = '[role="dialog"][aria-label="Carto config"]';

        cy.get(trigger, { timeout: 20000 }).click();
        cy.get('button[aria-label="Settings for tools on the left"]').should("not.exist");
        cy.get(dialog).should("be.focused").find('[role="tab"][aria-selected="true"]').should("have.text", "Style");
        cy.get(dialog).find('button[aria-labelledby="map-style-label"]').should("be.visible");

        cy.contains(`${dialog} [role="tab"]`, /^Carto layout$/).click();
        cy.get(dialog).find("fieldset, input[type=checkbox]:not(#map-size)").should("not.exist");
        cy.get(dialog).should(($dialog) => {
            const popup = $dialog[0];
            const bounds = popup.getBoundingClientRect();
            expect(bounds.top).to.be.at.least(0);
            expect(bounds.bottom).to.be.at.most(280);
            expect(popup.scrollHeight).to.be.greaterThan(popup.clientHeight);
        });
        cy.get(dialog).scrollTo("bottom");
        cy.get(dialog).find("#map-border-radius").should("be.visible");
        cy.contains(`${dialog} button`, /^Close$/).click();
        cy.get(dialog).should("not.exist");
        cy.get(trigger).should("be.focused");
        cy.contains('[role="tooltip"]', /^Carto config$/).should('not.exist');
        cy.get(trigger).click();
        cy.get(dialog).find('[role="tab"][aria-selected="true"]').should("have.text", "Style");
    });

    (hasTestTools ? it : it.skip)("moves keyboard focus from the tuning chooser into Gauge controls and back", () => {
        visitWithTestTools((toolsStation) => {
            toolsStation.addToolbarTuningContribution('test:additional-tuning', {
                side: 'right',
                title: { n: 'cartomancer', t: 'carto-config' },
                contentComponent: () => null,
            });
        });
        const trigger = 'button[aria-label="Settings for tools on the right"]';
        cy.get(trigger, { timeout: 20000 }).click();
        cy.focused().should('have.text', 'Gauge controls').click();
        cy.get('[role="dialog"][aria-label="Gauge controls"]').find('input[type="checkbox"]').first().should('be.focused');
        cy.press(Cypress.Keyboard.Keys.ESC);
        cy.get(trigger).should('be.focused');
    });

    it("changes zoom visibility from the right-side gauge popup", () => {
        cy.viewport(1000, 800);
        cy.visit("/", { onBeforeLoad: (window) => window.localStorage.clear() });
        const dialog = '[role="dialog"][aria-label="Gauge controls"]';
        const trigger = 'button[aria-label="Settings for tools on the right"]';
        const zoomIn = 'button[aria-label="Zoom in"]';
        cy.get(zoomIn, { timeout: 20000 }).should("be.visible");
        cy.get('button[aria-label="Carto config"]').should(([config]) => {
            const rail = config.parentElement;
            expect(rail, 'Carto config sits in the right rail').to.exist;
            for (const label of ["Zoom in", "Zoom out"]) {
                const zoom = rail!.querySelector(`button[aria-label="${label}"]`);
                expect(zoom, `${label} shares the right rail`).to.exist;
                expect(config.getBoundingClientRect().top).to.be.lessThan(zoom!.getBoundingClientRect().top);
            }
        });
        cy.get('button[aria-label="Set to North"]').should("be.visible");
        cy.get('button[aria-label="Zoom out"]').should("be.visible");
        cy.get('button[aria-label^="Zoom to "] span[data-size]').should('have.css', 'font-size', '12px');
        cy.get(trigger).should(($trigger) => {
            const button = $trigger[0];
            const bounds = button.getBoundingClientRect();
            const compassButton = button.ownerDocument.querySelector('button[aria-label="Set to North"]')!;
            const compass = compassButton.getBoundingClientRect();
            const zoomOut = button.ownerDocument.querySelector('button[aria-label="Zoom out"]')!.getBoundingClientRect();
            const skew = new DOMMatrix(getComputedStyle(button).transform).c;
            expect(skew).to.be.closeTo(1 / Math.sqrt(3), 0.001);
            expect(bounds.height).to.be.closeTo(compass.height / 4, 0.05);
            expect(bounds.width - bounds.height * skew).to.be.closeTo(compass.width / 4, 0.05);
            const hexagonGap = (Math.sqrt(3) * (compass.left - zoomOut.left) + compass.bottom - zoomOut.bottom) / 2 - compass.height;
            const borderWidth = parseFloat(getComputedStyle(compassButton).getPropertyValue('--appearance-default-border-width'));
            const expectedGap = hexagonGap - borderWidth / 2;
            expect(bounds.top - zoomOut.bottom, 'gap to the horizontal edge').to.be.closeTo(expectedGap, 0.1);
            const topRight = bounds.right - bounds.height * skew;
            const diagonalGap = (compass.height / 2 - (compass.bottom - bounds.top) - Math.sqrt(3) * (topRight - compass.left)) / 2;
            expect(diagonalGap, 'gap to the slanted edge').to.be.closeTo(expectedGap, 0.1);
        }).click();
        cy.get(dialog).should('have.attr', 'data-appearance-color', 'primary');
        cy.get(dialog).find('[role="tablist"]').should("not.exist");
        cy.get(dialog).find('fieldset[aria-label="Gauge controls"]').find('input[type="checkbox"]').should("have.length", 4);
        cy.contains(`${dialog} label`, "Show zoom buttons").click();
        cy.get(zoomIn).should("not.exist");
        cy.get('button[aria-label="Set to North"]').should("be.visible");
        cy.contains(`${dialog} label`, "Show zoom buttons").click();
        cy.get(zoomIn).should("exist");
    });
});
