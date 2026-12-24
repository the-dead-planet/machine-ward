import { FC } from "react";
import classNames from "classnames";
import { Icon, NumberInput, Text, Tooltip } from "@web-ui";
import { Icons } from "@ui";
import { PLAYBACK_CONTROL_SIZE, playbackStepControlLayout, type PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import styles from './speed-control.module.css';

export const SpeedControl: FC<{ speed: PlaybackSpeed; compact: boolean }> = ({
    speed,
    compact,
}) => {
    const speedIcon = !compact && (
        <Tooltip color="tertiary" content={speed?.tooltip} placement="top">
            <span className={styles['speed-icon']} tabIndex={speed ? 0 : undefined}>
                <Icon src={Icons.NounProject.Speed} size="sm" color={speed ? undefined : "tertiary"} />
            </span>
        </Tooltip>
    );

    return speed ? (
        <div
            className={classNames(styles['speed-field'], compact && styles['speed-field-compact'])}
            data-appearance-variant="outline"
            data-appearance-color="tertiary"
        >
            <NumberInput
                value={speed.value}
                displayValue={speed.displayValue}
                min={speed.min}
                max={speed.max}
                onChange={speed.onChange}
                ariaLabel={speed.hint}
                {...playbackStepControlLayout}
                prepend={speedIcon}
                unit={speed.unit}
                color="tertiary"
                variant="ghost"
                size={PLAYBACK_CONTROL_SIZE}
                textAlign="right"
                autoSelect
                commitOnBlur
                fitContent
            />
        </div>
    ) : (
        <>
            {speedIcon}
            <Text usage="label" color="tertiary">—</Text>
        </>
    );
};
