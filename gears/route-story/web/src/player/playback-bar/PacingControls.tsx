import { FC } from "react";
import type { PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import { PacingTypeControl } from "./PacingTypeControl";
import { SpeedControl } from "./SpeedControl";
import styles from './pacing-controls.module.css';

export const PacingControls: FC<Pick<WebRouteStoryProps, "animatrix"> & { speed: PlaybackSpeed }> = ({
    speed,
    animatrix,
}) => {
    return (
        <div className={styles['pacing-controls']}>
            <PacingTypeControl animatrix={animatrix} />
            <SpeedControl animatrix={animatrix} speed={speed} />
        </div>
    );
};
