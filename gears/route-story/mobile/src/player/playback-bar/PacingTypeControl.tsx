import { FC } from "react";
import { View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Icons } from "@ui";
import { RadioButtonGroup, Tooltip } from "@mobile-ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { usePlaybackPacing, usePlaybackPacingOptions } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

export const PacingTypeControl: FC<Pick<MobileRouteStoryProps, "animatrix"> & { compact: boolean }> = ({
    animatrix,
    compact,
}) => {
    const { chronoLens } = useMobileMachineWard();
    const { playbackPacing, disabled: pacingDisabled, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const [pacingLabel, pacingTooltip, pacingLockedTooltip] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacingLocked },
    ]);
    const pacingOptions = usePlaybackPacingOptions(animatrix);

    const pacingGroup = (
        <View
            pointerEvents={pacingDisabled ? "box-only" : undefined}
            accessible={pacingDisabled}
            accessibilityLabel={pacingDisabled ? `${pacingLabel}. ${pacingLockedTooltip}` : undefined}
            accessibilityState={pacingDisabled ? { disabled: true } : undefined}
        >
            <RadioButtonGroup
                ariaLabel={pacingLabel}
                color="tertiary"
                size="xs"
                variant="outline"
                iconOnly={compact}
                disabled={pacingDisabled}
                value={playbackPacing}
                options={pacingOptions.map((option) => ({
                    ...option,
                    icon: option.value === 'distance' ? Icons.NounProject.ChartLineConstant : Icons.NounProject.ChartLineVariable,
                    tooltip: pacingDisabled ? undefined : `${pacingTooltip}: ${option.label}`,
                }))}
                tooltipPlacement="top"
                onChange={setPlaybackPacing}
            />
        </View>
    );

    return (
        <>
            {pacingDisabled ? (
                <Tooltip color="tertiary" content={pacingLockedTooltip} placement="top">
                    {pacingGroup}
                </Tooltip>
            ) : pacingGroup}
        </>
    );
};
