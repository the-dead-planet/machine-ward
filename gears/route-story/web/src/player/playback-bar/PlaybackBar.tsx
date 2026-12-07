import { FC } from "react";
import classNames from "classnames";
import { Divider } from "@web-ui";
import { useWebMachineWard } from "@web-apparatus";
import { usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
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
    const { cartomancer } = useWebMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);

    return (
        <div className={classNames(styles.footer, compact && styles['footer-stacked'])}>
            <Divider color="tertiary" aria-hidden="true" />
            <div className={styles['footer-controls']}>
                <div className={styles['footer-pacing']}>
                    <PlaybackLabel animatrix={animatrix} />
                    <PacingControls animatrix={animatrix} speed={speed} />
                </div>
                <TimingControls
                    gearId={gearId}
                    translationKey={translationKey}
                    speedHint={speed?.hint}
                    animatrix={animatrix}
                    displayedImageCount$={displayedImageCount$}
                    compact={compact}
                />
            </div>
        </div>
    );
};
