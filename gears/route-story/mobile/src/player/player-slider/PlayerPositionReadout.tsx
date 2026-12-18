import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { PlayerPositionReadoutValues } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Caption, Tooltip } from "@mobile-ui";
import { FontType } from "@ui";
import { RecordingPositionLabel } from "./RecordingPositionLabel";
import { RoutePositionReadout } from "./RoutePositionReadout";

const styles = StyleSheet.create({
    container: {
        gap: 2,
    },
    recordingTimes: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
});

export const PlayerPositionReadout: FC<PlayerPositionReadoutValues & { estimateLabel?: string; estimateHint?: string }> = ({
    readout, recordingPosition, percentage, estimate, estimateLabel, estimateHint,
}) => {
    const total = estimate === undefined ? null : (
        <Caption fontType={FontType.Numeric} color="tertiary" tabular nowrap accessibilityLabel={estimateLabel ? `${estimateLabel}: ${estimate}` : undefined}>
            {estimate}
        </Caption>
    );

    return (
        <View style={styles.container}>
            <View style={styles.recordingTimes}>
                <RecordingPositionLabel recordingPosition={recordingPosition} percentage={percentage} />
                {total && (estimateHint ? <Tooltip color="tertiary" content={estimateHint} placement="top">{total}</Tooltip> : total)}
            </View>
            <RoutePositionReadout values={readout} />
        </View>
    );
};
