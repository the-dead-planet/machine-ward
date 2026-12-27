import { CSSProperties, FC, ReactNode } from "react";
import { Divider } from "@web-ui";
import { useWebMachineWard } from "@web-apparatus";
import { PLAYBACK_CONTROL_ROW_HEIGHT, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { RecordingFrameRate } from "./RecordingFrameRate";
import { RecordingTiming } from "./RecordingTiming";
import styles from './playback-bar.module.css';

export const PlaybackBar: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$" | "playbackPresets"> & {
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
    playbackPresets,
    compact,
    showControls,
    inlineRouteName,
    routeName,
}) => {
    const { cartomancer } = useWebMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const routeControls = (
        <div className={styles['route-controls']}>
            {showControls && <RecordingFrameRate {...{ gearId, translationKey, playbackPresets }} />}
            {routeName}
        </div>
    );
    const pacing = (
        <div className={styles['footer-pacing']}>
            <PacingControls animatrix={animatrix} speed={speed} compact={compact} />
        </div>
    );
    const timing = (
        <RecordingTiming
            gearId={gearId}
            translationKey={translationKey}
            animatrix={animatrix}
            displayedImageCount$={displayedImageCount$}
            compact={compact}
        />
    );
    const controls = (
        <div className={styles['footer-controls']}>
            {showControls && <Divider className={styles['controls-divider-start']} color="tertiary" aria-hidden="true" />}
            {inlineRouteName && routeControls}
            {showControls && (
                <div className={styles['footer-inputs']}>
                    {pacing}
                    {timing}
                </div>
            )}
            {!inlineRouteName && showControls && (
                <Divider className={styles['controls-divider-end']} color="tertiary" aria-hidden="true" />
            )}
        </div>
    );

    return (
        <div
            className={styles.footer}
            style={{ '--playback-control-row-height': `${PLAYBACK_CONTROL_ROW_HEIGHT}px` } as CSSProperties}
            data-appearance-variant="default"
            data-appearance-color="neutral"
        >
            {!showControls && <Divider color="tertiary" aria-hidden="true" />}
            {controls}
            {!inlineRouteName && routeControls}
        </div>
    );
};
