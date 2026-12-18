import { FC, RefObject, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { SliderMarkerReadoutProps, useSliderMarkerReadout } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Panel } from "@web-ui";
import { PlayerPositionReadout } from "../PlayerPositionReadout";
import styles from "./slider-markers.module.css";

interface PanelProps {
    anchorRef: RefObject<HTMLDivElement | null>;
    preview: ReturnType<typeof useSliderMarkerReadout>;
    dragging?: boolean;
}

export const SliderMarkerReadout: FC<PanelProps> = ({ anchorRef, preview, dragging }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const visible = preview !== null;

    useLayoutEffect(() => {
        const anchor = anchorRef.current;
        const lane = anchor?.parentElement;
        const panel = panelRef.current;
        if (!visible || !anchor || !lane || !panel) {
            return;
        }

        let frame: number;
        let previousPosition = "";
        const positionPanel = () => {
            const marker = anchor.getBoundingClientRect();
            const track = lane.getBoundingClientRect();
            const markerOffset = marker.left - track.left + 1;
            const position = `${marker.top}:${markerOffset}:${track.left}:${track.width}`;
            if (position !== previousPosition) {
                panel.style.setProperty("--readout-top", `${marker.top}px`);
                panel.style.setProperty("--readout-offset", `${markerOffset}px`);
                panel.style.setProperty("--readout-track-left", `${track.left}px`);
                panel.style.setProperty("--readout-track-width", `${track.width}px`);
                previousPosition = position;
            }
            frame = requestAnimationFrame(positionPanel);
        };
        positionPanel();
        return () => cancelAnimationFrame(frame);
    }, [anchorRef, visible]);

    return preview ? createPortal(
        <Panel
            forwardRef={panelRef}
            color="tertiary"
            variant="fill-inverse"
            elevationLayer="tooltip"
            className={styles["drag-readout"]}
            aria-hidden={dragging}
        >
            <PlayerPositionReadout {...preview} />
        </Panel>,
        document.body,
    ) : null;
};

export const SliderMarkerHoverReadout: FC<SliderMarkerReadoutProps & Pick<PanelProps, "anchorRef">> = ({ anchorRef, ...props }) => {
    const preview = useSliderMarkerReadout(props);
    return <SliderMarkerReadout anchorRef={anchorRef} preview={preview} />;
};
