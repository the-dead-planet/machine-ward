import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { RouteName, RouteNameProps } from "./RouteName";

const styles = StyleSheet.create({
    routeInline: {
        flexShrink: 1,
        minWidth: 0,
        marginEnd: 'auto',
    },
});

export const InlineRouteName: FC<RouteNameProps> = (props) => (
    <View style={styles.routeInline}>
        <RouteName {...props} />
    </View>
);
