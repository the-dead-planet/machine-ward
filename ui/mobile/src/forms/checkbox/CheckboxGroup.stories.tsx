import { ScrollView, View } from "react-native";
import { appearanceColorOptions, CheckboxGroupProps, checkboxGroupStoryArgs, checkboxGroupStoryControls, cornerOptions, fillVariantOptions } from "@ui";
import { Text } from "../../design-system/typography";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { CheckboxGroup } from "./CheckboxGroup";

const story: MobileStoryDefinition<CheckboxGroupProps<string>> = {
    args: { ...checkboxGroupStoryArgs, onChange: () => {} },
    controls: checkboxGroupStoryControls,
    galleryEditableControls: ["label", "value", "disabled"],
    renderPlayground: (args, updateArgs) => (
        <CheckboxGroup {...args} onChange={(value) => updateArgs({ value })} />
    ),
    renderGallery: (args, updateArgs) => (
        <ScrollView>
            {cornerOptions.map((corners) => (
                <View key={corners}>
                    <Text usage="header">{corners}</Text>
                    <VariantGallery
                        size={args.size}
                        colors={appearanceColorOptions}
                        variants={fillVariantOptions}
                        scrollEnabled={false}
                        render={(appearance) => (
                            <CheckboxGroup {...args} {...appearance} corners={corners} onChange={(value) => updateArgs({ value })} />
                        )}
                    />
                </View>
            ))}
        </ScrollView>
    ),
};

export default story;
