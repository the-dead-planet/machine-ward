import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Panel, Text, Tooltip } from "@mobile-ui";
import { FontType, Icons, useTheme } from "@ui";
import { getRecordingDurationInput, playbackStepControlLayout, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

const additionDiameter = 10;

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    timing: {
        alignSelf: "stretch",
    },
    timingPadded: {
        paddingStart: 2,
        paddingEnd: 8,
    },
    additionDivider: {
        flexDirection: "row",
        alignSelf: "stretch",
        alignItems: "center",
        justifyContent: "center",
        width: additionDiameter,
    },
    additionMark: {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: [{ translateX: -additionDiameter / 2 }, { translateY: -additionDiameter / 2 }],
        width: additionDiameter,
        height: additionDiameter,
        borderRadius: additionDiameter / 2,
        alignItems: "center",
        justifyContent: "center",
    },
});

export const RecordingTiming: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId, translationKey, animatrix, displayedImageCount$, compact,
}) => {
    const additionAppearance = useTheme().resolveAppearance("fill", "tertiary");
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
        <Panel color="tertiary" variant="inset" style={[styles.row, styles.timing, !compact && styles.timingPadded]}>
            <NumberInput
                {...getRecordingDurationInput(animatrix, 'routePlaybackDuration', animationControls.routePlaybackDuration)}
                prepend={(glyphColor) => (
                    <Tooltip color="tertiary" content={durationConfigurationLabel} placement="top">
                        <View accessible accessibilityRole="image" accessibilityLabel={durationConfigurationLabel}>
                            <Icon icon={Icons.NounProject.RouteTime} color={glyphColor} size="sm" />
                        </View>
                    </Tooltip>
                )}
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
            <View style={styles.additionDivider}>
                <Divider color="tertiary" orientation="vertical" />
                <View
                    style={[styles.additionMark, { backgroundColor: additionAppearance.surface }]}
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel="+"
                >
                    <Icon icon={Icons.NounProject.PlusMini} width={8} height={8} color={additionAppearance.glyphs} />
                </View>
            </View>
            <NumberInput
                {...getRecordingDurationInput(animatrix, 'displayImageDuration', animationControls.displayImageDuration)}
                prepend={(glyphColor) => (
                    <Tooltip color="tertiary" content={imagePauseLabel} placement="top">
                        <View style={styles.row} accessible accessibilityLabel={`${imagesLabel}: ${displayedImageCount ?? '–'}`}>
                            <Icon icon={Icons.NounProject.ImageMarker} color={glyphColor} width={13} height={13} />
                            <Text usage="label" style={{ color: glyphColor }} fontType={FontType.Numeric} tabular>
                                {displayedImageCount ?? '–'} ×
                            </Text>
                        </View>
                    </Tooltip>
                )}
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
        </Panel>
    );
};
