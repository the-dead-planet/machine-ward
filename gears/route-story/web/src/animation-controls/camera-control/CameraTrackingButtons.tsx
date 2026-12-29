import { FC } from "react";
import { Icons } from "@ui";
import { Button, Icon } from "@web-ui";
import type { useCameraMastSettings } from "@thedeadplanet/machine-ward-gears-route-story-common";
import styles from "./camera-mast.module.css";

type Props = Pick<
    ReturnType<typeof useCameraMastSettings>,
    | "animationControls"
    | "toggleCameraTracking"
    | "toggleRotateCameraWithRoute"
    | "rotateCameraWithRouteLabel"
    | "cameraTrackingLabel"
    | "cameraTrackingAction"
    | "cameraTrackingHint"
    | "rotateCameraWithRouteAction"
    | "rotateCameraWithRouteHint"
> & {
    compact: boolean;
};

export const CameraTrackingButtons: FC<Props> = ({
    compact,
    animationControls,
    toggleCameraTracking,
    toggleRotateCameraWithRoute,
    rotateCameraWithRouteLabel,
    cameraTrackingLabel,
    cameraTrackingAction,
    cameraTrackingHint,
    rotateCameraWithRouteAction,
    rotateCameraWithRouteHint,
}) => {
    const { cameraTrackingEnabled, rotateCameraWithRoute } = animationControls;
    const size = compact ? "xs" : "sm";

    const renderButton = (
        enabled: boolean,
        name: string,
        tooltip: string,
        description: string,
        icon: string,
        toggle: () => void,
    ) => (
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
            <Icon
                src={icon}
                size={size}
            />
        </Button>
    );

    return (
        <div className={styles.tracking}>
            {renderButton(
                cameraTrackingEnabled,
                cameraTrackingLabel,
                cameraTrackingAction,
                cameraTrackingHint,
                Icons.NounProject.Footsteps,
                toggleCameraTracking,
            )}
            {cameraTrackingEnabled && renderButton(
                rotateCameraWithRoute,
                rotateCameraWithRouteLabel,
                rotateCameraWithRouteAction,
                rotateCameraWithRouteHint,
                Icons.NounProject.FollowPoint,
                toggleRotateCameraWithRoute,
            )}
        </div>
    );
};
