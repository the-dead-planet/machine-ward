import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import classNames from "classnames";
import { ToolPanelProps } from "@apparatus";
import { Divider } from "@web-ui";
import { useTheme } from "@ui";
import { useSubjectState } from "@tinker-chest";
import { WebRouteStoryProps } from "../model";
import { PlaybackBar } from "./playback-bar/PlaybackBar";
import { RecordingButtons } from "./RecordingButtons";
import { InlineRouteName } from "../file-input/InlineRouteName";
import { RouteNameFooter } from "../file-input/RouteNameFooter";
import { RouteUploads } from "../file-input/RouteUploads";
import { PlayButton } from "./player-slider/PlayButton";
import { SliderWithMarkers } from "./player-slider/SliderWithMarkers";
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
    playbackPresets,
    fileOperator,
    renameRoute,
}) => {
    const [{ geojson }] = useSubjectState(data$);
    const [{ isLessThanMd, isLessThanSm }] = useSubjectState(useTheme().media$);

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
    const routeControls = { gearId, translationKey, data$, fileOperator };
    const uploads = <RouteUploads {...routeControls} map={map} />;
    const routeNameProps = { ...routeControls, renameRoute };

    return (
        <div onClickCapture={(event) => {
            if (event.target instanceof Element && !event.target.closest("[data-route-image-marker]")) {
                imageMarkerOperator.clearImageMarkerSelection();
            }
        }}>
            {isLessThanMd ? (
                <div className={styles.player}>
                    <div className={styles.buttons}>
                        <div>{recordingButtons}</div>
                        {playButton}
                        <div>{uploads}</div>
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
                        {uploads}
                    </div>
                </div>
            )}
            <PlaybackBar
                {...{ gearId, translationKey, data$, routeTimes$, animatrix, displayedImageCount$, playbackPresets }}
                compact={isLessThanSm}
                showControls={!!geojson}
                inlineRouteName={!isLessThanMd}
                routeName={isLessThanMd
                    ? <RouteNameFooter {...routeNameProps} />
                    : <InlineRouteName {...routeNameProps} />}
            />
        </div>
    );
};
