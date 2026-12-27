import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import { ObservedToolIcon, toolIconValueSizes, useTranslation } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { SizeVariant, useTheme } from "@ui";
import { Button, Transition } from "@web-ui";
import { T } from "@web-apparatus";
import styles from "../../machine.module.css";

interface Props {
    map: maplibregl.Map;
    size: SizeVariant;
    className?: string;
}

export const ToolIconLeft: FC<ObservedToolIcon<maplibregl.Map> & Props> = ({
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
    className,
}) => {
    const theme = useTheme();
    const [badge] = useSubjectState(badge$);
    const [value] = useSubjectState(value$);
    const [disabled] = useSubjectState(disabled$);
    const [active] = useSubjectState(active$);
    const [rotate] = useSubjectState(rotate$);
    const [pitch] = useSubjectState(pitch$);
    const effectiveTooltip = typeof tooltip === 'function' ? tooltip(value, icon) : tooltip;
    const ariaLabel = useTranslation(effectiveTooltip);

    return (
        <Transition fade render>
            <Button
                ref={(r) => {
                    anchorRef$.next({ current: r });
                }}
                aria-label={ariaLabel}
                icon={icon}
                iconMotion={iconMotion}
                iconRotateZ={-rotate}
                iconRotateX={pitch}
                tooltip={<><T {...effectiveTooltip} />{badge?.tooltip && <><br /><T {...badge.tooltip} /></>}</>}
                badge={badge?.content}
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
                onClick={() => onClick?.(map)}
                disabled={disabled}
                className={className}
            >
                {value && <span className={styles['tool-icon-value']} data-size={toolIconValueSizes[size]}>{value}</span>}
            </Button>
        </Transition>
    );
};
