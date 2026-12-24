import { FC } from "react";
import classNames from "classnames";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Panel, Text, Tooltip } from "@web-ui";
import { FontType, Icons } from "@ui";
import { getRecordingDurationInput, PLAYBACK_CONTROL_SIZE, playbackStepControlLayout, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import styles from './recording-timing.module.css';

export const RecordingTiming: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId, translationKey, animatrix, displayedImageCount$, compact,
}) => {
    const { animationControls, displayedImageCount } = useRecordingTiming(animatrix, displayedImageCount$);
    const [timingLabel, routeDurationTooltip, routeDurationLabel, imagePauseLabel] = useMultipleTranslations([
        { n: gearId, t: translationKey.Timing },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDurationTooltip },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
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
                    <Tooltip color="tertiary" content={routeDurationTooltip} placement="top">
                        <span className={styles['equation-term']} tabIndex={0} role="img" aria-label={routeDurationLabel}>
                            <Icon src={Icons.NounProject.RouteTime} size="sm" />
                        </span>
                    </Tooltip>
                }
                clampToBounds
                size={PLAYBACK_CONTROL_SIZE}
                color="tertiary"
                variant="ghost"
                unit="s"
                textAlign="right"
                autoSelect
                fitContent
                ariaLabel={routeDurationLabel}
                {...playbackStepControlLayout}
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
                                {displayedImageCount ?? '–'}×
                            </Text>
                        </span>
                    </Tooltip>
                }
                size={PLAYBACK_CONTROL_SIZE}
                color="tertiary"
                variant="ghost"
                unit="s"
                textAlign="right"
                autoSelect
                fitContent
                ariaLabel={imagePauseLabel}
                {...playbackStepControlLayout}
            />
        </Panel>
    );
};
