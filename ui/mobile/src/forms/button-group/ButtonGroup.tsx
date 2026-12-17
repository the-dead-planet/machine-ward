import { ComponentType } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { SvgProps } from "react-native-svg";
import {
    ButtonGroupProps,
    buttonGroupPadding,
    CheckboxButtonGroupProps,
    DEFAULT_BUTTON_GROUP_VARIANT,
    DEFAULT_COLOR,
    DEFAULT_SIZE,
    RadioButtonGroupProps,
    hexagonGeometry,
    toggleButtonGroupValue,
    useTheme,
} from "@ui";
import { Label } from "../../design-system/typography";
import { Button } from "../../gizmos/button";
import { OctagonalPanel } from "../../hud/octagonal-panel";

const styles = StyleSheet.create({
    labeled: {
        alignItems: "flex-start",
        gap: 4,
    },
    group: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "center",
        flexShrink: 0,
    },
});

type Icon = ComponentType<SvgProps>;

interface Props<Value extends string> extends ButtonGroupProps<Value, Icon> {
    radio?: boolean;
    isChecked: (value: Value) => boolean;
    onSelect: (value: Value) => void;
}

const ButtonGroup = <Value extends string>({
    label,
    ariaLabel = label,
    options,
    color = DEFAULT_COLOR,
    size = DEFAULT_SIZE,
    variant = DEFAULT_BUTTON_GROUP_VARIANT,
    corners = "square",
    disabled = false,
    iconOnly,
    tooltipPlacement,
    radio,
    isChecked,
    onSelect,
}: Props<Value>) => {
    const theme = useTheme();
    const { height } = theme.sizes.control[size];
    const padding = buttonGroupPadding[size];
    const appearance = theme.resolveAppearance(variant, color, color, disabled ? "disabled" : "default");
    const buttonHeight = height - 2 * (padding + appearance.border.width);
    const groupProps: ViewProps = {
        role: radio ? "radiogroup" : "group",
        accessibilityLabel: ariaLabel,
        accessibilityState: { disabled },
    };
    const layout = [styles.group, { height, gap: padding, padding }];
    const buttons = options.map((option) => {
        const checked = isChecked(option.value);
        const hideLabel = option.icon && (iconOnly || option.iconOnly || corners !== "square");
        const buttonCorners = option.icon ? corners : "square";
        const buttonWidth = buttonCorners === "hexagon"
            ? buttonHeight * hexagonGeometry["flat-top"].aspectRatio
            : buttonCorners === "circle" ? buttonHeight : undefined;
        return (
            <Button
                key={option.value}
                accessibilityRole={radio ? "radio" : "checkbox"}
                accessibilityLabel={option.label}
                accessibilityState={{ checked }}
                disabled={disabled}
                color={color}
                size={size}
                corners={buttonCorners}
                style={{
                    height: buttonHeight,
                    minWidth: option.icon ? buttonHeight : undefined,
                    width: buttonWidth,
                    paddingVertical: 0,
                    borderRadius: buttonCorners === "circle" ? buttonHeight / 2 : undefined,
                }}
                icon={option.icon}
                variant={checked ? "fill" : "ghost"}
                tooltip={option.tooltip}
                tooltipPlacement={tooltipPlacement}
                onPress={() => onSelect(option.value)}
            >
                {hideLabel ? undefined : option.label}
            </Button>
        );
    });

    const group = corners === "hexagon"
        ? (
            <OctagonalPanel
                {...groupProps}
                size={size}
                color={color}
                variant={variant}
                disabled={disabled}
                dashedBorder={!radio}
            >
                <View style={[...layout, { padding: padding + appearance.border.width }]}>{buttons}</View>
            </OctagonalPanel>
        ) : (
            <View
                {...groupProps}
                style={[
                    ...layout,
                    {
                        backgroundColor: appearance.surface,
                        borderColor: appearance.border.color,
                        borderWidth: appearance.border.width,
                        borderStyle: radio ? "solid" : "dashed",
                        borderRadius: corners === "circle" ? height / 2 : undefined,
                        boxShadow: variant === "inset"
                            ? `3px 3px 4px ${appearance.effects.inset.shadow} inset, -2px -2px 4px ${appearance.effects.inset.highlight} inset`
                            : undefined,
                    },
                ]}
            >
                {buttons}
            </View>
        );

    return label ? (
        <View style={styles.labeled}>
            <Label color={color} disabled={disabled}>{label}</Label>
            {group}
        </View>
    ) : group;
};

export const RadioButtonGroup = <Value extends string>({ value, onChange, ...props }: RadioButtonGroupProps<Value, Icon>) => (
    <ButtonGroup
        {...props}
        radio
        isChecked={(option) => option === value}
        onSelect={(option) => {
            if (option !== value) {
                onChange(option);
            }
        }}
    />
);

export const CheckboxButtonGroup = <Value extends string>({ value, onChange, ...props }: CheckboxButtonGroupProps<Value, Icon>) => (
    <ButtonGroup
        {...props}
        isChecked={(option) => value.includes(option)}
        onSelect={(option) => onChange(toggleButtonGroupValue(value, option))}
    />
);
