import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Icon } from "@mobile-ui";
import { Icons, useTheme } from "@ui";
import type { useCameraMastSettings } from "@thedeadplanet/machine-ward-gears-route-story-common";

const styles = StyleSheet.create({
    tracking: {
        gap: 4,
    },
    button: {
        paddingHorizontal: 0,
        paddingVertical: 0,
        gap: 2,
    },
    cross: {
        position: "absolute",
        height: 2,
        width: "84%",
        top: "45%",
        left: "8%",
        transform: [{ rotate: "-36deg" }],
    },
});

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
    const theme = useTheme();
    const { cameraTrackingEnabled, rotateCameraWithRoute } = animationControls;
    const size = compact ? "xs" : "sm";
    const { height } = theme.sizes.control[size];

    const renderButton = (
        enabled: boolean,
        label: string,
        action: string,
        hint: string,
        icon: typeof Icons.NounProject.Footsteps,
        toggle: () => void,
    ) => {
        const color = enabled ? "primary" : "neutral";
        const { glyphs } = theme.resolveAppearance("fill-inverse", color);

        return (
            <View>
                <Button
                    style={[styles.button, { width: height * 2, borderRadius: height }]}
                    size={size}
                    icon={Icons.NounProject.CameraRecording}
                    tooltip={`${action}\n${hint}`}
                    tooltipPlacement="left"
                    color={color}
                    variant="fill-inverse"
                    activeGlow="animate-borders-glow"
                    accessibilityLabel={label}
                    accessibilityHint={hint}
                    accessibilityState={{ selected: enabled }}
                    onPress={toggle}
                >
                    <Icon
                        icon={icon}
                        size={size}
                        color={glyphs}
                    />
                </Button>
                {!enabled && <View pointerEvents="none" style={[styles.cross, { backgroundColor: glyphs }]} />}
            </View>
        );
    };

    return (
        <View style={styles.tracking} pointerEvents="box-none">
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
        </View>
    );
};
