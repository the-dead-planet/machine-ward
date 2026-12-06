import { FC } from "react";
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
        height: 31,
    },
});

export const PacingControls: FC<Pick<MobileRouteStoryProps, "data$" | "routeTimes$" | "animatrix">> = ({
    data$,
    routeTimes$,
    animatrix,
}) => {
    return (
        <View style={styles.pacingControls}>
            <PacingTypeControl animatrix={animatrix} />
            <SpeedControl animatrix={animatrix} data$={data$} routeTimes$={routeTimes$} />
        </View>
    );
};
