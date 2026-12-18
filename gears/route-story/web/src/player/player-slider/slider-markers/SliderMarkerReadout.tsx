import { FC, RefObject, useRef } from "react";
import { createPortal } from "react-dom";
import { SliderMarkerReadoutProps, useSliderMarkerReadout } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Panel } from "@web-ui";
import { RoutePlaybackReadout } from "../RoutePlaybackReadout";
import { useMarkerReadoutPosition } from "./useMarkerReadoutPosition";
import styles from "./slider-markers.module.css";

interface PanelProps {
    anchorRef: RefObject<HTMLDivElement | null>;
    preview: ReturnType<typeof useSliderMarkerReadout>;
    dragging?: boolean;
}

export const SliderMarkerReadout: FC<PanelProps> = ({ anchorRef, preview, dragging }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    useMarkerReadoutPosition(anchorRef, panelRef, preview?.position);

    return preview ? createPortal(
        <Panel
            forwardRef={panelRef}
            color="tertiary"
            variant="fill-inverse"
            elevationLayer="floating"
            className={styles["drag-readout"]}
            aria-hidden={dragging}
        >
            <RoutePlaybackReadout {...preview} />
        </Panel>,
        document.body,
    ) : null;
};

export const SliderMarkerHoverReadout: FC<SliderMarkerReadoutProps & Pick<PanelProps, "anchorRef">> = ({ anchorRef, ...props }) => {
    const preview = useSliderMarkerReadout(props);
    return <SliderMarkerReadout anchorRef={anchorRef} preview={preview} />;
};
