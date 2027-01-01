import { FC } from "react";
import { RoutePlaybackReadoutValues } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { Readout, Tooltip } from "@web-ui";
import { RecordingPositionLabel } from "./RecordingPositionLabel";
import { RoutePositionReadout } from "./RoutePositionReadout";
import styles from './route-playback-readout.module.css';

export const RoutePlaybackReadout: FC<RoutePlaybackReadoutValues & { estimateLabel?: string; estimateHint?: string }> = ({
    readout, recordingPosition, percentage, estimate, estimateLabel, estimateHint,
}) => {
    const total = estimate === undefined ? null : (
        <Readout
            numeric
            color="tertiary"
            nowrap
            className={styles.estimate}
            tabIndex={estimateHint ? 0 : undefined}
        >
            {estimateLabel ? <output aria-label={estimateLabel}>{estimate}</output> : estimate}
        </Readout>
    );

    return (
        <div className={styles.container}>
            <RecordingPositionLabel recordingPosition={recordingPosition} percentage={percentage} />
            {total && (estimateHint ? <Tooltip color="tertiary" content={estimateHint} placement="top">{total}</Tooltip> : total)}
            <RoutePositionReadout values={readout} className={styles.position} />
        </div>
    );
};
