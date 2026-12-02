import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import classNames from "classnames";
import { ToolPanelProps, useMultipleTranslations } from "@apparatus";
import { Divider, Dropdown } from "@web-ui";
import { RecordingButtons } from "./RecordingButtons";
import { Icons, useTheme } from "@ui";
import { useSubjectState } from "@tinker-chest";
import { PlayButton } from "./player-slider/PlayButton";
import { SliderWithMarkers } from "./player-slider/SliderWithMarkers";
// import { MarkerButton } from "./player-slider/MarkerButton";
import { playerPacingLayout, usePlaybackPacing, usePlaybackPacingOptions } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useWebMachineWard } from "@web-apparatus";
import { WebRouteStoryProps } from "../model";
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
}) => {
    const theme = useTheme();
    const [media] = useSubjectState(theme.media$);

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
            className={!media.isLessThanMd ? styles['slider-desktop'] : undefined}
        />
    );
    // Keep the default player focused on essentials; saved-state restoration keeps markers visible while this toggle is hidden.
    // const markerButton = <MarkerButton gearId={gearId} translationKey={translationKey} state$={state$} />;
    const { chronoLens } = useWebMachineWard();
    const { playbackPacing, disabled: pacingDisabled, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const [pacingLabel, pacingTooltip] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
    ]);
    const pacingOptions = usePlaybackPacingOptions(animatrix);
    const pacingDropdown = (
        <Dropdown
            style={{ flex: `0 0 ${playerPacingLayout.width}px`, width: playerPacingLayout.width }}
            ariaLabel={pacingLabel}
            tooltip={pacingTooltip}
            color="tertiary"
            size="xs"
            iconOnly
            disabled={pacingDisabled}
            value={playbackPacing}
            options={pacingOptions.map((option) => ({
                ...option,
                icon: option.value === 'distance' ? Icons.NounProject.ChartLineConstant : Icons.NounProject.ChartLineVariable,
            }))}
            onChange={setPlaybackPacing}
        />
    );

    if (media.isLessThanMd) {
        return (
            <div className={styles.player}>
                <div className={styles.buttons}>
                    <div>
                        {recordingButtons}
                    </div>
                    {playButton}
                    <div>
                        {/* {markerButton} */}
                        {pacingDropdown}
                    </div>
                </div>
                <div className={styles['slider']}>
                    {sliderWithMarkers}
                </div>
            </div>
        );
    }

    return (
        <div className={classNames(styles.player, styles.lg)}>
            {recordingButtons}
            <Divider color="neutral" orientation="vertical" mh="xs" mb="xl" />
            <div className={styles['slider']} style={{ columnGap: playerPacingLayout.gap }}>
                {playButton}
                {sliderWithMarkers}
                {/* {markerButton} */}
                {pacingDropdown}
            </div>
        </div>
    );
};
