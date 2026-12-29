import type { Interception } from 'cypress/types/net-stubbing';

describe('Map load status', () => {
    it('recovers from a malformed style and a cancelled replacement without moving the map', () => {
        const loading = 'button[aria-label="Loading map..."]';
        const failed = 'button[aria-label="The map could not be loaded."]';
        const selectStyle = (label: string) => {
            cy.get('button[aria-labelledby="map-style-label"]').click();
            cy.contains('[role="option"]', label).click();
        };
        const headers = { 'access-control-allow-origin': '*' };
        cy.intercept('GET', 'https://tiles.openfreemap.org/styles/dark', {
            headers,
            body: { version: 8, sources: {}, layers: [null] },
        });
        cy.intercept('GET', 'https://tiles.openfreemap.org/styles/bright', {
            headers,
            delay: 5000,
            body: { version: 8, sources: {}, layers: [] },
        });
        cy.visit('/', {
            onBeforeLoad(window) {
                window.localStorage.setItem('application-settings', JSON.stringify({ language: 'en' }));
                window.localStorage.setItem('cartomancer:map-style', JSON.stringify({ id: 'open-free-map-dark' }));
            },
        });

        cy.get(failed).should('be.visible');
        cy.get('button[aria-label="Carto config"]').click();
        selectStyle('Background');
        cy.get(`${loading}, ${failed}`).should('not.exist');
        selectStyle('Open Free Map - Bright');
        cy.get(loading).should('be.visible');
        selectStyle('Background');
        cy.get(`${loading}, ${failed}`).should('not.exist');
    });

    it('spins only the glyph, then shows a static Glitch until a style loads', () => {
        let releaseStyleResponse!: () => void;
        const holdStyleResponse = new Promise<void>((resolve) => {
            releaseStyleResponse = resolve;
        });
        cy.intercept('GET', 'https://tiles.openfreemap.org/styles/dark', (request) =>
            holdStyleResponse.then(() => request.reply({
                statusCode: 404,
                body: 'Style not found',
                headers: { 'access-control-allow-origin': '*' },
            })),
        ).as('failedStyle');
        cy.visit('/', {
            onBeforeLoad(window) {
                window.localStorage.setItem('application-settings', JSON.stringify({ language: 'en' }));
                window.localStorage.setItem('cartomancer:map-style', JSON.stringify({ id: 'open-free-map-dark' }));
            },
        });

        const loading = 'button[aria-label="Loading map..."]';
        const failed = 'button[aria-label="The map could not be loaded."]';
        cy.get(loading).find('[data-appearance-glyph]').should('not.have.css', 'animation-name', 'none');
        cy.get(loading).find('svg').first().should('have.css', 'animation-name', 'none');
        cy.then(() => releaseStyleResponse());
        // Strict Mode can cancel the first request before it gets a response.
        cy.get<Interception[]>('@failedStyle.all').should(requests => {
            expect(requests.some(request => request.response?.statusCode === 404)).to.equal(true);
        });

        cy.get(failed).find('[data-appearance-glyph]').should('have.css', 'animation-name', 'none');
        const failureNotice = () => cy.contains('[role="alert"]', 'The map could not be loaded.');
        failureNotice().should('be.visible');
        cy.get('button[aria-label^="Notices —"]').click();
        cy.contains('[data-testid="notice-popup"] li', 'The map could not be loaded.').find('button').click();
        failureNotice().should('not.exist');
        cy.get(failed).click();
        cy.get(failed).click();
        failureNotice().should('be.visible');
        cy.get('[role="alert"]').filter((_index, alert) => alert.textContent?.includes('The map could not be loaded.') === true)
            .should('have.length', 1);
        cy.get('button[aria-label="Carto config"]').click();
        cy.get('button[aria-labelledby="map-style-label"]').click();
        cy.contains('[role="option"]', /^Background$/).click();
        cy.get(`${loading}, ${failed}`).should('not.exist');
        failureNotice().should('not.exist');
    });
});
