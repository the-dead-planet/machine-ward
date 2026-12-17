import { ScrollView, View } from "react-native";
import { appearanceColorOptions, buttonCorners, buttonGroupStoryArgs, buttonGroupStoryControls, buttonGroupVariants, Icons } from "@ui";
import { Text } from "../../design-system/typography";
import { MobileStoryDefinition } from "../../storybook/model";
import { VariantGallery } from "../../storybook/VariantGallery";
import { CheckboxButtonGroup } from "./CheckboxButtonGroup";

const story: MobileStoryDefinition<Parameters<typeof CheckboxButtonGroup>[0]> = {
    args: {
        ...buttonGroupStoryArgs,
        label: "Route overlays",
        options: [
            { value: "photos", label: "Photos", icon: Icons.NounProject.ImageMarker, tooltip: "Show route photos" },
            { value: "timing", label: "Timing", icon: Icons.NounProject.RouteTime, tooltip: "Show route timing" },
        ],
        value: ["photos"],
        onChange: () => {},
    },
    controls: {
        ...buttonGroupStoryControls,
        value: { control: "object" },
    },
    galleryEditableControls: ["label", "value", "disabled", "iconOnly"],
    renderPlayground: (args, updateArgs) => (
        <CheckboxButtonGroup {...args} onChange={(value) => updateArgs({ value })} />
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
                            <CheckboxButtonGroup {...args} {...appearance} corners={corners} onChange={(value) => updateArgs({ value })} />
                        )}
                    />
                </View>
            ))}
        </ScrollView>
    ),
};

export default story;
