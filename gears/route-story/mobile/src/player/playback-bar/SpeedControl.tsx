import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Icons, useTheme } from "@ui";
import { Icon, NumberInput, Text, Tooltip } from "@mobile-ui";
import { playbackStepControlLayout, type PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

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

export const SpeedControl: FC<Pick<MobileRouteStoryProps, "animatrix"> & { speed: PlaybackSpeed; compact: boolean }> = ({
    speed,
    animatrix,
    compact,
}) => {
    const { border } = useTheme().resolveAppearance("outline", "tertiary");
    const [increaseSpeed, decreaseSpeed] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.IncreasePlaybackSpeed },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreasePlaybackSpeed },
    ]);

    const renderSpeedIcon = (glyphColor: string) => (
        <Tooltip color="tertiary" content={speed?.hint} placement="top">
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
                stepTooltips={{ increase: increaseSpeed, decrease: decreaseSpeed }}
                stepTooltipPlacement="top"
                prepend={compact ? undefined : renderSpeedIcon}
                unit={speed.unit}
                color="tertiary"
                variant="ghost"
                textAlign="right"
                autoSelect
                commitOnBlur
                fitContent
            />
            <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, styles.border, { borderColor: border.color, borderWidth: border.width }]}
            />
        </View>
    ) : (
        <>
            {!compact && renderSpeedIcon("tertiary")}
            <Text usage="label" color="tertiary">—</Text>
        </>
    );
};
