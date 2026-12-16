import { FC } from "react";
import { View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Icons } from "@ui";
import { Divider, Icon, NumberInput, Text, Tooltip } from "@mobile-ui";
import { playbackStepControlLayout, type PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

export const SpeedControl: FC<Pick<MobileRouteStoryProps, "animatrix"> & { speed: PlaybackSpeed }> = ({
    speed,
    animatrix,
}) => {
    const [increaseSpeed, decreaseSpeed] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.IncreasePlaybackSpeed },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreasePlaybackSpeed },
    ]);

    return (
        <>
            <Divider color="tertiary" orientation="vertical" mr="xs" />
            <Tooltip color="tertiary" content={speed?.hint} placement="top">
                <View accessible={!!speed} accessibilityRole="image" accessibilityLabel={speed?.hint}>
                    <Icon icon={Icons.NounProject.Speed} size="sm" color="tertiary" />
                </View>
            </Tooltip>
            {speed ? (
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
                    unit={speed.unit}
                    size="xs"
                    color="tertiary"
                    variant="ghost"
                    textAlign="right"
                    autoSelect
                    commitOnBlur
                    fitContent
                />
            ) : <Text usage="label" color="tertiary">–</Text>}
        </>
    );
};
