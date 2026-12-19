import { FC, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { PLAYBACK_CONTROL_ROW_HEIGHT, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Divider } from "@mobile-ui";
import { MobileRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { PlaybackLabel } from "./PlaybackLabel";
import { RecordingTiming } from "./RecordingTiming";

const styles = StyleSheet.create({
    footer: {
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
    },
    footerControls: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 6,
        paddingStart: 8,
    },
    footerInputs: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
    },
    footerPacing: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
    },
    footerPacingCompact: {
        flex: 0,
    },
    footerControlsCompact: {
        paddingStart: 0,
    },
});

export const PlaybackBar: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$"> & {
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
    compact,
    showControls,
    inlineRouteName,
    routeName,
}) => {
    const theme = useTheme();
    const { cartomancer } = useMobileMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const pacing = (
        <View style={[styles.footerPacing, compact && styles.footerPacingCompact]}>
            <PacingControls animatrix={animatrix} speed={speed} compact={compact} />
        </View>
    );
    const timing = (
        <RecordingTiming
            gearId={gearId}
            translationKey={translationKey}
            animatrix={animatrix}
            displayedImageCount$={displayedImageCount$}
            compact={compact}
        />
    );
    const controls = (
        <View style={[styles.footerControls, compact && styles.footerControlsCompact]}>
            {showControls && !compact && <PlaybackLabel animatrix={animatrix} />}
            {inlineRouteName && routeName}
            {showControls && (
                <View style={styles.footerInputs}>
                    {pacing}
                    {timing}
                </View>
            )}
        </View>
    );

    return (
        <View style={[styles.footer, { backgroundColor: theme.resolveAppearance().surface }]}>
            <Divider color="tertiary" />
            {controls}
            {!inlineRouteName && showControls && <Divider color="tertiary" />}
            {!inlineRouteName && routeName}
        </View>
    );
};
