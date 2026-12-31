import { FC, RefObject } from "react";
import { DEFAULT_COLOR, DEFAULT_VARIANT, getHudConnectorGeometry, hudConnectorDashArray, HudConnectorProps } from "@ui";
import styles from "./hud-connector.module.css";
import { useConnectorPoints } from "./useConnectorPoints";

interface Props extends HudConnectorProps {
    fromRef: RefObject<Element | null>;
    toRef: RefObject<Element | null>;
}

export const HudConnector: FC<Props> = ({
    children,
    fromRef,
    toRef,
    color = DEFAULT_COLOR,
    activeGlow = "none",
    dashed,
    fromAnchor = "center",
    toAnchor = "center",
}) => {
    const { wrapperRef, points } = useConnectorPoints(
        fromRef,
        toRef,
        fromAnchor,
        toAnchor,
    );
    const geometry = points ? getHudConnectorGeometry(points) : null;
    return (
        <div ref={wrapperRef} className={styles.wrapper}>
            {children}
            {geometry ? (
                <svg
                    className={styles.connector}
                    data-appearance-variant={DEFAULT_VARIANT}
                    data-appearance-color={color}
                    data-appearance-highlight={color}
                    data-glow={activeGlow}
                    data-dashed={dashed || undefined}
                    aria-hidden="true"
                >
                    {activeGlow !== "none" ? (
                        <polyline
                            points={geometry.path}
                            className={styles.glow}
                            strokeDasharray={dashed ? hudConnectorDashArray : undefined}
                        />
                    ) : null}
                    <polyline
                        points={geometry.path}
                        strokeDasharray={dashed ? hudConnectorDashArray : undefined}
                    />
                    <polygon points={geometry.marker} />
                </svg>
            ) : null}
        </div>
    );
};
