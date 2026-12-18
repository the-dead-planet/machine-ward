import { FC } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { draggingImage$, RouteStoryTranslationKey, sliderMarkerSpecification, SliderMarkerReadoutProps, useSliderMarkerReadout } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Icons, useTheme } from "@ui";
import { Button, Panel } from "@mobile-ui";
import { PlayerPositionReadout } from "../PlayerPositionReadout";
import { styles as sharedStyles } from "./slider-markers.styles";

const styles = StyleSheet.create({
    readout: {
        position: "absolute",
        top: sharedStyles.panToButton.top,
        transform: [{ translateY: "-100%" }],
        width: 260,
    },
    panel: {
        alignSelf: "flex-start",
        maxWidth: "100%",
        paddingHorizontal: 4,
        paddingVertical: 2,
    },
});

interface Props extends SliderMarkerReadoutProps {
    position: Animated.Value;
    gearId: string;
    translationKey: typeof RouteStoryTranslationKey;
}

export const DraggedSliderMarker: FC<Props> = ({ position, gearId, translationKey, ...props }) => {
    const preview = useSliderMarkerReadout(props);
    const [draggingImage] = useSubjectState(draggingImage$);
    const [label] = useMultipleTranslations([{ n: gearId, t: translationKey.PanToImage }]);
    const theme = useTheme();
    const specification = sliderMarkerSpecification;
    const color = theme.color(specification.color, specification.highlightedShade);
    const borderColor = theme.color(specification.color, specification.borderShade);
    
    if (draggingImage === null || !preview) {
        return null;
    }

    return (
        <Animated.View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[
                sharedStyles.marker,
                {
                    left: draggingImage.interaction === "map"
                        ? `${preview.position}%`
                        : position.interpolate({
                            inputRange: [0, 100],
                            outputRange: ["0%", "100%"],
                        }),
                },
            ]}
        >
            <View style={styles.readout}>
                <Panel color="tertiary" variant="fill-inverse" style={styles.panel}>
                    <PlayerPositionReadout {...preview} />
                </Panel>
            </View>
            <Button icon={Icons.NounProject.Target} size="xs" color="tertiary" accessibilityLabel={label} style={sharedStyles.panToButton} />
            <View style={[sharedStyles.markerLine, { borderColor }]}>
                <View style={[sharedStyles.markerLineFill, { backgroundColor: color }]} />
            </View>
            <View style={[sharedStyles.markerHead, { borderColor }]}>
                <View style={[sharedStyles.markerHeadFill, { backgroundColor: color }]} />
            </View>
        </Animated.View>
    );
};
