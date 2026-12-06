import type * as maplibregl from "maplibre-gl";
import { CSSProperties, FC } from "react";
import classNames from "classnames";
import { getSideToolIconLayout, useToolIcons } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";
import { ToolIconRight } from "./ToolIconRight";
import { ToolIconLeft } from "./ToolIconLeft";
import styles from '../../machine.module.css';

interface Props {
    map?: maplibregl.Map;
    placement: 'right' | 'left';
}

export const ToolIcons: FC<Props> = ({
    map,
    placement,
}) => {
    const [{ windowWidth }] = useSubjectState(useTheme().media$);
    const { hasSpacer, toolIconsByPlacement } = useToolIcons(placement);
    const { size, scale } = getSideToolIconLayout(placement, windowWidth);
    const Component = placement === 'left' ? ToolIconLeft : ToolIconRight;
    const icons = placement === 'right'
        ? [...toolIconsByPlacement[placement]].reverse()
        : toolIconsByPlacement[placement];

    return (
        <div
            style={{
                '--tool-icon-scale': scale,
            } as CSSProperties}
            className={classNames(styles['icons'], styles[placement], {
                [styles['has-spacer']]: hasSpacer,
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
        </div>
    );
};
