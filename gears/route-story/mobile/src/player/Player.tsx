import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { OverlayComponentProps, useMultipleTranslations } from "@apparatus";
import { Icons, useTheme } from "@ui";
import { useSubjectState } from "@tinker-chest";
import { Divider, Dropdown, Icon, NumberInput, Text, Tooltip } from "@mobile-ui";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { RecordingButtons } from "./RecordingButtons";
import { PlayButton } from "./player-slider/PlayButton";
import { SliderWithMarkers } from "./player-slider/SliderWithMarkers";
import { MarkerButton } from "./player-slider/MarkerButton";
import { usePlaybackPacing, usePlaybackPacingOptions, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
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
    footer: {
        minHeight: 32,
    },
    footerLabel: {
        height: 31,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    footerControls: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 8,
    },
    footerControlsStacked: {
        flexDirection: "column",
        alignItems: "stretch",
        gap: 0,
        paddingHorizontal: 0,
    },
    timingRow: {
        minHeight: 31,
        flexDirection: "row",
        alignSelf: "flex-end",
        marginEnd: 8,
    },
    footerPacing: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
    },
    footerPacingStacked: {
        flex: 0,
        paddingHorizontal: 8,
    },
    pacingControls: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginStart: "auto",
        height: 31,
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
    const [{ isLessThanMd }] = useSubjectState(theme.media$);
    const [{ geojson }] = useSubjectState(data$);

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
    const markerButton = <MarkerButton gearId={gearId} translationKey={translationKey} state$={state$} />;
    const { cartomancer, chronoLens } = useMobileMachineWard();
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
    const timing = (
        <RecordingTiming
            {...{ gearId, translationKey, animatrix, displayedImageCount$ }}
            speedHint={speed?.hint}
        />
    );
    const pacingDropdown = (
        <View
            pointerEvents={pacingDisabled ? "box-only" : undefined}
            accessible={pacingDisabled}
            accessibilityLabel={pacingDisabled ? `${pacingLabel}. ${pacingLockedTooltip}` : undefined}
            accessibilityState={pacingDisabled ? { disabled: true } : undefined}
        >
            <Dropdown
                accessibilityLabel={pacingLabel}
                tooltip={pacingDisabled ? undefined : pacingTooltip}
                color="tertiary"
                size="xs"
                disabled={pacingDisabled}
                fitOptions
                fitTriggerToOptions
                value={playbackPacing}
                options={pacingOptions.map((option) => ({
                    ...option,
                    prepend: <Icon icon={option.value === 'distance' ? Icons.NounProject.ChartLineConstant : Icons.NounProject.ChartLineVariable} size="xs" color="tertiary" />,
                }))}
                onChange={setPlaybackPacing}
            />
        </View>
    );

    return (
        <>
            {isLessThanMd ? (
                <View style={styles.player}>
                    <View style={styles.buttons}>
                        <View style={styles.buttonGroup}>{recordingButtons}</View>
                        {playButton}
                        <View style={[styles.buttonGroup, styles.buttonGroupEnd]}>{markerButton}</View>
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
                        {markerButton}
                    </View>
                </View>
            )}
            <View style={[styles.footer, { backgroundColor: theme.resolveAppearance().surface }]}>
                <Divider color="tertiary" />
                <View style={[styles.footerControls, stackFooter && styles.footerControlsStacked]}>
                    <View style={[styles.footerPacing, stackFooter && styles.footerPacingStacked]}>
                        <View style={styles.footerLabel}>
                            <Icon icon={Icons.NounProject.PlaybackVideo} size="sm" color="tertiary" />
                            <Text usage="label" color="tertiary">{playbackLabel.toLocaleUpperCase()}</Text>
                            <Divider color="tertiary" orientation="vertical" />
                        </View>
                        <View style={styles.pacingControls}>
                            {pacingDisabled ? (
                                <Tooltip color="tertiary" content={pacingLockedTooltip} placement="top">{pacingDropdown}</Tooltip>
                            ) : pacingDropdown}
                            {geojson && (
                                <>
                                    <Divider color="tertiary" orientation="vertical" mr="xs" />
                                    <Tooltip color="tertiary" content={speed?.hint} placement="top">
                                        <View accessible={!!speed} accessibilityRole="image" accessibilityLabel={speed?.hint}>
                                            <Icon icon={Icons.NounProject.Speed} size="sm" color="tertiary" />
                                        </View>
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
                        </View>
                    </View>
                    {geojson && (
                        <>
                            <Divider
                                color="tertiary"
                                orientation={stackFooter ? "horizontal" : "vertical"}
                                mr={stackFooter ? undefined : "xs"}
                            />
                            {stackFooter ? <View style={styles.timingRow}>{timing}</View> : timing}
                        </>
                    )}
                </View>
            </View>
        </>
    );
};
