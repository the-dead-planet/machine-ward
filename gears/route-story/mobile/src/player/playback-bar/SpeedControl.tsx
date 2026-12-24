import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Icons, useTheme } from "@ui";
import { Icon, NumberInput, Text, Tooltip } from "@mobile-ui";
import { PLAYBACK_CONTROL_SIZE, playbackStepControlLayout, type PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";

const styles = StyleSheet.create({
    compact: {
        paddingStart: 2,
    },
    border: {
        borderStartWidth: 0,
    },
    speedIcon: {
        marginEnd: 2,
    },
});

export const SpeedControl: FC<{ speed: PlaybackSpeed; compact: boolean }> = ({
    speed,
    compact,
}) => {
    const { border } = useTheme().resolveAppearance("outline", "tertiary");
    const renderSpeedIcon = (glyphColor: string) => (
        <Tooltip color="tertiary" content={speed?.tooltip} placement="top">
            <View style={styles.speedIcon} accessible={!!speed} accessibilityRole="image" accessibilityLabel={speed?.hint}>
                <Icon icon={Icons.NounProject.Speed} size="sm" color={glyphColor} />
            </View>
        </Tooltip>
    );

    return speed ? (
        <View style={compact ? styles.compact : undefined}>
            <NumberInput
                value={speed.value}
                displayValue={speed.displayValue}
                min={speed.min}
                max={speed.max}
                onChange={speed.onChange}
                ariaLabel={speed.hint}
                {...playbackStepControlLayout}
                prepend={compact ? undefined : renderSpeedIcon}
                unit={speed.unit}
                color="tertiary"
                variant="ghost"
                size={PLAYBACK_CONTROL_SIZE}
                textAlign="right"
                autoSelect
                commitOnBlur
                fitContent
            />
            <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { borderColor: border.color, borderWidth: border.width }, styles.border]}
            />
        </View>
    ) : (
        <>
            {!compact && renderSpeedIcon("tertiary")}
            <Text usage="label" color="tertiary">—</Text>
        </>
    );
};
