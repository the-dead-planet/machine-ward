import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useSubjectState } from "@tinker-chest";
import { Divider } from "@mobile-ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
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

export const TimingControls: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId,
    translationKey,
    data$,
    routeTimes$,
    animatrix,
    displayedImageCount$,
    compact,
}) => {
    const [{ geojson }] = useSubjectState(data$);
    const { cartomancer } = useMobileMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const stackFooter = !!geojson && compact;

    const timing = (
        <RecordingTiming
            {...{ gearId, translationKey, animatrix, displayedImageCount$ }}
            speedHint={speed?.hint}
        />
    );

    return (
        <>
            <Divider
                color="tertiary"
                orientation={stackFooter ? "horizontal" : "vertical"}
                mr={stackFooter ? undefined : "xs"}
            />
            {stackFooter ? <View style={styles.timingRow}>{timing}</View> : timing}
        </>
    );
};
