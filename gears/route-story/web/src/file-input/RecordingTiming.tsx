import { FC, Fragment } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Button, Icon, Text, Tooltip, useStepRepeatButton } from "@web-ui";
import { useSubjectState } from "@tinker-chest";
import { FontType, Icons, useTheme } from "@ui";
import { playerPacingLayout, RecordingTimingTerm, recordingTimeColumns, useRecordingDurationSteps, useRecordingTiming } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../model";
import styles from './file-input.module.css';

export const RecordingTiming: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$">> = ({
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
        timingLabel,
        durationConfigurationLabel,
        routeDurationLabel,
        imagesLabel,
        imagePauseLabel,
        totalLabel,
        estimateHint,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.Timing },
        { n: gearId, t: translationKey.PlaybackDurationConfiguration },
        { n: animatrix.namespace, t: animatrix.translationKey.RoutePlaybackDuration },
        { n: gearId, t: translationKey.Images },
        { n: animatrix.namespace, t: animatrix.translationKey.ImagePauseDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.EstimatedRecordingDuration },
        { n: animatrix.namespace, t: animatrix.translationKey.RecordingDurationEstimateHint },
    ]);
    const routeSteps = durationSteps('routePlaybackDuration', routePlaybackDuration);
    const pauseSteps = durationSteps('displayImageDuration', displayImageDuration);
    const getRouteStepProps = useStepRepeatButton(routeSteps.options);
    const getPauseStepProps = useStepRepeatButton(pauseSteps.options);
    const items: (RecordingTimingTerm & {
        label: string;
        isTotal?: boolean;
        steps?: typeof routeSteps.buttons;
        getStepProps?: typeof getRouteStepProps;
    })[] = [
        { ...terms.route, label: routeDurationLabel, steps: routeSteps.buttons, getStepProps: getRouteStepProps },
        { ...terms.photos, label: imagesLabel },
        { ...terms.pause, label: imagePauseLabel, steps: pauseSteps.buttons, getStepProps: getPauseStepProps },
        { ...terms.total, label: totalLabel, isTotal: true },
    ];

    return (
        <div
            className={isLessThanMd ? `${styles['recording-timing']} ${styles['recording-timing-narrow']}` : styles['recording-timing']}
            style={{ marginInlineEnd: trackInset }}
        >
            <Tooltip color="tertiary" content={durationConfigurationLabel} placement="top">
                <span className={styles['equation-term']} tabIndex={0} role="img" aria-label={durationConfigurationLabel}>
                    <Icon src={Icons.NounProject.Duration} color="tertiary" size="sm" />
                </span>
            </Tooltip>
            <div className={styles['equation']} role="group" aria-label={timingLabel}>
                {items.map(({ label, value, icon, operator, steps, getStepProps, isTotal }) => (
                    <Fragment key={label}>
                        <span className={styles['equation-term']}>
                            <Tooltip color="tertiary" content={isTotal ? estimateHint : label} placement="top">
                                <span className={styles['equation-term']} tabIndex={0}>
                                    {icon && <Icon src={Icons.NounProject.ImageMarker} color="tertiary" width={13} height={13} />}
                                    <Text
                                        as="span"
                                        usage="label"
                                        color="tertiary"
                                        fontType={FontType.Numeric}
                                        tabular
                                        align="right"
                                        style={icon ? undefined : { minInlineSize: `${recordingTimeColumns(value)}ch` }}
                                    >
                                        {isTotal ? <output aria-label={label}>{value}</output> : value}
                                    </Text>
                                </span>
                            </Tooltip>
                            {steps && getStepProps && (
                                <span className={styles['duration-steps']}>
                                    {steps.map(({ direction, label: stepLabel, disabled }) => (
                                        <Button
                                            key={direction}
                                            {...getStepProps(direction)}
                                            icon={Icons.NounProject.ChevronDownSingle}
                                            fitContent
                                            iconSize={7}
                                            iconRotateZ={direction > 0 ? 180 : 0}
                                            type="button"
                                            size="xs"
                                            color="tertiary"
                                            variant="ghost"
                                            aria-label={stepLabel}
                                            tooltip={stepLabel}
                                            tooltipPlacement={direction > 0 ? "top" : "bottom"}
                                            showTooltipConnection
                                            disabled={disabled}
                                        />
                                    ))}
                                </span>
                            )}
                        </span>
                        {operator && (
                            <Text as="span" usage="label" color="tertiary" fontType={FontType.Numeric}>
                                {operator}
                            </Text>
                        )}
                    </Fragment>
                ))}
            </div>
        </div>
    );
};
