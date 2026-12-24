import { FC } from "react";
import { View } from "react-native";
import { Icons } from "@ui";
import { RadioButtonGroup, Tooltip } from "@mobile-ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { PLAYBACK_CONTROL_SIZE, usePlaybackPacing } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

export const PacingTypeControl: FC<Pick<MobileRouteStoryProps, "animatrix"> & { compact: boolean }> = ({
    animatrix,
    compact,
}) => {
    const { chronoLens } = useMobileMachineWard();
    const { playbackPacing, disabled, label, lockedHint, options, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);

    const pacingGroup = (
        <View
            pointerEvents={disabled ? "box-only" : undefined}
            accessible={disabled}
            accessibilityLabel={disabled ? `${label}. ${lockedHint}` : undefined}
            accessibilityState={disabled ? { disabled: true } : undefined}
        >
            <RadioButtonGroup
                ariaLabel={label}
                color="tertiary"
                variant="outline"
                size={PLAYBACK_CONTROL_SIZE}
                iconOnly={compact}
                disabled={disabled}
                value={playbackPacing}
                options={options.map(({ iconName, ...option }) => ({
                    ...option,
                    icon: Icons.NounProject[iconName],
                }))}
                tooltipPlacement="top"
                onChange={setPlaybackPacing}
            />
        </View>
    );

    return (
        <>
            {disabled ? (
                <Tooltip color="tertiary" content={lockedHint} placement="top">
                    {pacingGroup}
                </Tooltip>
            ) : pacingGroup}
        </>
    );
};
