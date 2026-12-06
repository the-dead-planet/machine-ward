import { FC } from "react";
import { WebRouteStoryProps } from "../../model";
import { PacingTypeControl } from "./PacingTypeControl";
import { SpeedControl } from "./SpeedControl";
import styles from './pacing-controls.module.css';

export const PacingControls: FC<Pick<WebRouteStoryProps, "data$" | "routeTimes$" | "animatrix">> = ({
    data$,
    routeTimes$,
    animatrix,
}) => {
    return (
        <div className={styles['pacing-controls']}>
            <PacingTypeControl animatrix={animatrix} />
            <SpeedControl animatrix={animatrix} data$={data$} routeTimes$={routeTimes$} />
        </div>
    );
};
