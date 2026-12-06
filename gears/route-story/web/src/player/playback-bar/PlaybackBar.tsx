import { FC } from "react";
import classNames from "classnames";
import { Divider } from "@web-ui";
import { useSubjectState } from "@tinker-chest";
import { WebRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { PlaybackLabel } from "./PlaybackLabel";
import { TimingControls } from "./TimingControls";
import styles from './playback-bar.module.css';

export const PlaybackBar: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId,
    translationKey,
    data$,
    routeTimes$,
    animatrix,
    displayedImageCount$,
    compact,
}) => {
    const [{ geojson }] = useSubjectState(data$);
    const stackFooter = !!geojson && compact;

    return (
        <div className={classNames(styles.footer, stackFooter && styles['footer-stacked'])}>
            <Divider color="tertiary" aria-hidden="true" />
            <div className={styles['footer-controls']}>
                <div className={styles['footer-pacing']}>
                    <PlaybackLabel animatrix={animatrix} />
                    <PacingControls animatrix={animatrix} data$={data$} routeTimes$={routeTimes$} />
                </div>
                <TimingControls
                    gearId={gearId}
                    translationKey={translationKey}
                    data$={data$}
                    routeTimes$={routeTimes$}
                    animatrix={animatrix}
                    displayedImageCount$={displayedImageCount$}
                    compact={compact}
                />
            </div>
        </div>
    );
};
