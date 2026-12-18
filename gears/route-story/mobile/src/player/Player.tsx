import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { OverlayComponentProps } from "@apparatus";
import { useTheme } from "@ui";
import { useSubjectState } from "@tinker-chest";
import { Divider } from "@mobile-ui";
import { MobileMap } from "@mobile-apparatus";
import { MobileRouteStoryProps } from "../model";
import { PlaybackBar } from "./playback-bar/PlaybackBar";
import { RecordingButtons } from "./RecordingButtons";
import { InlineRouteName } from "./InlineRouteName";
import { RouteNameFooter } from "./RouteNameFooter";
import { RouteUploads } from "./RouteUploads";
import { PlayButton } from "./player-slider/PlayButton";
import { SliderWithMarkers } from "./player-slider/SliderWithMarkers";

const styles = StyleSheet.create({
    player: {
        flexDirection: "column",
        alignItems: "stretch",
        columnGap: 10,
        rowGap: 5,
        paddingHorizontal: 15,
        paddingVertical: 5,
        marginTop: 0,
    },
    lg: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginTop: 10,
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
    buttons: {
        flexDirection: "row",
        alignItems: "flex-start",
        columnGap: 4,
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
    fileOperator,
    renameRoute,
}) => {
    const [{ geojson }] = useSubjectState(data$);
    const [{ isLessThanMd, isLessThanSm }] = useSubjectState(useTheme().media$);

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
            style={!isLessThanMd ? styles.sliderDesktop : undefined}
        />
    );
    const routeControls = { gearId, translationKey, data$, fileOperator };
    const uploads = <RouteUploads {...routeControls} map={map} />;
    const routeNameProps = { ...routeControls, renameRoute };

    return (
        <View onTouchEnd={imageMarkerOperator.clearImageMarkerSelection}>
            {isLessThanMd ? (
                <View style={styles.player}>
                    <View style={styles.buttons}>
                        <View style={styles.buttonGroup}>{recordingButtons}</View>
                        {playButton}
                        <View style={[styles.buttonGroup, styles.buttonGroupEnd]}>{uploads}</View>
                    </View>
                    <View style={styles.slider}>
                        {sliderWithMarkers}
                    </View>
                </View>
            ) : (
                <View style={[styles.player, styles.lg]}>
                    {recordingButtons}
                    <Divider color="neutral" orientation="vertical" mh="xs" mb="xl" />
                    <View style={styles.slider}>
                        {playButton}
                        {sliderWithMarkers}
                        {uploads}
                    </View>
                </View>
            )}
            <PlaybackBar
                {...{ gearId, translationKey, data$, routeTimes$, animatrix, displayedImageCount$ }}
                compact={isLessThanSm}
                showControls={!!geojson}
                inlineRouteName={!isLessThanMd}
                routeName={isLessThanMd
                    ? <RouteNameFooter {...routeNameProps} compact={isLessThanSm} />
                    : <InlineRouteName {...routeNameProps} />}
            />
        </View>
    );
};
