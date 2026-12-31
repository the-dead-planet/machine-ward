import { defineMain } from 'storybook-react-rsbuild/node';
import { mergeRsbuildConfig } from '@rsbuild/core';
import { getCodeEditorStaticDirs } from 'storybook-addon-code-editor/getStaticDirs';
import { fileURLToPath } from 'url';
import path from 'path';

const filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(filename);

export default defineMain({
    framework: 'storybook-react-rsbuild',
    stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
    storySorts: [
        {
            method: 'alphabetical',
            includeNames: true,
            order: [
                'Design System',
                [
                    'Overview',
                    'Typography',
                    'Colors',
                    'Icons',
                    'Theming',
                    'Appearance',
                    'Sizing',
                    'Motion',
                    'Spatial Editing',
                ],
                'Chassis',
                'Motion',
                'Hud',
                'Gizmos',
                'Rigs',
                'Forms',
                'Assemblies',
                'Application',
                '*',
            ],
        },
    ],
    staticDirs: [
        path.resolve(__dirname, '../../common/public'),
        ...getCodeEditorStaticDirs(filename),
    ],
    addons: ['@storybook/addon-docs', 'storybook-addon-code-editor'],
    typescript: {
        docgenSpecifier: '@typescript/typescript6',
    },
    managerHead: (head) =>
        `${head}<style>div:has(> #preview-loader) { display: none; }</style>`,
    async rsbuildFinal(config) {
        return mergeRsbuildConfig(config, {
            output: {
                // Emit before HTML generation so the dev server can serve the builder's runtime import.
                copy: [
                    {
                        from: fileURLToPath(
                            import.meta
                                .resolve('storybook/internal/mocking-utils/mocker-runtime'),
                        ),
                        to: 'mocker-runtime-injected.js',
                    },
                ],
            },
            resolve: {
                alias: {
                    '@ui': path.resolve(__dirname, '../../common/src'),
                },
            },
            tools: {
                cssLoader: {
                    url: {
                        filter: (url: string) => !url.startsWith('/'),
                    },
                    modules: {
                        auto: /\.module\.css$/,
                        mode: 'local',
                        localIdentName: '[name]---[local]---[hash:base64:5]',
                    },
                },
            },
        });
    },
});
