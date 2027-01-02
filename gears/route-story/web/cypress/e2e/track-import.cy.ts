describe('Separate Route Story uploads', () => {
    it('loads the sample images and lets the user cancel or apply a stitch', () => {
        cy.viewport(390, 844);
        cy.intercept('GET', /\/IMG\d+\.jpg$/, (request) => {
            request.continue((response) => {
                response.setDelay(300);
            });
        });
        cy.visit('/', {
            onBeforeLoad: (window) => {
                window.localStorage.clear();
                window.localStorage.setItem('cartomancer:map-style', JSON.stringify({ id: 'background' }));
            },
        });
        const trackPicker = 'input[aria-label="Replace file with GPS tracks"]';
        cy.get('input[aria-label="Add images"]', { timeout: 20000 }).should('have.attr', 'accept', 'image/*');
        cy.get('button[aria-label="Replace file with GPS tracks"]', { timeout: 20000 }).should('be.enabled').should(($button) => {
            const panel = $button[0].closest('[class*="slide-clip"]')?.firstElementChild;
            expect(panel, 'primary bottom panel').to.exist;
            expect(panel!.scrollHeight).to.equal(panel!.clientHeight);
        });
        cy.get('span[role="button"][aria-label*="Image"]').should('exist');
        const incomingTrack = {
            fileName: 'next.GPX',
            mimeType: 'application/octet-stream',
            contents: Cypress.Buffer.from(`<gpx><trk><trkseg>
                <trkpt lat="38.7" lon="-9.1"><time>2030-04-03T17:00:00Z</time></trkpt>
                <trkpt lat="38.8" lon="-9.2"><time>2030-04-03T17:01:00Z</time></trkpt>
            </trkseg></trk></gpx>`),
        };
        const explanation = 'The new track will go after the current track.';
        const replaceHint = 'Replaces the current track.';
        const stitch = 'label:contains("Stitch tracks")';
        const replace = 'label:contains("Replace track")';
        cy.get(trackPicker).selectFile(incomingTrack, { force: true });
        cy.get('[role="dialog"]').within(() => {
            cy.contains(explanation).should('be.visible');
            cy.contains(replaceHint).should('not.be.visible');
            cy.get(stitch).find('input').should('be.checked');
            cy.contains('button', 'Apply').then(($apply) => {
                const applyOffset = (button: HTMLElement) => {
                    const group = button.closest('[role="dialog"]')!.querySelector('[role="radiogroup"]')!;
                    return button.getBoundingClientRect().top - group.getBoundingClientRect().top;
                };
                const initialOffset = applyOffset($apply[0]);
                cy.get(replace).click().find('input').should('be.checked');
                cy.contains(explanation).should('not.be.visible');
                cy.contains(replaceHint).should('be.visible');
                cy.contains('button', 'Apply').should(($updatedApply) => {
                    expect(applyOffset($updatedApply[0])).to.be.closeTo(initialOffset, 1);
                });
            });
            cy.contains('button', 'Cancel').click();
        });
        cy.get('[role="dialog"]').should('not.exist');
        cy.get(trackPicker).selectFile(incomingTrack, { force: true });
        cy.get('[role="dialog"]').within(() => {
            cy.contains(explanation).should('be.visible');
            cy.contains('button', 'Apply').click();
        });
        cy.get('[role="dialog"]').should('not.exist');
        cy.get('button[aria-label="Replace file with GPS tracks"]').should('be.enabled');
        cy.get(trackPicker).selectFile(incomingTrack, { force: true });
        cy.get('[role="dialog"]').within(() => {
            cy.get(stitch).find('input').should('be.disabled');
            cy.get(replace).find('input').should('be.checked');
            cy.contains('button', 'Cancel').click();
        });
    });
});
