import { FC } from "react";
import { View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Icons } from "@ui";
import { Dropdown, Icon, Tooltip } from "@mobile-ui";
import { useMobileMachineWard } from "@mobile-apparatus";
import { usePlaybackPacing, usePlaybackPacingOptions } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

export const PacingTypeControl: FC<Pick<MobileRouteStoryProps, "animatrix">> = ({
    animatrix,
}) => {
    const { chronoLens } = useMobileMachineWard();
    const { playbackPacing, disabled: pacingDisabled, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const [pacingLabel, pacingTooltip, pacingLockedTooltip] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacingLocked },
    ]);
    const pacingOptions = usePlaybackPacingOptions(animatrix);

    const pacingDropdown = (
        <View
            pointerEvents={pacingDisabled ? "box-only" : undefined}
            accessible={pacingDisabled}
            accessibilityLabel={pacingDisabled ? `${pacingLabel}. ${pacingLockedTooltip}` : undefined}
            accessibilityState={pacingDisabled ? { disabled: true } : undefined}
        >
            <Dropdown
                accessibilityLabel={pacingLabel}
                tooltip={pacingDisabled ? undefined : pacingTooltip}
                color="tertiary"
                size="xs"
                disabled={pacingDisabled}
                fitOptions
                fitTriggerToOptions
                value={playbackPacing}
                options={pacingOptions.map((option) => ({
                    ...option,
                    prepend: <Icon icon={option.value === 'distance' ? Icons.NounProject.ChartLineConstant : Icons.NounProject.ChartLineVariable} size="xs" color="tertiary" />,
                }))}
                onChange={setPlaybackPacing}
            />
        </View>
    );

    return (
        <>
            {pacingDisabled ? (
                <Tooltip color="tertiary" content={pacingLockedTooltip} placement="top">
                    {pacingDropdown}
                </Tooltip>
            ) : pacingDropdown}
        </>
    );
};
