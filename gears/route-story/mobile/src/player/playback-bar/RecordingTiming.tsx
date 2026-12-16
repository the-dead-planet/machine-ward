import { FC } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Text, Tooltip } from "@mobile-ui";
import { FontType, Icons, typographyUsageSpecifications } from "@ui";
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
    total: {
        textAlign: "right",
    },
});

export const RecordingTiming: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { speedHint?: string }> = ({
    gearId, translationKey, animatrix, displayedImageCount$, speedHint,
}) => {
    const { fontScale } = useWindowDimensions();
    const totalWidth = Math.ceil(13 * typographyUsageSpecifications.label.fontSize * fontScale / 2);
    const { animationControls, displayedImageCount, formattedTotal } = useRecordingTiming(animatrix, displayedImageCount$);
    const [durationConfigurationLabel, routeDurationLabel, imagesLabel, imagePauseLabel, totalLabel, estimateHint, increaseRoute, decreaseRoute, increasePause, decreasePause] = useMultipleTranslations([
        { n: gearId, t: translationKey.PlaybackDurationConfiguration },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: gearId, t: translationKey.Images },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.EstimatedRecordingDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.RecordingDurationEstimateHint },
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
            <Divider color="tertiary" orientation="vertical" mr="xs" />
            <Tooltip color="tertiary" content={speedHint ? `${estimateHint} ${speedHint}` : estimateHint} placement="top">
                <View style={styles.row} accessible accessibilityLabel={`${totalLabel}: ${formattedTotal}`} accessibilityLiveRegion="polite">
                    <Icon icon={Icons.NounProject.Duration} color="tertiary" size="sm" />
                    <Text
                        usage="label"
                        color="tertiary"
                        fontType={FontType.Numeric}
                        tabular
                        numberOfLines={1}
                        style={[styles.total, { width: totalWidth }]}
                    >
                        ~ {formattedTotal}
                    </Text>
                </View>
            </Tooltip>
        </View>
    );
};
