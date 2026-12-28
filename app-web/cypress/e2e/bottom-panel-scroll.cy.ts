import { hasTestTools, visitWithTestTools } from '../../../cypress/support/test-tools';

describe("Bottom tool panel scrolling", () => {
    (hasTestTools ? it : it.skip)("keeps playback inputs clickable above a secondary resize handle", () => {
        cy.viewport(390, 844);
        visitWithTestTools((toolsStation) => {
            const id = 'test:side-panel';
            toolsStation.addToolPanel(id, {
                title: { n: 'cartomancer', t: 'carto-config' },
                icon: '',
                placement: 'left',
                contentComponent: () => 'Secondary panel fixture',
            });
            toolsStation.activeBottomSecondaryPanelToolId$.next(id);
        });
        cy.contains('Secondary panel fixture').should('be.visible');
        cy.get('[role="separator"][aria-orientation="horizontal"]').should("be.visible");
        cy.get('input[aria-label="Image pause duration"]', { timeout: 20000 })
            .should(($input) => {
                const input = $input[0];
                const { left, width, bottom } = input.getBoundingClientRect();
                expect(input.ownerDocument.elementFromPoint(left + width / 2, bottom - 2)).to.equal(input);
            })
            .click("bottom")
            .should("be.focused");
    });

    it("clips the slide without shrinking the scroll area and still scrolls on short screens", () => {
        cy.viewport(1000, 800);
        cy.visit("/", { onBeforeLoad: (window) => window.localStorage.clear() });
        const toggle = 'button[aria-label="Route player configuration"]';
        cy.get('button[aria-label="Play"]', { timeout: 20000 })
            .parents().filter((_index, element) => getComputedStyle(element).overflowY === "auto")
            .first().as("scrollArea");

        cy.get("@scrollArea").should(($area) => {
            const area = $area[0];
            expect(area.scrollHeight).to.equal(area.clientHeight);
        });
        cy.get(toggle).click();
        cy.get("@scrollArea").should(($area) => {
            const area = $area[0];
            expect(area.parentElement!.clientHeight).to.equal(0);
            expect(area.clientHeight).to.be.greaterThan(0);
            expect(area.scrollHeight).to.equal(area.clientHeight);
        });
        cy.get(toggle).focus();
        cy.press(Cypress.Keyboard.Keys.TAB);
        cy.get("@scrollArea").should(($area) => {
            const area = $area[0];
            expect(area.contains(area.ownerDocument.activeElement)).to.equal(false);
        });

        cy.get(toggle).click();
        cy.viewport(390, 260);
        cy.get("@scrollArea").should(($area) => {
            const area = $area[0];
            expect(area.parentElement!.clientHeight).to.equal(area.clientHeight);
            expect(area.scrollHeight).to.be.greaterThan(area.clientHeight);
        });
        cy.get("@scrollArea").scrollTo("bottom").should(($area) => {
            expect($area[0].scrollTop).to.be.greaterThan(0);
        });
    });
});
