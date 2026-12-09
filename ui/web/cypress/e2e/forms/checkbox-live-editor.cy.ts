describe('Checkbox live playground', () => {
    it('passes Controls and user changes through the typed example', () => {
        const storyId = 'forms-checkbox--playground';
        const checkbox = '.story input[type="checkbox"]';
        cy.visit(`/iframe.html?id=${storyId}&viewMode=story`);
        cy.get(checkbox).should('not.be.checked');

        cy.window().its('__STORYBOOK_PREVIEW__.channel').invoke('emit', 'updateStoryArgs', {
            storyId,
            updatedArgs: { checked: true },
        });
        cy.get(checkbox).should('be.checked');
        cy.contains('.story label', 'Checkbox').click();
        cy.get(checkbox).should('not.be.checked');
    });
});
