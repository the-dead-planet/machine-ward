import { DEFAULT_FILL_VARIANT, DiamondProps, diamondDefaults, diamondTransitionMs, getDiamondGeometry } from "@ui";
import styles from "./diamond.module.css";

export const Diamond = ({
    size,
    state,
    color = diamondDefaults.color,
}: DiamondProps) => {
    const { dimension, viewBox, scale, layers } = getDiamondGeometry(size, state);

    return (
        <svg
            data-appearance-variant={DEFAULT_FILL_VARIANT}
            data-appearance-color={color}
            data-disabled={state === "disabled" || undefined}
            width={dimension}
            height={dimension}
            viewBox={viewBox}
            pointerEvents="none"
            aria-hidden="true"
        >
            <g
                className={styles.point}
                color={`var(--color-${color})`}
                style={{ transform: `scale(${scale})`, transitionDuration: `${diamondTransitionMs}ms` }}
            >
                {layers.map(({ part, points, strokeWidth }, index) => (
                    <polygon
                        key={index}
                        className={styles[part]}
                        points={points}
                        fill={strokeWidth ? "none" : "currentColor"}
                        stroke={strokeWidth ? "currentColor" : undefined}
                        strokeWidth={strokeWidth}
                    />
                ))}
            </g>
        </svg>
    );
};
