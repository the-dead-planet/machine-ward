import { FC, useState } from "react";
import { StyleSheet, View } from "react-native";
import { TopToolsProps, useMultipleTranslations } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { Badge, Button, Caption, Icon, NumberInput, Slider } from "@mobile-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import {
    Animatrix, CAMERA_CONTROL_SIZE, cameraAxisColors, cameraAxisRanges, enabledCameraAxes,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";
import { CameraRotation } from "./CameraRotation";
import { useMobileCameraMast } from "./useMobileCameraMast";

const styles = StyleSheet.create({
    anchor: {
        marginLeft: "auto",
        paddingTop: 4,
    },
    mast: {
        flexDirection: "row",
        alignItems: "center",
        padding: 4,
        borderRadius: 8,
    },
    controls: {
        width: 120,
        gap: 2,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-evenly",
        gap: 4,
    },
    field: {
        flex: 1,
    },
    button: {
        minHeight: 34,
        minWidth: 34,
        paddingHorizontal: 5,
    },
    zoom: {
        alignItems: "center",
        width: 40,
    },
    link: {
        position: "absolute",
        right: 0,
        top: 0,
    },
});

type Props = TopToolsProps<MobileMap> & MobileRouteStoryProps;

export const CameraControl: FC<Props> = (props) => {
    const [{ geojson }] = useSubjectState(props.data$);
    return geojson ? <CameraMast {...props} /> : null;
};

const CameraMast: FC<Props> = ({ gearId, translationKey, map, animatrix, playerOperator }) => {
    const theme = useTheme();
    const [short, setShort] = useState(false);
    const {
        animationControls, updateCamera, toggleTracking, toggleHeadingTracking, axisLabels, autoRotateLabel, cameraZoomLabel,
    } = useMobileCameraMast(animatrix, map, playerOperator.currentHeading);
    const { followCurrentPointPosition: tracking, followCurrentPointBearing: heading, cameraZoom } = animationControls;
    const { namespace: n, translationKey: key } = animatrix;
    const [camera, trackingLabel, trackingHint, headingHint, restore, linked, trackingAction, headingAction] = useMultipleTranslations([
        { n: gearId, t: translationKey.Camera },
        { n, t: key.CameraTracking },
        { n, t: key.CameraTrackingHint },
        { n, t: key.CameraBearingHint },
        { n: gearId, t: translationKey.RestoreDefaults },
        { n, t: key.LinkedCameraCompass },
        { n, t: tracking ? key.DisableCameraTracking : key.EnableCameraTracking },
        { n, t: heading ? key.DisableAutoRotate : key.EnableAutoRotate },
    ]);
    const rotation = (
        <View>
            <CameraRotation animatrix={animatrix} values={animationControls} onChange={updateCamera} />
            {!tracking && <Badge style={styles.link} icon={Icons.NounProject.Link} color="intel" />}
        </View>
    );
    const trackingButton = (enabled: boolean, label: string, action: string, hint: string, icon: typeof Icons.NounProject.Footsteps, toggle: () => void) => {
        const color = enabled ? "primary" : "neutral";
        const variant = enabled ? "fill" : "outline";
        return (
            <Button
                style={styles.button}
                size="sm"
                icon={Icons.NounProject.CameraRecording}
                tooltip={`${action}\n${hint}`}
                tooltipPlacement="left"
                color={color}
                variant={variant}
                accessibilityLabel={label}
                accessibilityHint={hint}
                accessibilityState={{ selected: enabled }}
                onPress={toggle}
            >
                <Icon icon={icon} size="sm" color={theme.resolveAppearance(variant, color).glyphs} />
            </Button>
        );
    };

    return (
        <View pointerEvents="box-none" style={styles.anchor} onLayout={({ nativeEvent }) => setShort(nativeEvent.layout.height < 230)}>
            <View style={[styles.mast, { backgroundColor: theme.resolveAppearance("fill-translucent", "neutral").surface }]}>
                {tracking && (
                    <View
                        style={styles.zoom}
                        onStartShouldSetResponderCapture={() => {
                            animatrix.beginMastDrag();
                            return false;
                        }}
                        onTouchEnd={animatrix.endMastDrag}
                        onTouchCancel={animatrix.endMastDrag}
                    >
                        <Slider
                            orientation="vertical"
                            size={short ? CAMERA_CONTROL_SIZE : "sm"}
                            ariaLabel={cameraZoomLabel}
                            value={cameraZoom}
                            min={Animatrix.zoomRange[0]}
                            max={Animatrix.zoomRange[1]}
                            step={Animatrix.zoomStep}
                            onChange={(value) => updateCamera("cameraZoom", value)}
                            showStepControls
                        />
                        <Caption size="sm">{cameraZoom.toFixed(1)}</Caption>
                    </View>
                )}
                {short && rotation}
                <View style={styles.controls}>
                    <View style={styles.row}>
                        {trackingButton(tracking, trackingLabel, trackingAction, tracking ? trackingHint : `${trackingHint} ${linked}`, Icons.NounProject.Footsteps, toggleTracking)}
                        {tracking && trackingButton(heading, autoRotateLabel, headingAction, headingHint, Icons.NounProject.FollowPoint, toggleHeadingTracking)}
                    </View>
                    {!short && rotation}
                    {enabledCameraAxes.map((axis) => {
                        const value = animationControls[axis];
                        const initial = Animatrix.defaultControls[axis];
                        const label = axisLabels[axis];
                        return (
                            <View key={axis} style={styles.row}>
                                <View style={styles.field}>
                                    <NumberInput
                                        ariaLabel={`${camera}: ${label}`}
                                        value={value}
                                        displayValue={Math.round(value)}
                                        prepend={axis === "cameraBearing" && heading && Math.round(value) > 0
                                            ? (color) => <Icon icon={Icons.NounProject.PlusMini} color={color} size="xs" />
                                            : undefined}
                                        unit="°"
                                        min={cameraAxisRanges[axis][0]}
                                        max={cameraAxisRanges[axis][1]}
                                        step={1}
                                        size="sm"
                                        color={cameraAxisColors[axis]}
                                        textAlign="right"
                                        autoSelect
                                        clampToBounds
                                        commitOnBlur
                                        showStepControls={false}
                                        onChange={(next) => updateCamera(axis, next)}
                                    />
                                </View>
                                <Button
                                    style={styles.button}
                                    icon={Icons.NounProject.Restore}
                                    size={CAMERA_CONTROL_SIZE}
                                    variant="ghost"
                                    corners="circle"
                                    color={cameraAxisColors[axis]}
                                    accessibilityLabel={`${restore}: ${label} ${initial}°`}
                                    disabled={value === initial}
                                    onPress={() => updateCamera(axis, initial)}
                                />
                            </View>
                        );
                    })}
                </View>
            </View>
        </View>
    );
};
