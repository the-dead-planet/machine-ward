describe("Recording camera popup", () => {
    const cameraTool = 'button[aria-label="Recording camera configuration"]';
    const dialog = '[role="dialog"][aria-label="Recording camera configuration"]';
    const preset = 'button[aria-label="Camera preset"]';

    beforeEach(() => {
        cy.visit("/", {
            onBeforeLoad: (window) => {
                window.localStorage.clear();
                window.localStorage.setItem("cartomancer:map-style", JSON.stringify({ id: "background" }));
            },
        });
        cy.get(cameraTool, { timeout: 20000 }).should("be.visible");
    });

    it("opens only Camera from the right toolbar without replacing the player", () => {
        cy.get('button[aria-label="Animatrix controls"]').should("not.exist");
        cy.viewport(320, 640);
        cy.get(cameraTool).should(($camera) => {
            const button = $camera[0];
            const bounds = button.getBoundingClientRect();
            expect(bounds.left).to.be.at.least(0);
            expect(bounds.right).to.be.at.most(button.ownerDocument.documentElement.clientWidth);
        });
        cy.viewport(1000, 660);
        cy.get(cameraTool).find('[data-appearance-glyph] svg path').first().should('be.visible');
        cy.get(cameraTool).focus();
        cy.contains('[role="tooltip"]', 'Recording camera configuration').should('be.visible');
        cy.get(cameraTool).click();
        cy.get(dialog).find('[role="tab"]').should('have.length', 1).and('have.text', 'Camera').and('have.attr', 'aria-selected', 'true');
        cy.get('button[aria-label="Play"]').should("be.visible");
        cy.get('#animation-controls-pan-to-whole-route-at-end, #animation-controls-ease-duration, #animation-controls-search, #animation-controls-route-playback-duration').should("not.exist");
        const follow = '[role="tabpanel"] label[for="animation-controls-follow-current-point"]';
        cy.get<HTMLInputElement>('#animation-controls-follow-current-point').should(($input) => {
            expect($input[0].labels).to.have.length(1);
            expect($input[0].labels?.[0].textContent?.trim()).to.equal('Follow current point');
        });
        cy.contains(follow, 'Follow current point').should(($follow) => {
            const followLabel = $follow[0];
            const zoomLabel = followLabel.closest('[role="tabpanel"]')!.querySelector('label[for="animation-controls-zoom"]')!;
            const followBounds = followLabel.getBoundingClientRect();
            const zoomBounds = zoomLabel.getBoundingClientRect();
            expect(zoomBounds.top).to.be.closeTo(followBounds.top, 1);
            expect(zoomBounds.left).to.be.at.least(followBounds.right);
        });
        const orientation = 'label[for="animation-controls-camera-angle"], label[for="animation-controls-pitch"], label[for="animation-controls-camera-roll"]';
        cy.get(orientation).should(($labels) => {
            expect([...$labels].map((label) => label.getAttribute('for'))).to.deep.equal([
                'animation-controls-pitch',
                'animation-controls-camera-angle',
                'animation-controls-camera-roll',
            ]);
            const [pitch, angle, roll] = [...$labels].map((element) => element.getBoundingClientRect());
            expect(pitch.top).to.be.closeTo(angle.top, 1);
            expect(roll.top).to.be.closeTo(angle.top, 1);
            expect(pitch.right).to.be.at.most(angle.left);
            expect(angle.right).to.be.at.most(roll.left);
        });
        cy.contains(follow, 'Follow current point').click();
        cy.get(orientation).should("not.exist");
        cy.get('#animation-controls-zoom, #animation-controls-auto-rotate').should("not.exist");
        cy.get(dialog).find('footer').contains('button', 'Restore defaults').click();
        cy.get(orientation).should("have.length", 3);
        cy.get(preset).should('contain.text', 'Classic');
        cy.get(dialog).find('footer').contains('button', 'Restore defaults').should('not.exist');
        cy.get(dialog).find('footer').contains('button', /^Close$/).click();
        cy.get(cameraTool).should('be.focused');
        cy.get(dialog).should('not.exist');

        cy.get(cameraTool).click();
        cy.get(dialog).find(preset).focus();
        cy.press(Cypress.Keyboard.Keys.ESC);
        cy.get(dialog).should('not.exist');
        cy.get(cameraTool).should('be.focused');
    });

    it("offers both camera presets and switches away from Layer Styling", () => {
        const stylingTool = 'button[aria-label="Open layer aesthetic options"]';
        const layers = '[role="dialog"][aria-label="Open layer aesthetic options"]';
        cy.get(preset).should('not.exist');
        cy.get(stylingTool).click();
        cy.get(layers).should('be.visible');
        cy.get(cameraTool).click();
        cy.get(layers).should('not.exist');
        cy.get(dialog).should('have.attr', 'data-appearance-color', 'primary');
        cy.get(dialog).find(preset).should('have.attr', 'data-appearance-color', 'primary').should(($preset) => {
            const tab = $preset[0].closest(dialog)!.querySelector('[role="tab"]')!;
            const tabBounds = tab.getBoundingClientRect();
            const presetBounds = $preset[0].getBoundingClientRect();
            expect(presetBounds.top).to.be.closeTo(tabBounds.top, 1);
            expect(presetBounds.left).to.be.greaterThan(tabBounds.right);
        }).click();
        cy.get('[role="option"]').should('have.length', 2);
        cy.contains('[role="option"]', 'Fixed camera').click();
        cy.get(dialog).find(preset).should('contain.text', 'Fixed camera').click();
        cy.contains('[role="option"]', 'Classic').should(($option) => {
            const option = $option[0];
            expect(option.scrollWidth).to.equal(option.clientWidth);
        }).click();
        cy.get(dialog).find(preset).should('contain.text', 'Classic');
        cy.get(stylingTool).should('be.visible');
    });

    it("opens a full-width panel at the top of a narrow viewport", () => {
        cy.viewport(390, 844);
        cy.get(cameraTool).click();
        cy.get(dialog).should(($dialog) => {
            const panel = $dialog[0];
            const bounds = panel.getBoundingClientRect();
            expect(bounds.top).to.be.closeTo(0, 1);
            expect(bounds.left).to.be.closeTo(0, 1);
            expect(bounds.width).to.be.closeTo(panel.ownerDocument.documentElement.clientWidth, 1);
            expect(bounds.bottom).to.be.lessThan(panel.ownerDocument.documentElement.clientHeight);
        });
    });
});
