import { CSSProperties, FC, ReactNode } from "react";
import { Divider } from "@web-ui";
import { useWebMachineWard } from "@web-apparatus";
import { PLAYBACK_CONTROL_ROW_HEIGHT, usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import { PacingControls } from "./PacingControls";
import { PlaybackLabel } from "./PlaybackLabel";
import { RecordingTiming } from "./RecordingTiming";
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
        <RecordingTiming
            gearId={gearId}
            translationKey={translationKey}
            animatrix={animatrix}
            displayedImageCount$={displayedImageCount$}
        />
    );
    const controls = (
        <div className={styles['footer-controls']}>
            {showControls && !compact && <PlaybackLabel animatrix={animatrix} />}
            {inlineRouteName && routeName}
            {showControls && <>
                {pacing}
                {timing}
            </>}
        </div>
    );

    return (
        <div
            className={styles.footer}
            style={{ '--playback-control-row-height': `${PLAYBACK_CONTROL_ROW_HEIGHT}px` } as CSSProperties}
            data-appearance-variant="default"
            data-appearance-color="neutral"
        >
            <Divider color="tertiary" aria-hidden="true" />
            {compact ? <div className={styles['controls-scroll']}>{controls}</div> : controls}
            {!inlineRouteName && showControls && <Divider color="tertiary" aria-hidden="true" />}
            {!inlineRouteName && routeName}
        </div>
    );
};
