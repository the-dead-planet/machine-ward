import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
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
});

export const PlaybackBar: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId,
    translationKey,
    data$,
    routeTimes$,
    animatrix,
    displayedImageCount$,
    compact,
}) => {
    const theme = useTheme();
    const { cartomancer } = useMobileMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);

    return (
        <View style={[styles.footer, { backgroundColor: theme.resolveAppearance().surface }]}>
            <Divider color="tertiary" />
            <View style={[styles.footerControls, compact && styles.footerControlsStacked]}>
                <View style={[styles.footerPacing, compact && styles.footerPacingStacked]}>
                    <PlaybackLabel animatrix={animatrix} />
                    <PacingControls animatrix={animatrix} speed={speed} />
                </View>
                <TimingControls
                    gearId={gearId}
                    translationKey={translationKey}
                    speedHint={speed?.hint}
                    animatrix={animatrix}
                    displayedImageCount$={displayedImageCount$}
                    compact={compact}
                />
            </View>
        </View>
    );
};
