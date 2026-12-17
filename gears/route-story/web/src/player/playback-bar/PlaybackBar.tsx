import { CSSProperties, FC, ReactNode } from "react";
import classNames from "classnames";
import { Divider } from "@web-ui";
import { useWebMachineWard } from "@web-apparatus";
import { PLAYBACK_CONTROL_ROW_HEIGHT, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { PlaybackLabel } from "./PlaybackLabel";
import { TimingControls } from "./TimingControls";
import styles from './playback-bar.module.css';

export const PlaybackBar: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$"> & {
    compact: boolean;
    showControls: boolean;
    inlineRouteName: boolean;
    routeName: ReactNode;
}> = ({
    gearId,
    translationKey,
    data$,
    routeTimes$,
    animatrix,
    displayedImageCount$,
    compact,
    showControls,
    inlineRouteName,
    routeName,
}) => {
    const { cartomancer } = useWebMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const pacing = (
        <div className={styles['footer-pacing']}>
            <PacingControls animatrix={animatrix} speed={speed} compact={compact} />
        </div>
    );
    const timing = (
        <TimingControls
            gearId={gearId}
            translationKey={translationKey}
            speedHint={speed?.hint}
            animatrix={animatrix}
            displayedImageCount$={displayedImageCount$}
            compact={compact}
        />
    );

    return (
        <div
            className={classNames(styles.footer, compact && styles['footer-stacked'])}
            style={{ '--playback-control-row-height': `${PLAYBACK_CONTROL_ROW_HEIGHT}px` } as CSSProperties}
            data-appearance-variant="default"
            data-appearance-color="neutral"
        >
            <Divider color="tertiary" aria-hidden="true" />
            <div className={styles['footer-controls']}>
                {showControls && !compact && <PlaybackLabel animatrix={animatrix} />}
                {inlineRouteName && routeName}
                {showControls && <>
                    {!compact && pacing}
                    {compact ? (
                        <div className={styles['footer-timing']}>
                            {timing}
                        </div>
                    ) : timing}
                    {compact && <Divider color="tertiary" aria-hidden="true" />}
                    {compact && pacing}
                </>}
            </div>
            {!inlineRouteName && showControls && <Divider color="tertiary" aria-hidden="true" />}
            {!inlineRouteName && routeName}
        </div>
    );
};
