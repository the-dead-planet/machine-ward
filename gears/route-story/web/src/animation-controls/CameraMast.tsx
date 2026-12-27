import { FC, useEffect } from "react";
import type { Map, MapEventType } from "maplibre-gl";
import { useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import { Button, Icon, Slider, Tooltip } from "@web-ui";
import { Animatrix, CAMERA_CONTROL_SIZE, useCameraMastSettings } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../model";
import { CameraRotation } from "./CameraRotation";
import { usePlaybackNavigation } from "./usePlaybackNavigation";
import styles from "./camera-mast.module.css";

export const CameraMast: FC<WebRouteStoryProps & { map: Map }> = (props) => {
    const { gearId, translationKey, map, animatrix, playerOperator } = props;
    const theme = useTheme();
    const [{ isLessThanSm }] = useSubjectState(theme.media$);
    const {
        animationControls,
        setAnimationControls,
        axisLabels,
        autoRotateLabel,
        cameraZoomLabel,
        updateCamera,
        toggleTracking,
        toggleHeadingTracking,
    } = useCameraMastSettings(animatrix, playerOperator.currentHeading, (change) => map.jumpTo(change, { cameraSource: "mast" }));

    const { followCurrentPointPosition, cameraZoom, followCurrentPointBearing, showRollDial } = animationControls;

    useEffect(() => {
        if (followCurrentPointPosition) {
            return;
        }
        const preview = (event: MapEventType["move"]) => {
            if (!event.originalEvent && !("cameraSource" in event && event.cameraSource === "navigation")) {
                return;
            }
            if (event.type === "rotate") {
                animatrix.previewMapCamera({ bearing: map.getBearing() });
            } else {
                animatrix.previewMapCamera({ pitch: map.getPitch() });
            }
        };
        const events = ["rotate", "pitch"] as const;
        for (const event of events) {
            map.on(event, preview);
        }
        map.on("moveend", animatrix.commitMapCamera);
        return () => {
            for (const event of events) {
                map.off(event, preview);
            }
            map.off("moveend", animatrix.commitMapCamera);
            animatrix.cameraPreview$.next(null);
        };
    }, [map, animatrix, followCurrentPointPosition]);

    const [
        cameraLabel,
        bearingHint,
        trackingLabel,
        trackingAction,
        trackingHint,
        headingActionLabel,
        rollLabel,
        rollActionLabel,
        restoreLabel,
        blockedHint,
        compassHint,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.Camera },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.CameraBearingHint },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.CameraTracking },
        { n: props.animatrix.namespace, t: followCurrentPointPosition ? props.animatrix.translationKey.DisableCameraTracking : props.animatrix.translationKey.EnableCameraTracking },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.CameraTrackingHint },
        { n: props.animatrix.namespace, t: followCurrentPointBearing ? props.animatrix.translationKey.DisableAutoRotate : props.animatrix.translationKey.EnableAutoRotate },
        { n: props.animatrix.namespace, t: props.animatrix.translationKey.RollDial },
        { n: props.animatrix.namespace, t: showRollDial ? props.animatrix.translationKey.HideRollDial : props.animatrix.translationKey.ShowRollDial },
        { n: gearId, t: translationKey.RestoreDefaults },
        { n: animatrix.namespace, t: animatrix.translationKey.CameraNavigationBlocked },
        { n: animatrix.namespace, t: animatrix.translationKey.LinkedCameraCompass },
    ]);

    usePlaybackNavigation(map, followCurrentPointPosition, blockedHint);
    
    const linkedCompassHint = followCurrentPointPosition ? undefined : compassHint;

    return (
        <section
            className={styles.mast}
            aria-label={cameraLabel}
            aria-description={linkedCompassHint}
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
                        onClick={toggleTracking}
                    >
                        <Icon src={Icons.NounProject.Footsteps} size="sm" />
                    </Button>
                    {followCurrentPointPosition && (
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
                    )}
                </div>
                <CameraRotation
                    compassHint={linkedCompassHint}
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
                {followCurrentPointPosition && (
                    <Tooltip content={cameraZoomLabel} placement="left" size={CAMERA_CONTROL_SIZE}>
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
                    </Tooltip>
                )}
            </div>
        </section>
    );
};
