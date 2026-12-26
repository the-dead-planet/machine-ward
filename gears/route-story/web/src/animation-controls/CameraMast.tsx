import { FC } from "react";
import type { Map } from "maplibre-gl";
import { useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import { Button, Icon, Slider } from "@web-ui";
import { Animatrix } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../model";
import { CameraRotation } from "./CameraRotation";
import { useCameraMastSettings } from "./useCameraMastSettings";
import { CAMERA_CONTROL_SIZE } from "./tinkers";
import styles from "./camera-mast.module.css";

export const CameraMast: FC<WebRouteStoryProps & { map: Map }> = (props) => {
    const { gearId, translationKey } = props;
    const theme = useTheme();
    const [{ isLessThanSm }] = useSubjectState(theme.media$);
    const {
        animationControls, setAnimationControls, axisLabels, autoRotateLabel, cameraZoomLabel, updateCamera, toggleHeadingTracking,
    } = useCameraMastSettings(props);
    const { followCurrentPointPosition, cameraZoom, followCurrentPointBearing, showRollDial } = animationControls;
    const [cameraLabel, bearingHint, trackingLabel, trackingAction, trackingHint, headingActionLabel, rollLabel, rollActionLabel, restoreLabel] = useMultipleTranslations([
        { n: gearId, t: translationKey.Camera },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.CameraBearingHint },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.CameraTracking },
        { n: props.animatrix.namespace, t: followCurrentPointPosition ? props.animatrix.translationKey.DisableCameraTracking : props.animatrix.translationKey.EnableCameraTracking },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.CameraTrackingHint },
        { n: props.animatrix.namespace, t: followCurrentPointBearing ? props.animatrix.translationKey.DisableAutoRotate : props.animatrix.translationKey.EnableAutoRotate },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.RollDial },
        { n: props.animatrix.namespace, t: showRollDial ? props.animatrix.translationKey.HideRollDial : props.animatrix.translationKey.ShowRollDial },
        { n: gearId, t: translationKey.RestoreDefaults },
    ]);

    return (
        <section
            className={styles.mast}
            aria-label={cameraLabel}
            data-appearance-mode={theme.mode}
            data-appearance-color="neutral"
            data-appearance-variant="ghost"
            data-size={CAMERA_CONTROL_SIZE}
        >
            <div className={styles.controls}>
                <div className={styles.tracking}>
                    <Button
                        size="sm"
                        color={followCurrentPointPosition ? "primary" : "neutral"}
                        variant="fill-inverse"
                        activeGlow="animate-borders-glow"
                        icon={Icons.NounProject.CameraRecording}
                        crossed={!followCurrentPointPosition}
                        aria-label={trackingLabel}
                        aria-pressed={followCurrentPointPosition}
                        tooltip={<>{trackingAction}<br />{trackingHint}</>}
                        tooltipPlacement="left"
                        onClick={() => setAnimationControls((previous) => ({ ...previous, followCurrentPointPosition: !previous.followCurrentPointPosition }))}
                    >
                        <Icon src={Icons.NounProject.Footsteps} size="sm" />
                    </Button>
                    <Button
                        size="sm"
                        color={followCurrentPointBearing ? "primary" : "neutral"}
                        variant="fill-inverse"
                        activeGlow="animate-borders-glow"
                        icon={Icons.NounProject.CameraRecording}
                        crossed={!followCurrentPointBearing}
                        aria-label={autoRotateLabel}
                        aria-pressed={followCurrentPointBearing}
                        tooltip={<>{headingActionLabel}<br />{bearingHint}</>}
                        tooltipPlacement="left"
                        onClick={toggleHeadingTracking}
                    >
                        <Icon src={Icons.NounProject.FollowPoint} size="sm" />
                    </Button>
                </div>
                <CameraRotation
                    compact={isLessThanSm}
                    labels={axisLabels}
                    restoreLabel={restoreLabel}
                    bearingHint={followCurrentPointBearing ? bearingHint : undefined}
                    values={animationControls}
                    onChange={updateCamera}
                    rollControl={(
                        <Button
                            size={CAMERA_CONTROL_SIZE}
                            variant="ghost"
                            color="tertiary"
                            className={styles["roll-toggle"]}
                            corners="circle"
                            icon={showRollDial ? Icons.NounProject.Show : Icons.NounProject.Hide}
                            aria-label={rollLabel}
                            aria-pressed={showRollDial}
                            tooltip={rollActionLabel}
                            tooltipPlacement="left"
                            onClick={() => setAnimationControls((previous) => ({ ...previous, showRollDial: !previous.showRollDial }))}
                        />
                    )}
                />
                <div className={styles.zoom}>
                    <Slider
                        size={CAMERA_CONTROL_SIZE}
                        thumbLabel={cameraZoom.toFixed(1)}
                        orientation="vertical"
                        ariaLabel={cameraZoomLabel}
                        value={cameraZoom}
                        min={Animatrix.zoomRange[0]}
                        max={Animatrix.zoomRange[1]}
                        step={0.1}
                        onChange={(value) => updateCamera("cameraZoom", value)}
                        showStepControls
                    />
                </div>
            </div>
        </section>
    );
};
