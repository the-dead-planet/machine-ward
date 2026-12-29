import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { isCompactToolLayout, TopToolsProps, useMultipleTranslations } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { Badge, Slider, Tooltip } from "@mobile-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import { Animatrix, CAMERA_CONTROL_SIZE, enabledCameraAxes } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";
import { CameraAxisFields } from "./CameraAxisFields";
import { CameraRotation } from "./CameraRotation";
import { CameraTrackingButtons } from "./CameraTrackingButtons";
import { useMobileCameraMast } from "./useMobileCameraMast";

const fieldGap = 6;
const styles = StyleSheet.create({
    mast: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    rotation: {
        alignItems: "flex-end",
        gap: fieldGap,
    },
    top: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 4,
    },
    link: {
        position: "absolute",
        right: 0,
        bottom: 0,
    },
});

export const CameraMast: FC<TopToolsProps<MobileMap> & MobileRouteStoryProps> = ({
    gearId,
    translationKey,
    map,
    animatrix,
    playerOperator,
}) => {
    const theme = useTheme();
    const [{ windowWidth }] = useSubjectState(theme.media$);
    const compact = isCompactToolLayout(windowWidth);
    const settings = useMobileCameraMast(animatrix, map, playerOperator.currentHeading);
    const { animationControls, updateCamera, cameraZoomLabel } = settings;
    const { cameraTrackingEnabled, cameraZoom } = animationControls;
    const { namespace: n, translationKey: key } = animatrix;

    const [
        restore,
        linked,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.RestoreDefaults },
        { n, t: key.LinkedCameraCompass },
    ]);
    
    const control = theme.sizes.control[CAMERA_CONTROL_SIZE];
    const width = theme.sizes.control.lg.height * (compact ? 2 : 3);
    const height = width * 100 / 120;
    const mastHeight = height + fieldGap + enabledCameraAxes.length * control.height;

    return (
        <View pointerEvents="box-none" style={[styles.mast, { gap: control.gap }]}>
            <View pointerEvents="box-none" style={styles.rotation}>
                <View pointerEvents="box-none" style={styles.top}>
                    <CameraTrackingButtons
                        {...settings}
                        compact={compact}
                    />
                    <View pointerEvents="box-none">
                        <CameraRotation
                            animatrix={animatrix}
                            values={animationControls}
                            onChange={updateCamera}
                            compact={compact}
                            width={width}
                            height={height}
                        />
                        {!cameraTrackingEnabled && (
                            <View style={styles.link}>
                                <Tooltip content={linked} placement="left" color="intel">
                                    <View accessible accessibilityLabel={linked}>
                                        <Badge icon={Icons.NounProject.Link} color="intel" />
                                    </View>
                                </Tooltip>
                            </View>
                        )}
                    </View>
                </View>
                <CameraAxisFields {...settings} compact={compact} restore={restore} />
            </View>
            {cameraTrackingEnabled && (
                <View
                    onStartShouldSetResponderCapture={() => {
                        animatrix.beginMastDrag();

                        return false;
                    }}
                    onTouchEnd={animatrix.endMastDrag}
                    onTouchCancel={animatrix.endMastDrag}
                >
                    <Slider
                        orientation="vertical"
                        size={CAMERA_CONTROL_SIZE}
                        verticalTrackHeight={mastHeight - 2 * control.height}
                        stepControlsProps={{ gap: 0 }}
                        ariaLabel={cameraZoomLabel}
                        thumbLabel={cameraZoom.toFixed(1)}
                        value={cameraZoom}
                        min={Animatrix.zoomRange[0]}
                        max={Animatrix.zoomRange[1]}
                        step={Animatrix.zoomStep}
                        onChange={(value) => updateCamera("cameraZoom", value)}
                        showStepControls
                    />
                </View>
            )}
        </View>
    );
};
