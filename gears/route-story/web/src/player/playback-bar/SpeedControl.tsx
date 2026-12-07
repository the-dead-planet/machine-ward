import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, NumberInput, Text, Tooltip } from "@web-ui";
import { Icons } from "@ui";
import { usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useWebMachineWard } from "@web-apparatus";
import { WebRouteStoryProps } from "../../model";
import styles from './speed-control.module.css';

export const SpeedControl: FC<Pick<WebRouteStoryProps, "data$" | "routeTimes$" | "animatrix">> = ({
    data$,
    routeTimes$,
    animatrix,
}) => {
    const { cartomancer } = useWebMachineWard();
    const [increaseSpeed, decreaseSpeed] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.IncreasePlaybackSpeed },
        { n: animatrix.namespace, t: animatrix.translationKey.DecreasePlaybackSpeed },
    ]);
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);

    return (
        <>
            <Divider color="tertiary" orientation="vertical" mr="xs" aria-hidden="true" />
            <Tooltip color="tertiary" content={speed?.hint} placement="top">
                <span className={styles['speed-icon']} tabIndex={speed ? 0 : undefined}>
                    <Icon src={Icons.NounProject.Speed} size="sm" color="tertiary" />
                </span>
            </Tooltip>
            {speed ? (
                <NumberInput
                    value={speed.value}
                    displayValue={speed.displayValue}
                    min={speed.min}
                    max={speed.max}
                    onChange={speed.onChange}
                    ariaLabel={speed.hint}
                    stepTooltips={{ increase: increaseSpeed, decrease: decreaseSpeed }}
                    stepTooltipPlacement="right"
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
