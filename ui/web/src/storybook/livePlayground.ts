import { makeLiveEditStory } from 'storybook-addon-code-editor';

export const livePlayground = (
    story: Parameters<typeof makeLiveEditStory>[0],
    components: Record<string, object>,
    { args, argTypes }: { args?: object; argTypes?: object },
    moduleName = '@web-ui',
) => {
    const [[componentName, component]] = Object.entries(components);
    const docgen: unknown = Object.getOwnPropertyDescriptor(component, '__docgenInfo')?.value;
    const documentedProps = docgen && typeof docgen === 'object' && 'props' in docgen
        && docgen.props && typeof docgen.props === 'object' ? Object.keys(docgen.props) : [];
    const keys = new Set([...Object.keys(args ?? {}), ...Object.keys(argTypes ?? {}), ...documentedProps]);
    const props = [...keys]
        .filter((name) => /^[$A-Z_a-z][$\w-]*$/.test(name) && name !== 'key' && name !== 'ref')
        .map((name) => `        ${name}={${/^[$A-Z_a-z][$\w]*$/.test(name) ? `props.${name}` : `props[${JSON.stringify(name)}]`}}`);

    makeLiveEditStory(story, {
        availableImports: { [moduleName]: components },
        code: [
            `import { ${componentName} } from '${moduleName}';`,
            '',
            '// Replace a props expression to override its Storybook control.',
            'export default (props) => (',
            `    <${componentName}`,
            '        {...props}',
            ...props,
            '    />',
            ');',
        ].join('\n'),
        modifyEditor: (monaco) => monaco.editor.setTheme('vs-dark'),
    });
};
