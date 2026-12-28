import { ComponentType, FC } from "react";
import { ObservedToolIcon, toolIconValueSizes, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { SizeVariant, themeSizes, useTheme } from "@ui";
import { Button } from "@mobile-ui";
import { MobileMap } from "@mobile-apparatus";
import { SvgProps } from "react-native-svg";
import { Text, type StyleProp, type ViewStyle } from "react-native";

interface Props {
    map: MobileMap;
    size: SizeVariant;
    style?: StyleProp<ViewStyle>;
}

export const ToolIconRight: FC<ObservedToolIcon<MobileMap> & Props> = ({
    map,
    size,
    icon,
    iconMotion,
    anchorRef$,
    badge$,
    value$,
    disabled$,
    active$,
    rotate$,
    pitch$,
    tooltip,
    onClick,
    style,
}) => {
    const theme = useTheme();
    const translate = useTranslate();
    const [badge] = useSubjectState(badge$);
    const [value] = useSubjectState(value$);
    const [disabled] = useSubjectState(disabled$);
    const [active] = useSubjectState(active$);
    const [rotate] = useSubjectState(rotate$);
    const [pitch] = useSubjectState(pitch$);
    const effectiveTooltip = typeof tooltip === 'function' ? tooltip(value, icon) : tooltip;
    const ariaLabel = translate(effectiveTooltip);
    const hint = badge?.tooltip && translate(badge.tooltip);

    return (
        <Button
            forwardRef={(r) => {
                anchorRef$.next({ current: r });
            }}
            accessibilityLabel={ariaLabel}
            icon={icon as unknown as ComponentType<SvgProps>}
            iconMotion={iconMotion}
            iconRotateX={pitch}
            iconRotateZ={-rotate}
            accessibilityHint={hint}
            tooltip={hint ? `${ariaLabel}\n${hint}` : ariaLabel}
            badge={badge?.content}
            tooltipPlacement="left"
            showTooltipConnection
            size={size}
            variant="fill-inverse"
            glyphsShade={500}
            highlightGlyphsShade={theme.isDark ? 300 : 700}
            corners="hexagon"
            activeGlow={theme.isDark ? "animate-borders-glow" : 'none'}
            color="primary"
            highlighted={active}
            onPress={onClick ? () => onClick(map) : undefined}
            disabled={disabled}
            style={style}
        >
            {value && <Text style={{ fontSize: themeSizes.control[toolIconValueSizes[size]].fontSize }}>{value}</Text>}
        </Button>
    );
};
