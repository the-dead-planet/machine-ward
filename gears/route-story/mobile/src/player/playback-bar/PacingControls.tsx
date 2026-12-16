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
        gap: 6,
        marginStart: "auto",
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
    },
});

export const PacingControls: FC<Pick<MobileRouteStoryProps, "animatrix"> & { speed: PlaybackSpeed }> = ({
    speed,
    animatrix,
}) => {
    return (
        <View style={styles.pacingControls}>
            <PacingTypeControl animatrix={animatrix} />
            <SpeedControl animatrix={animatrix} speed={speed} />
        </View>
    );
};
