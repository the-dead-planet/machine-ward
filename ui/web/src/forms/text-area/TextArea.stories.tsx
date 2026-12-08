import { makeLiveEditStory } from "storybook-addon-code-editor";
import { useArgs } from "storybook/preview-api";
import {
    appearanceColorOptions,
    fillVariantOptions,
    textAreaStoryArgs,
    textAreaStoryControls,
} from "@ui";
import { VariantGallery } from "../../storybook/VariantGallery";
import preview from "../../../.storybook/preview";
import { TextArea } from "./TextArea";

const meta = preview.meta({
    title: "Forms/TextArea",
    component: TextArea,
    decorators: [
        (Story, context) => {
            const [, updateArgs] = useArgs();
            return (
                <Story
                    args={{
                        ...context.args,
                        onChange: (value: string) => updateArgs({ value }),
                    }}
                />
            );
        },
    ],
    args: {
        ...textAreaStoryArgs,
        onChange: () => {},
    },
    argTypes: {
        ...textAreaStoryControls,
        onChange: { control: false },
    },
});

export const Playground = meta.story({
    name: "Playground with Live code editor",
});

makeLiveEditStory(Playground, {
    availableImports: { "@web-ui": { TextArea } },
    code: `import { TextArea } from '@web-ui';

export default TextArea;`,
    modifyEditor: (monaco) => monaco.editor.setTheme("vs-dark"),
});

export const Gallery = meta.story({
    argTypes: {
        color: { table: { disable: true } },
        variant: { table: { disable: true } },
    },
    render: (args) => (
        <VariantGallery
            size={args.size}
            colors={appearanceColorOptions}
            variants={fillVariantOptions}
            render={({ color, variant, size }) => (
                <TextArea
                    {...args}
                    color={color}
                    variant={variant}
                    size={size}
                />
            )}
        />
    ),
});
