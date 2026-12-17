import { ScrollView, View } from "react-native";
import { appearanceColorOptions, buttonCorners, buttonGroupStoryArgs, buttonGroupStoryControls, buttonGroupVariants, Icons } from "@ui";
import { Text } from "../../design-system/typography";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { RadioButtonGroup } from "./RadioButtonGroup";

const story: MobileStoryDefinition<Parameters<typeof RadioButtonGroup>[0]> = {
    args: {
        ...buttonGroupStoryArgs,
        label: "Playback pacing",
        options: [
            { value: "constant", label: "Constant", icon: Icons.NounProject.ChartLineConstant, tooltip: "Play at a constant speed" },
            { value: "timeline", label: "Timeline", icon: Icons.NounProject.ChartLineVariable, tooltip: "Follow recorded timing" },
        ],
        value: "constant",
        onChange: () => {},
    },
    controls: {
        ...buttonGroupStoryControls,
        value: { control: "select", options: ["constant", "timeline"] },
    },
    galleryEditableControls: ["label", "value", "disabled", "iconOnly"],
    renderPlayground: (args, updateArgs) => (
        <RadioButtonGroup {...args} onChange={(value) => updateArgs({ value })} />
    ),
    renderGallery: (args, updateArgs) => (
        <ScrollView>
            {buttonCorners.map((corners) => (
                <View key={corners}>
                    <Text usage="header">{corners}</Text>
                    <VariantGallery
                        size={args.size}
                        colors={appearanceColorOptions}
                        variants={buttonGroupVariants}
                        scrollEnabled={false}
                        stackVariants
                        render={(appearance) => (
                            <RadioButtonGroup {...args} {...appearance} corners={corners} onChange={(value) => updateArgs({ value })} />
                        )}
                    />
                </View>
            ))}
        </ScrollView>
    ),
};

export default story;
