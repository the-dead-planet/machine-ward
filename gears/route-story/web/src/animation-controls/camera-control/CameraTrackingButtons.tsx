import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Icons } from "@ui";
import { Button, Icon } from "@web-ui";
import type { Animatrix, useCameraMastSettings } from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from "./camera-mast.module.css";

type Props = Pick<ReturnType<typeof useCameraMastSettings>, "animationControls" | "toggleTracking" | "toggleHeadingTracking" | "autoRotateLabel"> & {
    animatrix: Animatrix;
    compact: boolean;
    bearingHint: string;
};

export const CameraTrackingButtons: FC<Props> = ({
    animatrix, compact, animationControls, toggleTracking, toggleHeadingTracking, autoRotateLabel, bearingHint,
}) => {
    const { followCurrentPointPosition: tracking, followCurrentPointBearing: heading } = animationControls;
    const { namespace: n, translationKey: key } = animatrix;
    const [label, action, hint, headingAction] = useMultipleTranslations([
        { n, t: key.CameraTracking },
        { n, t: tracking ? key.DisableCameraTracking : key.EnableCameraTracking },
        { n, t: key.CameraTrackingHint },
        { n, t: heading ? key.DisableAutoRotate : key.EnableAutoRotate },
    ]);
    const size = compact ? "xs" : "sm";
    const button = (enabled: boolean, name: string, tooltip: string, description: string, icon: string, toggle: () => void) => (
        <Button
            size={size}
            color={enabled ? "primary" : "neutral"}
            variant="fill-inverse"
            activeGlow="animate-borders-glow"
            icon={Icons.NounProject.CameraRecording}
            crossed={!enabled}
            aria-label={name}
            aria-pressed={enabled}
            tooltip={<>{tooltip}<br />{description}</>}
            tooltipPlacement="left"
            onClick={toggle}
        >
            <Icon src={icon} size={size} />
        </Button>
    );
    return (
        <div className={styles.tracking}>
            {button(tracking, label, action, hint, Icons.NounProject.Footsteps, toggleTracking)}
            {tracking && button(heading, autoRotateLabel, headingAction, bearingHint, Icons.NounProject.FollowPoint, toggleHeadingTracking)}
        </div>
    );
};
