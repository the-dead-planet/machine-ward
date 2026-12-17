import { FC, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { PLAYBACK_CONTROL_ROW_HEIGHT, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Divider } from "@mobile-ui";
import { MobileRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { PlaybackLabel } from "./PlaybackLabel";
import { TimingControls } from "./TimingControls";

const styles = StyleSheet.create({
    footer: {
        minHeight: 32,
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
    footerTiming: {
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingHorizontal: 8,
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
        <View style={[styles.footerPacing, compact && styles.footerPacingStacked]}>
            <PacingControls animatrix={animatrix} speed={speed} compact={compact} />
        </View>
    );
    const timing = (
        <TimingControls
            gearId={gearId}
            translationKey={translationKey}
            speedHint={speed?.hint}
            animatrix={animatrix}
            displayedImageCount$={displayedImageCount$}
            compact={compact}
        />
    );

    return (
        <View style={[styles.footer, { backgroundColor: theme.resolveAppearance().surface }]}>
            <Divider color="tertiary" />
            <View style={[styles.footerControls, compact && styles.footerControlsStacked]}>
                {showControls && !compact && <PlaybackLabel animatrix={animatrix} />}
                {inlineRouteName && routeName}
                {showControls && <>
                    {!compact && pacing}
                    {compact ? (
                        <View style={styles.footerTiming}>
                            {timing}
                        </View>
                    ) : timing}
                    {compact && <Divider color="tertiary" />}
                    {compact && pacing}
                </>}
            </View>
            {!inlineRouteName && showControls && <Divider color="tertiary" />}
            {!inlineRouteName && routeName}
        </View>
    );
};
