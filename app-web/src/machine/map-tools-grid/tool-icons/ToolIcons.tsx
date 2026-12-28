import type * as maplibregl from "maplibre-gl";
import { CSSProperties, FC } from "react";
import classNames from "classnames";
import { getSideToolIconLayout, getToolbarTuningGeometry, useToolbarTuning, useToolIcons, useTranslate } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { Button } from "@web-ui";
import { useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";
import { ToolIconRight } from "./ToolIconRight";
import { ToolIconLeft } from "./ToolIconLeft";
import { ToolbarTuningPopup } from "./ToolbarTuningPopup";
import styles from '../../machine.module.css';

interface Props {
    map?: maplibregl.Map;
    placement: 'right' | 'left';
}

export const ToolIcons: FC<Props> = ({
    map,
    placement,
}) => {
    const theme = useTheme();
    const [{ windowWidth }] = useSubjectState(theme.media$);
    const { toolsStation, cartomancer } = useWebMachineWard();
    const translate = useTranslate();
    const tuningTitle = {
        n: cartomancer.namespace,
        t: placement === 'left' ? cartomancer.translationKey.LeftTuning : cartomancer.translationKey.RightTuning,
    };
    const tuning = useToolbarTuning(toolsStation, placement, tuningTitle, ToolbarTuningPopup);
    const { hasSpacer, toolIconsByPlacement } = useToolIcons(placement);
    const { size, height } = getSideToolIconLayout(placement, windowWidth);
    const gap = size === 'lg' ? 6 : 4;
    const inset = size === 'lg' ? 7 : 6;
    const color = placement === 'right' ? 'primary' : 'neutral';
    const geometry = getToolbarTuningGeometry(
        height,
        gap,
        height / 2 + gap / 2,
        height / 0.866 - inset,
        theme.resolveAppearance('fill-inverse', color).border.width,
    );
    const Component = placement === 'left' ? ToolIconLeft : ToolIconRight;
    const icons = placement === 'right'
        ? [...toolIconsByPlacement[placement]].reverse()
        : toolIconsByPlacement[placement];

    return (
        <div
            style={{
                '--tool-icon-inset': `${inset}px`,
                '--tool-icon-gap': `${gap}px`,
                '--tuning-width': `${geometry.width}px`,
                '--tuning-height': `${geometry.height}px`,
                '--tuning-inset': `${geometry.inset}px`,
                '--tuning-offset': `${geometry.offset}px`,
            } as CSSProperties}
            className={classNames(styles['icons'], styles[placement], {
                [styles['has-spacer']]: hasSpacer,
                [styles['tuning-only']]: tuning.available && !icons.length,
            })}
        >
            {hasSpacer ? <div /> : null}
            {!map
                ? null
                : icons.map((toolIcon) => (
                    <Component
                        key={toolIcon.id}
                        map={map}
                        size={size}
                        className={classNames(styles['icon-button'], styles[placement])}
                        {...toolIcon}
                    />
                ))}
            {map && tuning.available && (
                <Button
                    ref={(element) => { tuning.anchor.current = element; }}
                    className={styles.tuning}
                    fitContent
                    color={color}
                    highlightColor={placement === 'right' ? 'primary' : 'secondary'}
                    variant="fill-inverse"
                    highlighted={tuning.active}
                    aria-label={translate(tuningTitle)}
                    aria-haspopup="dialog"
                    aria-expanded={tuning.active}
                    tooltip={translate({ n: cartomancer.namespace, t: cartomancer.translationKey.Tuning })}
                    tooltipPlacement={placement === 'left' ? 'right' : 'left'}
                    onClick={tuning.toggle}
                />
            )}
        </div>
    );
};
