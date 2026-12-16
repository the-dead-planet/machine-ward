import { ComponentType, FC } from "react";
import { ObservedToolIcon, toolIconValueSizes, useTranslate, useTranslation } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { SizeVariant, themeSizes, useTheme } from "@ui";
import { Button } from "@mobile-ui";
import { SvgProps } from "react-native-svg";
import { Text, type StyleProp, type ViewStyle } from "react-native";

interface Props {
    map: MobileMap;
    size: SizeVariant;
    style?: StyleProp<ViewStyle>;
}

export const ToolIconLeft: FC<ObservedToolIcon<MobileMap> & Props> = ({
    map,
    size,
    icon,
    iconMotion,
    anchorRef$,
    value$,
    disabled$,
    active$,
    tooltip,
    onClick,
    style,
}) => {
    const theme = useTheme();
    const translate = useTranslate();
    const [value] = useSubjectState(value$);
    const [disabled] = useSubjectState(disabled$);
    const [active] = useSubjectState(active$);
    const effectiveTooltip = typeof tooltip === 'function' ? tooltip(value, icon) : tooltip;
    const ariaLabel = useTranslation(effectiveTooltip);
    const resolvedTooltip = typeof effectiveTooltip === 'object' && effectiveTooltip !== null
        ? translate(effectiveTooltip)
        : (effectiveTooltip ?? '');

    return (
        <Button
            forwardRef={(r) => {
                anchorRef$.next({ current: r });
            }}
            accessibilityLabel={ariaLabel}
            icon={icon as unknown as ComponentType<SvgProps>}
            iconMotion={iconMotion}
            tooltip={resolvedTooltip}
            tooltipPlacement="right"
            showTooltipConnection
            size={size}
            variant="fill-inverse"
            glyphsShade={500}
            highlightGlyphsShade={theme.isDark ? 300 : 700}
            corners="hexagon"
            activeGlow={theme.isDark ? "animate-borders-glow" : 'none'}
            highlightColor="secondary"
            highlighted={active}
            onPress={() => onClick?.(map)}
            disabled={disabled}
            style={style}
        >
            {value && <Text style={{ fontSize: themeSizes.control[toolIconValueSizes[size]].fontSize }}>{value}</Text>}
        </Button>
    );
};
