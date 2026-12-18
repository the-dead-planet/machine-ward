import { FC } from "react";
import { SliderMarkerReadoutProps, useSliderMarkerReadout } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Panel } from "@web-ui";
import { PlayerPositionReadout } from "../PlayerPositionReadout";
import styles from "./slider-markers.module.css";

export const SliderMarkerReadout: FC<{ preview: ReturnType<typeof useSliderMarkerReadout> }> = ({ preview }) => {
    return preview ? (
        <Panel color="tertiary" variant="fill-inverse" className={styles["drag-readout"]}>
            <PlayerPositionReadout {...preview} />
        </Panel>
    ) : null;
};

export const SliderMarkerHoverReadout: FC<SliderMarkerReadoutProps> = (props) => {
    const preview = useSliderMarkerReadout(props);
    return <SliderMarkerReadout preview={preview} />;
};
