import { ScrollView, View } from "react-native";
import { appearanceColorOptions, cornerOptions, fillVariantOptions, RadioGroupProps, radioGroupStoryArgs, radioGroupStoryControls } from "@ui";
import { Text } from "../../design-system/typography";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { RadioGroup } from "./RadioGroup";

const story: MobileStoryDefinition<RadioGroupProps<string>> = {
    args: { ...radioGroupStoryArgs, onChange: () => {} },
    controls: radioGroupStoryControls,
    galleryEditableControls: ["label", "value", "disabled"],
    renderPlayground: (args, updateArgs) => (
        <RadioGroup {...args} onChange={(value) => updateArgs({ value })} />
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
                            <RadioGroup {...args} {...appearance} corners={corners} onChange={(value) => updateArgs({ value })} />
                        )}
                    />
                </View>
            ))}
        </ScrollView>
    ),
};

export default story;
