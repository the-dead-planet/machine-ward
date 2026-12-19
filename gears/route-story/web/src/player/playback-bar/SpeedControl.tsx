import { FC } from "react";
import classNames from "classnames";
import { useMultipleTranslations } from "@apparatus";
import { Icon, NumberInput, Text, Tooltip } from "@web-ui";
import { Icons } from "@ui";
import { playbackStepControlLayout, type PlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";
import styles from './speed-control.module.css';

export const SpeedControl: FC<Pick<WebRouteStoryProps, "animatrix"> & { speed: PlaybackSpeed; compact: boolean }> = ({
    speed,
    animatrix,
    compact,
}) => {
    const [increaseSpeed, decreaseSpeed] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.IncreasePlaybackSpeed },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreasePlaybackSpeed },
    ]);

    const speedIcon = !compact && (
        <Tooltip color="tertiary" content={speed?.hint} placement="top">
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
                stepTooltips={{ increase: increaseSpeed, decrease: decreaseSpeed }}
                stepTooltipPlacement="top"
                prepend={speedIcon}
                unit={speed.unit}
                color="tertiary"
                variant="ghost"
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
