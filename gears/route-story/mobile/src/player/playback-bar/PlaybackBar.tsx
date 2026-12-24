import { FC, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { PLAYBACK_CONTROL_ROW_HEIGHT, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Divider } from "@mobile-ui";
import { MobileRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { RecordingFrameRate } from "./RecordingFrameRate";
import { RecordingTiming } from "./RecordingTiming";

const styles = StyleSheet.create({
    footer: {
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
    },
    footerControls: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
        zIndex: 1,
    },
    routeControls: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
        minWidth: 0,
    },
    inlineRouteControls: {
        flex: 1,
    },
    routeName: {
        flex: 1,
        minWidth: 0,
    },
    footerInputs: {
        flexDirection: "row",
        alignItems: "center",
        marginStart: "auto",
    },
    controlsDividerStart: {
        position: "absolute",
        start: 0,
        top: 0,
        pointerEvents: "none",
    },
    controlsDividerEnd: {
        position: "absolute",
        start: 0,
        bottom: 0,
        pointerEvents: "none",
    },
});

export const PlaybackBar: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$" | "playbackPresets"> & {
    compact: boolean;
    showControls: boolean;
    inlineRouteName: boolean;
    routeName: ReactNode;
}> = ({
    gearId,
    translationKey,
    data$,
    routeTimes$,
    animatrix,
    displayedImageCount$,
    playbackPresets,
    compact,
    showControls,
    inlineRouteName,
    routeName,
}) => {
    const theme = useTheme();
    const { cartomancer } = useMobileMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const routeControls = (
        <View style={[
            styles.routeControls,
            showControls && inlineRouteName && styles.inlineRouteControls,
        ]}>
            {showControls && <RecordingFrameRate {...{ gearId, translationKey, playbackPresets }} />}
            <View style={styles.routeName}>
                {routeName}
            </View>
        </View>
    );

    return (
        <View style={[styles.footer, { backgroundColor: theme.resolveAppearance().surface }]}>
            <Divider color="tertiary" style={styles.controlsDividerStart} />
            {showControls && (
                <View style={styles.footerControls}>
                    {!inlineRouteName && <Divider color="tertiary" style={styles.controlsDividerEnd} />}
                    {inlineRouteName && routeControls}
                    <View style={styles.footerInputs}>
                        <PacingControls {...{ animatrix, speed, compact }} />
                        <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$, compact }} />
                    </View>
                </View>
            )}
            {(!showControls || !inlineRouteName) && routeControls}
        </View>
    );
};
