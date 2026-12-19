import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { RouteName, RouteNameProps } from "./RouteName";

const styles = StyleSheet.create({
    routeFooter: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingVertical: 6,
        paddingHorizontal: 8,
    },
    compact: {
        paddingEnd: 0,
    },
    routeFile: {
        flex: 1,
        minWidth: 0,
        maxWidth: "100%",
    },
});

export const RouteNameFooter: FC<RouteNameProps & { compact: boolean }> = ({ compact, ...props }) => (
    <View style={[styles.routeFooter, compact && styles.compact]}>
        <RouteName {...props} style={styles.routeFile} />
    </View>
);
