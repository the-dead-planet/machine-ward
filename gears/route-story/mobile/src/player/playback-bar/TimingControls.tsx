import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Divider } from "@mobile-ui";
import { MobileRouteStoryProps } from "../../model";
import { RecordingTiming } from "./RecordingTiming";

const styles = StyleSheet.create({
    timingRow: {
        minHeight: 31,
        flexDirection: "row",
        alignSelf: "flex-end",
        marginEnd: 8,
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
            <Divider
                color="tertiary"
                orientation={compact ? "horizontal" : "vertical"}
                mr={compact ? undefined : "xs"}
            />
            {compact ? <View style={styles.timingRow}>{timing}</View> : timing}
        </>
    );
};
