import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Button, Icon } from "@mobile-ui";
import { Icons, useTheme } from "@ui";
import type { Animatrix, useCameraMastSettings } from "@the-dead-planet/machine-ward-gears-route-story-common";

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

type Props = Pick<ReturnType<typeof useCameraMastSettings>, "animationControls" | "toggleTracking" | "toggleHeadingTracking" | "autoRotateLabel"> & {
    animatrix: Animatrix;
    compact: boolean;
    headingHint: string;
};

export const CameraTrackingButtons: FC<Props> = ({
    animatrix, compact, animationControls, toggleTracking, toggleHeadingTracking, autoRotateLabel, headingHint,
}) => {
    const theme = useTheme();
    const { followCurrentPointPosition: tracking, followCurrentPointBearing: heading } = animationControls;
    const { namespace: n, translationKey: key } = animatrix;
    const [trackingLabel, trackingHint, trackingAction, headingAction] = useMultipleTranslations([
        { n, t: key.CameraTracking },
        { n, t: key.CameraTrackingHint },
        { n, t: tracking ? key.DisableCameraTracking : key.EnableCameraTracking },
        { n, t: heading ? key.DisableAutoRotate : key.EnableAutoRotate },
    ]);
    const size = compact ? "xs" : "sm";
    const { height } = theme.sizes.control[size];
    const button = (enabled: boolean, label: string, action: string, hint: string, icon: typeof Icons.NounProject.Footsteps, toggle: () => void) => {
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
                    <Icon icon={icon} size={size} color={glyphs} />
                </Button>
                {!enabled && <View pointerEvents="none" style={[styles.cross, { backgroundColor: glyphs }]} />}
            </View>
        );
    };
    return (
        <View style={styles.tracking} pointerEvents="box-none">
            {button(tracking, trackingLabel, trackingAction, trackingHint, Icons.NounProject.Footsteps, toggleTracking)}
            {tracking && button(heading, autoRotateLabel, headingAction, headingHint, Icons.NounProject.FollowPoint, toggleHeadingTracking)}
        </View>
    );
};
