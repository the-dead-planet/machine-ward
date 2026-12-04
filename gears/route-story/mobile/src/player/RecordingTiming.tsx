import { FC, Fragment } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Button, Icon, Text, Tooltip } from "@mobile-ui";
import { useSubjectState } from "@tinker-chest";
import { FontType, Icons, typographyUsageSpecifications, useStepRepeat, useTheme } from "@ui";
import { playerPacingLayout, RecordingTimingTerm, recordingTimeColumns, useRecordingDurationSteps, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";

const styles = StyleSheet.create({
    recordingTiming: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginStart: "auto",
        flexShrink: 1,
    },
    recordingTimingNarrow: {
        top: -4,
    },
    equation: {
        flexShrink: 1,
        flexWrap: "wrap",
        justifyContent: "flex-end",
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    equationTerm: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    equationItem: {
        columnGap: 2,
    },
});

export const RecordingTiming: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$">> = ({
    gearId,
    translationKey,
    animatrix,
    displayedImageCount$,
}) => {
    const theme = useTheme();
    const [{ isLessThanMd }] = useSubjectState(theme.media$);
    const trackInset = theme.sizes.control.sm.thumbSize / 2
        + (isLessThanMd ? 0 : playerPacingLayout.width + playerPacingLayout.gap);
    const { animationControls, terms } = useRecordingTiming(animatrix, displayedImageCount$);
    const { routePlaybackDuration, displayImageDuration } = animationControls;
    const durationSteps = useRecordingDurationSteps(animatrix);

    const [
        durationConfigurationLabel,
        routeDurationLabel,
        imagesLabel,
        imagePauseLabel,
        totalLabel,
        estimateHint,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.PlaybackDurationConfiguration },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: gearId, t: translationKey.Images },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.EstimatedRecordingDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.RecordingDurationEstimateHint },
    ]);
    const routeSteps = durationSteps('routePlaybackDuration', routePlaybackDuration);
    const pauseSteps = durationSteps('displayImageDuration', displayImageDuration);
    const routeRepeat = useStepRepeat(routeSteps.options);
    const pauseRepeat = useStepRepeat(pauseSteps.options);
    const items: (RecordingTimingTerm & {
        label: string;
        isTotal?: boolean;
        steps?: typeof routeSteps.buttons;
        repeat?: typeof routeRepeat;
    })[] = [
        { ...terms.route, label: routeDurationLabel, steps: routeSteps.buttons, repeat: routeRepeat },
        { ...terms.photos, label: imagesLabel },
        { ...terms.pause, label: imagePauseLabel, steps: pauseSteps.buttons, repeat: pauseRepeat },
        { ...terms.total, label: totalLabel, isTotal: true },
    ];

    return (
        <View style={[styles.recordingTiming, isLessThanMd && styles.recordingTimingNarrow, { marginEnd: trackInset }]}>
            <Tooltip color="tertiary" content={durationConfigurationLabel} placement="top">
                <View accessible accessibilityRole="image" accessibilityLabel={durationConfigurationLabel}>
                    <Icon icon={Icons.NounProject.Duration} color="tertiary" size="sm" />
                </View>
            </Tooltip>
            <View style={styles.equation}>
                {items.map(({ label, value, icon, operator, steps, repeat, isTotal }) => (
                    <Fragment key={label}>
                        <View style={[styles.equationTerm, styles.equationItem]}>
                            <Tooltip color="tertiary" content={isTotal ? estimateHint : label} placement="top">
                                <View
                                    style={styles.equationTerm}
                                    accessible
                                    accessibilityLabel={`${label}: ${value}`}
                                    accessibilityLiveRegion={isTotal ? 'polite' : undefined}
                                >
                                    {icon && <Icon icon={Icons.NounProject.ImageMarker} color="tertiary" width={13} height={13} />}
                                    <Text
                                        usage="label"
                                        color="tertiary"
                                        fontType={FontType.Numeric}
                                        tabular
                                        style={icon ? undefined : {
                                            minWidth: recordingTimeColumns(value) * typographyUsageSpecifications.label.fontSize / 2,
                                            textAlign: 'right',
                                        }}
                                    >
                                        {value}
                                    </Text>
                                </View>
                            </Tooltip>
                            {steps && repeat && (
                                <View>
                                    {steps.map(({ direction, label: stepLabel, disabled }) => (
                                        <Button
                                            key={direction}
                                            icon={Icons.NounProject.ChevronDownSingle}
                                            iconRotateZ={direction > 0 ? 180 : 0}
                                            fitContent
                                            iconSize={7}
                                            size="xs"
                                            color="tertiary"
                                            variant="ghost"
                                            accessibilityLabel={stepLabel}
                                            tooltip={stepLabel}
                                            tooltipPlacement={direction > 0 ? "top" : "bottom"}
                                            showTooltipConnection
                                            disabled={disabled}
                                            onPressIn={() => repeat.start(direction)}
                                            onPressOut={repeat.stop}
                                            accessibilityActions={[{ name: 'activate' }]}
                                            onAccessibilityAction={(event) => {
                                                if (!disabled && event.nativeEvent.actionName === 'activate') {
                                                    repeat.changeBy(direction);
                                                }
                                            }}
                                        />
                                    ))}
                                </View>
                            )}
                        </View>
                        {operator && (
                            <Text usage="label" color="tertiary" fontType={FontType.Numeric}>
                                {operator}
                            </Text>
                        )}
                    </Fragment>
                ))}
            </View>
        </View>
    );
};
