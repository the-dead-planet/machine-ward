import { FC } from "react";
import { PLAYBACK_CONTROL_ROW_HEIGHT, type PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { StyleSheet, View } from "react-native";
import { MobileRouteStoryProps } from "../../model";
import { PacingTypeControl } from "./PacingTypeControl";
import { SpeedControl } from "./SpeedControl";

const styles = StyleSheet.create({
    pacingControls: {
        flexDirection: "row",
        alignItems: "center",
        marginStart: "auto",
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
    },
});

export const PacingControls: FC<Pick<MobileRouteStoryProps, "animatrix"> & { speed: PlaybackSpeed; compact: boolean }> = ({
    speed,
    animatrix,
    compact,
}) => {
    return (
        <View style={styles.pacingControls}>
            <PacingTypeControl animatrix={animatrix} compact={compact} />
            <SpeedControl animatrix={animatrix} speed={speed} compact={compact} />
        </View>
    );
};
