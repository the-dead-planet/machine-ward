import { type FC, useRef } from "react";
import { formatMapEditPoint, type MapEditPoint } from "@apparatus";
import { Icons } from "@ui";
import { Button, HudConnector, OctagonalPanel, Readout } from "@web-ui";
import styles from "./map-editing.module.css";

interface SelectedPointProps {
    label: string;
    point: MapEditPoint;
    remove: () => void;
}

export const SelectedPoint: FC<SelectedPointProps> = ({
    label,
    point,
    remove,
}) => {
    const from = useRef<HTMLDivElement>(null);
    const to = useRef<HTMLDivElement>(null);

    return (
        <HudConnector fromRef={from} toRef={to} fromAnchor="bottom" toAnchor="bottom" color="tertiary" dashed>
            <div ref={to}>
                <OctagonalPanel color="tertiary" variant="fill-inverse" contentClassName={styles["popup-content"]}>
                    <Readout numeric>{formatMapEditPoint(point)}</Readout>
                    <Button
                        size="xs"
                        color="glitch"
                        icon={Icons.NounProject.Garbage}
                        onClick={remove}
                    >
                        {label}
                    </Button>
                </OctagonalPanel>
            </div>
            <div ref={from} className={styles["connector-gap"]} />
        </HudConnector>
    );
};
