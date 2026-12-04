import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { OverlayComponentProps, useMultipleTranslations } from "@apparatus";
import { Icons, useTheme } from "@ui";
import { useSubjectState } from "@tinker-chest";
import { Divider, Dropdown, Icon } from "@mobile-ui";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { RecordingButtons } from "./RecordingButtons";
import { PlayButton } from "./player-slider/PlayButton";
import { SliderWithMarkers } from "./player-slider/SliderWithMarkers";
// import { MarkerButton } from "./player-slider/MarkerButton";
import { playerPacingLayout, usePlaybackPacing, usePlaybackPacingOptions } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";
import { RecordingTiming } from "./RecordingTiming";

const styles = StyleSheet.create({
    player: {
        flexDirection: "column",
        alignItems: "stretch",
        columnGap: 10,
        rowGap: 5,
        paddingHorizontal: 15,
        paddingVertical: 5,
        marginTop: 5,
    },
    lg: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginTop: 15,
    },
    slider: {
        flex: 1,
        flexDirection: "row",
        columnGap: 18,
        width: "100%",
    },
    sliderDesktop: {
        marginTop: -15,
    },
    sliderBelowTiming: {
        marginTop: 0,
    },
    buttons: {
        flexDirection: "row",
        alignItems: "flex-start",
        columnGap: 10,
        paddingTop: 10,
    },
    buttonGroup: {
        flex: 1,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "flex-start",
        columnGap: 10,
    },
    buttonGroupEnd: {
        justifyContent: "flex-end",
    },
});

export const Player: FC<OverlayComponentProps<MobileMap> & MobileRouteStoryProps> = ({
    gearId,
    translationKey,
    map,
    data$,
    state$,
    routeGeometryData$,
    images$,
    routeTimes$,
    progressMs$,
    viewportRanges$,
    playerOperator,
    imageMarkerOperator,
    animatrix,
    displayedImageCount$,
    fitBoundsHandler,
}) => {
    const theme = useTheme();
    const [media] = useSubjectState(theme.media$);
    const [{ geojson }] = useSubjectState(data$);
    const showTimingAboveSlider = media.isLessThanMd && !!geojson;

    const recordingButtons = (
        <RecordingButtons
            gearId={gearId}
            translationKey={translationKey}
            map={map}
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
            animatrix={animatrix}
            fitBoundsHandler={fitBoundsHandler}
            style={!media.isLessThanMd ? styles.sliderDesktop : showTimingAboveSlider ? styles.sliderBelowTiming : undefined}
        />
    );
    // Keep the default player focused on essentials; saved-state restoration keeps markers visible while this toggle is hidden.
    // const markerButton = <MarkerButton gearId={gearId} translationKey={translationKey} state$={state$} />;
    const { chronoLens } = useMobileMachineWard();
    const { playbackPacing, disabled: pacingDisabled, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const [pacingLabel, pacingTooltip] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
    ]);
    const pacingOptions = usePlaybackPacingOptions(animatrix);
    const pacingDropdown = (
        <View style={{ width: playerPacingLayout.width }}>
        <Dropdown
            accessibilityLabel={pacingLabel}
            tooltip={pacingTooltip}
            color="tertiary"
            size="xs"
            iconOnly
            disabled={pacingDisabled}
            fitOptions
            value={playbackPacing}
            options={pacingOptions.map((option) => ({
                ...option,
                prepend: <Icon icon={option.value === 'distance' ? Icons.NounProject.ChartLineConstant : Icons.NounProject.ChartLineVariable} size="xs" color="tertiary" />,
            }))}
            onChange={setPlaybackPacing}
        />
        </View>
    );

    if (media.isLessThanMd) {
        const { md, xs } = theme.sizes.control;
        return (
            <View style={styles.player}>
                <View style={styles.buttons}>
                    <View style={styles.buttonGroup}>
                        {recordingButtons}
                    </View>
                    {playButton}
                    <View style={[styles.buttonGroup, styles.buttonGroupEnd, { marginTop: (md.height - xs.height) / 2 }]}>
                        {/* {markerButton} */}
                        {pacingDropdown}
                    </View>
                </View>
                {showTimingAboveSlider && <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$ }} />}
                <View style={styles.slider}>
                    {sliderWithMarkers}
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.player, styles.lg]}>
            {recordingButtons}
            <Divider color="neutral" orientation="vertical" mh="xs" mb="xl" />
            <View style={[styles.slider, { columnGap: playerPacingLayout.gap }]}>
                {playButton}
                {sliderWithMarkers}
                {/* {markerButton} */}
                {pacingDropdown}
            </View>
        </View>
    );
};
