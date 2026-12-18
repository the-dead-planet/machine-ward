import { FC } from "react";
import { PlayerPositionReadoutValues } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Caption, Tooltip } from "@web-ui";
import { FontType } from "@ui";
import { RecordingPositionLabel } from "./RecordingPositionLabel";
import { RoutePositionReadout } from "./RoutePositionReadout";
import styles from './player-slider-labels.module.css';

export const PlayerPositionReadout: FC<PlayerPositionReadoutValues & { estimateLabel?: string; estimateHint?: string }> = ({
    readout, recordingPosition, percentage, estimate, estimateLabel, estimateHint,
}) => {
    const total = estimate === undefined ? null : (
        <Caption
            fontType={FontType.Numeric}
            color="tertiary"
            tabular
            nowrap
            className={styles.estimate}
            tabIndex={estimateHint ? 0 : undefined}
        >
            {estimateLabel ? <output aria-label={estimateLabel}>{estimate}</output> : estimate}
        </Caption>
    );

    return (
        <div className={styles.container}>
            <RecordingPositionLabel recordingPosition={recordingPosition} percentage={percentage} />
            {total && (estimateHint ? <Tooltip color="tertiary" content={estimateHint} placement="top">{total}</Tooltip> : total)}
            <RoutePositionReadout values={readout} className={styles.position} />
        </div>
    );
};
