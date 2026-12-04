import { FC, ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Label } from "@mobile-ui";
import { ColorVariant } from "@ui";

const styles = StyleSheet.create({
    row: {
        gap: 4,
        minWidth: 0,
    },
});

interface Props {
    color: ColorVariant;
    label?: string;
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
}

export const AnimationControlRow: FC<Props> = ({ color, label, style, children }) => (
    <View style={[styles.row, style]}>
        {label ? <Label color={color}>{label}</Label> : null}
        {children}
    </View>
);
