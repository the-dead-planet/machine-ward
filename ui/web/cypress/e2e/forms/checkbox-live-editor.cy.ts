describe('Checkbox live editor', () => {
    it('follows Controls until the user replaces a prop in the example', () => {
        cy.visit('/?path=/story/forms-checkbox--playground');

        const story = () => cy.get<HTMLIFrameElement>('#storybook-preview-iframe')
            .its('0.contentDocument.body').should('not.be.empty');

        story().find('.story input[type="checkbox"]').should('not.be.checked');
        cy.contains('[role="tab"]', 'Controls').click();
        cy.get('label[for="control-checked"]').click();
        story().find('.story input[type="checkbox"]').should('be.checked');

        cy.contains('[role="tab"]', 'Live code editor').click();
        cy.get('.monaco-editor .view-lines').should('contain.text', 'checked={props.checked}');
        cy.get('.monaco-editor [role="textbox"]').click().type('{ctrl}a').then(($input) => {
            const view = $input[0].ownerDocument.defaultView!;
            const clipboardData = new view.DataTransfer();
            clipboardData.setData('text/plain', [
                "import { Checkbox } from '@web-ui';",
                'export default (props) => <Checkbox {...props} checked={false} />;',
            ].join('\n'));
            $input[0].dispatchEvent(new view.ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
        });
        story().find('.story input[type="checkbox"]').should('not.be.checked');
    });
});
