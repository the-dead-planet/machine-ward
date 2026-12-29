import { FC, useEffect, useRef } from "react";
import type { Map } from "maplibre-gl";
import { isCompactToolLayout, useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import { Button, Slider, Tooltip } from "@web-ui";
import { Animatrix, CAMERA_CONTROL_SIZE, useCameraMastSettings } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import { CameraRotation } from "./CameraRotation";
import { CameraTrackingButtons } from "./CameraTrackingButtons";
import { useMapCameraSync } from "./useMapCameraSync";
import { usePlaybackNavigation } from "./usePlaybackNavigation";
import styles from "./camera-mast.module.css";

export const CameraMast: FC<WebRouteStoryProps & { map: Map }> = ({
    gearId,
    translationKey,
    map,
    animatrix,
    playerOperator,
}) => {
    const theme = useTheme();
    const [{ windowWidth }] = useSubjectState(theme.media$);
    const compact = isCompactToolLayout(windowWidth);
    const zoomFrame = useRef<number | undefined>(undefined);
    const settings = useCameraMastSettings(animatrix, playerOperator.currentHeading, (change) => {
        if (change.zoom !== undefined && animatrix.cameraPreview$.value?.cameraZoom !== undefined) {
            if (zoomFrame.current === undefined) {
                zoomFrame.current = requestAnimationFrame(() => {
                    zoomFrame.current = undefined;
                    map.jumpTo({ zoom: animatrix.liveControls.cameraZoom }, { cameraSource: "mast" });
                });
            }

            return;
        }
        map.jumpTo(change, { cameraSource: "mast" });
    });
    const {
        animationControls,
        setAnimationControls,
        axisLabels,
        cameraZoomLabel,
        updateCamera,
    } = settings;
    const { cameraTrackingEnabled, cameraZoom, rotateCameraWithRoute, showRollDial } = animationControls;
    const { namespace: n, translationKey: key } = animatrix;

    const [
        cameraLabel,
        bearingHint,
        rollLabel,
        rollActionLabel,
        restoreLabel,
        blockedHint,
        compassHint,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.Camera },
        { n, t: key.CameraBearingOffsetHint },
        { n, t: key.RollDial },
        { n, t: showRollDial ? key.HideRollDial : key.ShowRollDial },
        { n: gearId, t: translationKey.RestoreDefaults },
        { n, t: key.CameraNavigationBlocked },
        { n, t: key.LinkedCameraCompass },
    ]);

    useEffect(() => () => {
        if (zoomFrame.current !== undefined) {
            cancelAnimationFrame(zoomFrame.current);
            zoomFrame.current = undefined;
        }
        animatrix.endMastDrag();
    }, [animatrix, map]);

    useMapCameraSync(map, animatrix, cameraTrackingEnabled);
    usePlaybackNavigation(map, cameraTrackingEnabled, blockedHint);

    const linkedCompassHint = cameraTrackingEnabled ? undefined : compassHint;

    return (
        <section
            className={styles.mast}
            aria-label={cameraLabel}
            aria-description={linkedCompassHint}
            data-compact={compact || undefined}
            data-appearance-mode={theme.mode}
            data-appearance-color="neutral"
            data-appearance-variant="ghost"
            data-size={CAMERA_CONTROL_SIZE}
        >
            <div className={styles.controls}>
                <CameraTrackingButtons
                    {...settings}
                    compact={compact}
                />
                <CameraRotation
                    compassHint={linkedCompassHint}
                    compact={compact}
                    labels={axisLabels}
                    restoreLabel={restoreLabel}
                    bearingHint={rotateCameraWithRoute ? bearingHint : undefined}
                    values={animationControls}
                    onChange={updateCamera}
                    onDragStart={animatrix.beginMastDrag}
                    onDragEnd={animatrix.endMastDrag}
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
                {cameraTrackingEnabled && (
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
                                step={Animatrix.zoomStep}
                                onPointerDown={(event) => {
                                    if (event.button === 0) {
                                        event.currentTarget.setPointerCapture(event.pointerId);
                                        animatrix.beginMastDrag();
                                    }
                                }}
                                onLostPointerCapture={animatrix.endMastDrag}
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
