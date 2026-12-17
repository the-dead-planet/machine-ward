import { ReactNode } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { FormGroupProps } from "@ui";
import { Label } from "../../design-system/typography";

const styles = StyleSheet.create({
    label: {
        marginBottom: 4,
    },
});

interface FrameProps extends Pick<FormGroupProps<string>, "label" | "ariaLabel" | "disabled" | "color">, Pick<ViewProps, "style"> {
    radio?: boolean;
    children: ReactNode;
}

export const FormGroupFrame = ({ label, ariaLabel = label, disabled, color, radio, style, children }: FrameProps) => (
    <View role={radio ? "radiogroup" : "group"} accessibilityLabel={ariaLabel} accessibilityState={{ disabled }} style={style}>
        {label && <Label color={color} disabled={disabled} style={styles.label}>{label}</Label>}
        {children}
    </View>
);
