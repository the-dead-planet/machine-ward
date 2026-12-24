import { FC } from "react";
import { RadioButtonGroup, Tooltip } from "@web-ui";
import { Icons } from "@ui";
import { PLAYBACK_CONTROL_SIZE, usePlaybackPacing } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useWebMachineWard } from "@web-apparatus";
import { WebRouteStoryProps } from "../../model";
import styles from './pacing-type-control.module.css';

export const PacingTypeControl: FC<Pick<WebRouteStoryProps, "animatrix"> & { compact: boolean }> = ({
    animatrix,
    compact,
}) => {
    const { chronoLens } = useWebMachineWard();
    const { playbackPacing, disabled, label, lockedHint, options, setPlaybackPacing } = usePlaybackPacing(animatrix, chronoLens);
    const pacingGroup = (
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
    );

    return (
        <>
            {disabled ? (
                <Tooltip color="tertiary" content={lockedHint} placement="top">
                    <div
                        className={styles['locked-pacing']}
                        tabIndex={0}
                        role="group"
                        aria-label={`${label}. ${lockedHint}`}
                    >
                        {pacingGroup}
                    </div>
                </Tooltip>
            ) : pacingGroup}
        </>
    );
};
