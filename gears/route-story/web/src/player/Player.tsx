import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import classNames from "classnames";
import { ToolPanelProps, useMultipleTranslations } from "@apparatus";
import { Divider, Dropdown, Icon, NumberInput, Text, Tooltip } from "@web-ui";
import { RecordingButtons } from "./RecordingButtons";
import { Icons, useTheme } from "@ui";
import { useSubjectState } from "@tinker-chest";
import { PlayButton } from "./player-slider/PlayButton";
import { SliderWithMarkers } from "./player-slider/SliderWithMarkers";
import { MarkerButton } from "./player-slider/MarkerButton";
import { usePlaybackPacing, usePlaybackPacingOptions, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useWebMachineWard } from "@web-apparatus";
import { WebRouteStoryProps } from "../model";
import { RecordingTiming } from "../file-input/RecordingTiming";
import styles from './player.module.css';

export const Player: FC<ToolPanelProps<maplibregl.Map> & WebRouteStoryProps> = ({
    gearId,
    translationKey,
    map,
    data$,
    state$,
    routeGeometryData$,
    routeTimes$,
    images$,
    progressMs$,
    viewportRanges$,
    playerOperator,
    imageMarkerOperator,
    fitBoundsHandler,
    animatrix,
    displayedImageCount$,
}) => {
    const [{ isLessThanMd }] = useSubjectState(useTheme().media$);
    const [{ geojson }] = useSubjectState(data$);

    const recordingButtons = (
        <RecordingButtons
            gearId={gearId}
            translationKey={translationKey}
            playerOperator={playerOperator}
        />
    );
    const playButton = <PlayButton gearId={gearId} translationKey={translationKey} playerOperator={playerOperator} />;
    const sliderWithMarkers = (
        <SliderWithMarkers
            gearId={gearId}
            translationKey={translationKey}
            map={map}
            data$={data$}
            state$={state$}
            routeGeometryData$={routeGeometryData$}
            routeTimes$={routeTimes$}
            images$={images$}
            imageMarkerOperator={imageMarkerOperator}
            progressMs$={progressMs$}
            viewportRanges$={viewportRanges$}
            playerOperator={playerOperator}
            fitBoundsHandler={fitBoundsHandler}
            animatrix={animatrix}
            className={!isLessThanMd ? styles['slider-desktop'] : undefined}
        />
    );
    const markerButton = <MarkerButton gearId={gearId} translationKey={translationKey} state$={state$} />;
    const { cartomancer, chronoLens } = useWebMachineWard();
    const { playbackPacing, disabled: pacingDisabled, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const [pacingLabel, pacingTooltip, pacingLockedTooltip, playbackLabel, increaseSpeed, decreaseSpeed] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacingLocked },
        { n: animatrix.namespace, t: animatrix.translationKey.Playback },
        { n: animatrix.namespace, t: animatrix.translationKey.IncreasePlaybackSpeed },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreasePlaybackSpeed },
    ]);
    const pacingOptions = usePlaybackPacingOptions(animatrix);
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const stackFooter = !!geojson && isLessThanMd;
    const pacingDropdown = (
        <Dropdown
            fitTriggerToOptions
            ariaLabel={`${pacingLabel}: ${pacingOptions.find(({ value }) => value === playbackPacing)?.label ?? ''}`}
            tooltip={pacingDisabled ? undefined : pacingTooltip}
            color="tertiary"
            size="xs"
            disabled={pacingDisabled}
            value={playbackPacing}
            options={pacingOptions.map((option) => ({
                ...option,
                icon: option.value === 'distance' ? Icons.NounProject.ChartLineConstant : Icons.NounProject.ChartLineVariable,
            }))}
            onChange={setPlaybackPacing}
        />
    );

    return (
        <>
            {isLessThanMd ? (
                <div className={styles.player}>
                    <div className={styles.buttons}>
                        <div>{recordingButtons}</div>
                        {playButton}
                        <div>{markerButton}</div>
                    </div>
                    <div className={styles.slider}>
                        {sliderWithMarkers}
                    </div>
                </div>
            ) : (
                <div className={classNames(styles.player, styles.lg)}>
                    {recordingButtons}
                    <Divider color="neutral" orientation="vertical" mh="xs" mb="xl" />
                    <div className={styles.slider}>
                        {playButton}
                        {sliderWithMarkers}
                        {markerButton}
                    </div>
                </div>
            )}
            <div className={classNames(styles.footer, stackFooter && styles['footer-stacked'])}>
                <Divider color="tertiary" aria-hidden="true" />
                <div className={styles['footer-controls']}>
                    <div className={styles['footer-pacing']}>
                        <div className={styles['footer-label']}>
                            <Icon src={Icons.NounProject.PlaybackVideo} size="sm" color="tertiary" />
                            <Text as="span" usage="label" color="tertiary">{playbackLabel.toLocaleUpperCase()}</Text>
                            <Divider color="tertiary" orientation="vertical" aria-hidden="true" />
                        </div>
                        <div className={styles['pacing-controls']}>
                            {pacingDisabled ? (
                                <Tooltip color="tertiary" content={pacingLockedTooltip} placement="top">
                                    <div
                                        className={styles['locked-pacing']}
                                        tabIndex={0}
                                        role="group"
                                        aria-label={`${pacingLabel}. ${pacingLockedTooltip}`}
                                    >
                                        {pacingDropdown}
                                    </div>
                                </Tooltip>
                            ) : pacingDropdown}
                            {geojson && (
                                <>
                                    <Divider color="tertiary" orientation="vertical" mr="xs" aria-hidden="true" />
                                    <Tooltip color="tertiary" content={speed?.hint} placement="top">
                                        <span className={styles['speed-icon']} tabIndex={speed ? 0 : undefined}>
                                            <Icon src={Icons.NounProject.Speed} size="sm" color="tertiary" />
                                        </span>
                                    </Tooltip>
                                    {speed ? (
                                        <NumberInput
                                            value={speed.value}
                                            displayValue={speed.displayValue}
                                            min={speed.min}
                                            max={speed.max}
                                            onChange={speed.onChange}
                                            ariaLabel={speed.hint}
                                            stepTooltips={{ increase: increaseSpeed, decrease: decreaseSpeed }}
                                            unit={speed.unit}
                                            size="xs"
                                            color="tertiary"
                                            variant="ghost"
                                            textAlign="right"
                                            autoSelect
                                            commitOnBlur
                                            fitContent
                                        />
                                    ) : <Text usage="label" color="tertiary">–</Text>}
                                </>
                            )}
                        </div>
                    </div>
                    {geojson && (
                        <>
                            <Divider
                                color="tertiary"
                                orientation={stackFooter ? "horizontal" : "vertical"}
                                mr={stackFooter ? undefined : "xs"}
                                aria-hidden="true"
                            />
                            <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$ }} speedHint={speed?.hint} />
                        </>
                    )}
                </div>
            </div>
        </>
    );
};
