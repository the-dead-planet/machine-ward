import { FC } from "react";
import classNames from "classnames";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Panel, Text, Tooltip } from "@web-ui";
import { FontType, Icons } from "@ui";
import { getRecordingDurationInput, playbackStepControlLayout, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import styles from './recording-timing.module.css';

export const RecordingTiming: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId, translationKey, animatrix, displayedImageCount$, compact,
}) => {
    const { animationControls, displayedImageCount } = useRecordingTiming(animatrix, displayedImageCount$);
    const [timingLabel, durationConfigurationLabel, routeDurationLabel, imagePauseLabel, increaseRoute, decreaseRoute, increasePause, decreasePause] = useMultipleTranslations([
        { n: gearId, t: translationKey.Timing },
        { n: gearId, t: translationKey.PlaybackDurationConfiguration },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreaseRoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreaseRoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreaseImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreaseImagePauseDuration },
    ]);

    return (
        <Panel
            className={classNames(styles['recording-timing'], !compact && styles['recording-timing-padded'])}
            color="tertiary"
            variant="inset"
            role="group"
            aria-label={timingLabel}
        >
            <NumberInput
                {...getRecordingDurationInput(animatrix, 'routePlaybackDuration', animationControls.routePlaybackDuration)}
                prepend={
                    <Tooltip color="tertiary" content={durationConfigurationLabel} placement="top">
                        <span className={styles['equation-term']} tabIndex={0} role="img" aria-label={durationConfigurationLabel}>
                            <Icon src={Icons.NounProject.RouteTime} size="sm" />
                        </span>
                    </Tooltip>
                }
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
            <div className={styles['addition-divider']}>
                <Divider color="tertiary" orientation="vertical" aria-hidden="true" />
                <span
                    className={styles['addition-mark']}
                    data-appearance-color="tertiary"
                    data-appearance-variant="fill"
                    role="img"
                    aria-label="+"
                >
                    <Icon src={Icons.NounProject.PlusMini} width={8} height={8} />
                </span>
            </div>
            <NumberInput
                {...getRecordingDurationInput(animatrix, 'displayImageDuration', animationControls.displayImageDuration)}
                prepend={
                    <Tooltip color="tertiary" content={imagePauseLabel} placement="top">
                        <span className={styles['equation-term']} tabIndex={0}>
                            <Icon src={Icons.NounProject.ImageMarker} width={13} height={13} />
                            <Text as="span" usage="label" className={styles['image-count']} fontType={FontType.Numeric} tabular>
                                {displayedImageCount ?? '–'} ×
                            </Text>
                        </span>
                    </Tooltip>
                }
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
