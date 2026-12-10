describe("Bottom tool panel scrolling", () => {
    it("keeps playback inputs clickable on narrow screens without a secondary panel", () => {
        cy.viewport(390, 844);
        cy.visit("/", { onBeforeLoad: (window) => window.localStorage.clear() });
        cy.get('input[aria-label="Image pause duration"]', { timeout: 20000 })
            .should(($input) => {
                const input = $input[0];
                const { left, width, bottom } = input.getBoundingClientRect();
                expect(input.ownerDocument.elementFromPoint(left + width / 2, bottom - 2)).to.equal(input);
            })
            .click("bottom")
            .should("be.focused");
        cy.get('[role="separator"][aria-orientation="horizontal"]').should("not.exist");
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
        cy.viewport(1000, 260);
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
