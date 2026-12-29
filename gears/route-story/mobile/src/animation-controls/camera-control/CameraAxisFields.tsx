import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Caption, NumberInput, textHaloOffsets } from "@mobile-ui";
import { Icons, useTheme } from "@ui";
import {
    Animatrix, CAMERA_CONTROL_SIZE, cameraAxisColors, cameraAxisRanges, enabledCameraAxes, useCameraMastSettings,
} from "@thedeadplanet/machine-ward-gears-route-story-common";

const styles = StyleSheet.create({
    fields: {
        flexDirection: "row",
        alignItems: "center",
    },
    column: {
        alignItems: "flex-end",
    },
    cell: {
        justifyContent: "center",
    },
    label: {
        alignItems: "flex-end",
        marginRight: 4,
    },
    restore: {
        width: 14,
        minWidth: 14,
        height: 14,
        minHeight: 14,
        padding: 0,
    },
});

type Props = Pick<
    ReturnType<typeof useCameraMastSettings>,
    | "animationControls"
    | "axisLabels"
    | "updateCamera"
> & {
    compact: boolean;
    restore: string;
};

export const CameraAxisFields: FC<Props> = ({
    animationControls,
    axisLabels,
    updateCamera,
    compact,
    restore,
}) => {
    const theme = useTheme();
    const halo = theme.color("neutral", theme.isDark ? 900 : 50);
    const labelSize = compact ? 9 : 10;
    const { height, fontSize } = theme.sizes.control[CAMERA_CONTROL_SIZE];

    return (
        <View style={styles.fields} pointerEvents="box-none">
            <View style={styles.column} pointerEvents="none" aria-hidden>
                {enabledCameraAxes.map((axis) => (
                    <View key={axis} style={[styles.cell, styles.label, { height }]}>
                        {textHaloOffsets.map((offset, index) => (
                            <Caption
                                key={index}
                                accessible={false}
                                style={{ position: "absolute", fontSize: labelSize, color: halo, transform: [offset] }}
                            >
                                {axisLabels[axis]}
                            </Caption>
                        ))}
                        <Caption
                            color={cameraAxisColors[axis]}
                            variant="ghost"
                            accessible={false}
                            style={{ fontSize: labelSize }}
                        >
                            {axisLabels[axis]}
                        </Caption>
                    </View>
                ))}
            </View>
            <View style={styles.column} pointerEvents="box-none">
                {enabledCameraAxes.map((axis) => {
                    const value = animationControls[axis];
                    const offset = axis === "cameraBearing" && animationControls.rotateCameraWithRoute && Math.round(value) > 0;

                    return (
                        <NumberInput
                            key={axis}
                            ariaLabel={axisLabels[axis]}
                            digitStyle={{ fontSize: compact ? 10 : fontSize, paddingHorizontal: 1 }}
                            digitHalo={halo}
                            value={value}
                            displayValue={Math.round(value)}
                            prepend={offset ? (color) => <Caption style={{ color }}>+</Caption> : undefined}
                            unit="°"
                            min={cameraAxisRanges[axis][0]}
                            max={cameraAxisRanges[axis][1]}
                            step={1}
                            size={CAMERA_CONTROL_SIZE}
                            variant="ghost"
                            color={cameraAxisColors[axis]}
                            fitContent
                            textAlign="right"
                            autoSelect
                            clampToBounds
                            commitOnBlur
                            showStepControls={false}
                            onChange={(next) => updateCamera(axis, next)}
                        />
                    );
                })}
            </View>
            <View pointerEvents="box-none">
                {enabledCameraAxes.map((axis) => {
                    const initial = Animatrix.defaultControls[axis];

                    return (
                        <View key={axis} style={[styles.cell, { height }]}>
                            <Button
                                style={styles.restore}
                                icon={Icons.NounProject.Restore}
                                iconSize={10}
                                size={CAMERA_CONTROL_SIZE}
                                variant="ghost"
                                corners="circle"
                                color={cameraAxisColors[axis]}
                                hitSlop={2}
                                accessibilityLabel={`${restore}: ${axisLabels[axis]} ${initial}°`}
                                disabled={animationControls[axis] === initial}
                                onPress={() => updateCamera(axis, initial)}
                            />
                        </View>
                    );
                })}
            </View>
        </View>
    );
};
