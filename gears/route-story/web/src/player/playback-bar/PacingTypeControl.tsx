import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { RadioButtonGroup, Tooltip } from "@web-ui";
import { Icons } from "@ui";
import { usePlaybackPacing, usePlaybackPacingOptions } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useWebMachineWard } from "@web-apparatus";
import { WebRouteStoryProps } from "../../model";
import styles from './pacing-type-control.module.css';

export const PacingTypeControl: FC<Pick<WebRouteStoryProps, "animatrix"> & { compact: boolean }> = ({
    animatrix,
    compact,
}) => {
    const { chronoLens } = useWebMachineWard();
    const { playbackPacing, disabled: pacingDisabled, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const [pacingLabel, pacingTooltip, pacingLockedTooltip] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.ChangePlaybackPacing },
        { n: animatrix.namespace, t: animatrix.translationKey.PlaybackPacingLocked },
    ]);
    const pacingOptions = usePlaybackPacingOptions(animatrix);
    const pacingGroup = (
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
    );

    return (
        <>
            {pacingDisabled ? (
                <Tooltip color="tertiary" content={pacingLockedTooltip} placement="top">
                    <div
                        className={styles['locked-pacing']}
                        tabIndex={0}
                        role="group"
                        aria-label={`${pacingLabel}. ${pacingLockedTooltip}`}
                    >
                        {pacingGroup}
                    </div>
                </Tooltip>
            ) : pacingGroup}
        </>
    );
};
