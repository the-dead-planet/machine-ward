describe('Theme Select stories', () => {
    for (const view of ['playground', 'gallery']) {
        it(`keeps theme selection in sync with story args in the ${view}`, () => {
            const storyId = `assemblies-theme-select--${view}`;
            const trigger = '.story button[aria-label="Theme"]';

            cy.visit(`/iframe.html?id=${storyId}&viewMode=story`);
            cy.get(trigger).first().should('contain.text', 'Default');

            cy.window().its('__STORYBOOK_PREVIEW__.channel').invoke('emit', 'updateStoryArgs', {
                storyId,
                updatedArgs: {
                    value: 'Foundry',
                    color: 'hazard',
                },
            });
            cy.get(trigger).first().should('contain.text', 'Foundry');
            if (view === 'playground') {
                cy.get(trigger).should('have.attr', 'data-appearance-color', 'hazard');
            }

            cy.get(trigger).first().click();
            cy.contains('[role="option"]', 'Aurora').click();
            cy.get(trigger).should(($triggers) => {
                for (const button of $triggers) {
                    expect(button.textContent).to.contain('Aurora');
                }
            });
        });
    }
});
