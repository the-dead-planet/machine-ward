import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Text, Tooltip } from "@mobile-ui";
import { FontType, Icons } from "@ui";
import { getRecordingDurationInput, playbackStepControlLayout, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    timing: {
        alignSelf: "stretch",
    },
});

export const RecordingTiming: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$">> = ({
    gearId, translationKey, animatrix, displayedImageCount$,
}) => {
    const { animationControls, displayedImageCount } = useRecordingTiming(animatrix, displayedImageCount$);
    const [durationConfigurationLabel, routeDurationLabel, imagesLabel, imagePauseLabel, increaseRoute, decreaseRoute, increasePause, decreasePause] = useMultipleTranslations([
        { n: gearId, t: translationKey.PlaybackDurationConfiguration },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: gearId, t: translationKey.Images },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreaseRoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreaseRoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreaseImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreaseImagePauseDuration },
    ]);

    return (
        <View style={[styles.row, styles.timing]}>
            <Tooltip color="tertiary" content={durationConfigurationLabel} placement="top">
                <View accessible accessibilityRole="image" accessibilityLabel={durationConfigurationLabel}>
                    <Icon icon={Icons.NounProject.RouteTime} color="tertiary" size="sm" />
                </View>
            </Tooltip>
            <NumberInput
                {...getRecordingDurationInput(animatrix, 'routePlaybackDuration', animationControls.routePlaybackDuration)}
                clampToBounds
                size="xs"
                color="tertiary"
                variant="ghost"
                unit="s"
                textAlign="right"
                autoSelect
                fitContent
                ariaLabel={routeDurationLabel}
                {...playbackStepControlLayout}
                stepTooltips={{ increase: increaseRoute, decrease: decreaseRoute }}
                stepTooltipPlacement="top"
            />
            <Divider color="tertiary" orientation="vertical" mr="xs" />
            <Tooltip color="tertiary" content={imagePauseLabel} placement="top">
                <View style={styles.row} accessible accessibilityLabel={`${imagesLabel}: ${displayedImageCount ?? '–'}`}>
                    <Icon icon={Icons.NounProject.ImageMarker} color="tertiary" width={13} height={13} />
                    <Text usage="label" color="tertiary" fontType={FontType.Numeric} tabular>
                        {displayedImageCount ?? '–'} ×
                    </Text>
                </View>
            </Tooltip>
            <NumberInput
                {...getRecordingDurationInput(animatrix, 'displayImageDuration', animationControls.displayImageDuration)}
                size="xs"
                color="tertiary"
                variant="ghost"
                unit="s"
                textAlign="right"
                autoSelect
                fitContent
                ariaLabel={imagePauseLabel}
                {...playbackStepControlLayout}
                stepTooltips={{ increase: increasePause, decrease: decreasePause }}
                stepTooltipPlacement="top"
            />
        </View>
    );
};
