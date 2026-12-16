import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Text, Tooltip } from "@web-ui";
import { FontType, Icons } from "@ui";
import { getRecordingDurationInput, playbackStepControlLayout, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import styles from './recording-timing.module.css';

export const RecordingTiming: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { speedHint?: string }> = ({
    gearId, translationKey, animatrix, displayedImageCount$, speedHint,
}) => {
    const { animationControls, displayedImageCount, formattedTotal } = useRecordingTiming(animatrix, displayedImageCount$);
    const [timingLabel, durationConfigurationLabel, routeDurationLabel, imagePauseLabel, totalLabel, estimateHint, increaseRoute, decreaseRoute, increasePause, decreasePause] = useMultipleTranslations([
        { n: gearId, t: translationKey.Timing },
        { n: gearId, t: translationKey.PlaybackDurationConfiguration },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.EstimatedRecordingDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.RecordingDurationEstimateHint },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreaseRoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreaseRoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreaseImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreaseImagePauseDuration },
    ]);

    return (
        <div className={styles['recording-timing']}>
            <Tooltip color="tertiary" content={durationConfigurationLabel} placement="top">
                <span className={styles['equation-term']} tabIndex={0} role="img" aria-label={durationConfigurationLabel}>
                    <Icon src={Icons.NounProject.RouteTime} color="tertiary" size="sm" />
                </span>
            </Tooltip>
            <div className={styles.equation} role="group" aria-label={timingLabel}>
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
                <Divider color="tertiary" orientation="vertical" mr="xs" aria-hidden="true" />
                <Tooltip color="tertiary" content={imagePauseLabel} placement="top">
                    <span className={styles['equation-term']} tabIndex={0}>
                        <Icon src={Icons.NounProject.ImageMarker} color="tertiary" width={13} height={13} />
                        <Text as="span" usage="label" color="tertiary" fontType={FontType.Numeric} tabular>
                            {displayedImageCount ?? '–'} ×
                        </Text>
                    </span>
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
                <Divider color="tertiary" orientation="vertical" mr="xs" aria-hidden="true" />
                <Tooltip color="tertiary" content={speedHint ? `${estimateHint} ${speedHint}` : estimateHint} placement="top">
                    <span className={styles['equation-term']} tabIndex={0}>
                        <Icon src={Icons.NounProject.Duration} color="tertiary" size="sm" />
                        <Text className={styles.total} as="span" usage="label" color="tertiary" fontType={FontType.Numeric} tabular>
                            <span aria-hidden="true">~ </span><output aria-label={totalLabel}>{formattedTotal}</output>
                        </Text>
                    </span>
                </Tooltip>
            </div>
        </div>
    );
};
