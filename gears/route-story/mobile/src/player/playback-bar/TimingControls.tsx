import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Divider } from "@mobile-ui";
import { PLAYBACK_CONTROL_ROW_HEIGHT } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";
import { RecordingTiming } from "./RecordingTiming";

const styles = StyleSheet.create({
    timingRow: {
        minHeight: PLAYBACK_CONTROL_ROW_HEIGHT,
        flexDirection: "row",
        marginStart: "auto",
    },
});

export const TimingControls: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { compact: boolean; speedHint?: string }> = ({
    gearId,
    translationKey,
    speedHint,
    animatrix,
    displayedImageCount$,
    compact,
}) => {
    const timing = (
        <RecordingTiming
            {...{ gearId, translationKey, animatrix, displayedImageCount$ }}
            speedHint={speedHint}
        />
    );

    return (
        <>
            {!compact && <Divider color="tertiary" orientation="vertical" mr="xs" />}
            {compact ? <View style={styles.timingRow}>{timing}</View> : timing}
        </>
    );
};
