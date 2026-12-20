import { FC } from "react";
import { DropdownOption } from "@ui";
import { RouteStoryLineStyle, RouteStoryTranslationKey } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Checkbox, ColorSelectField, Dropdown, NumberInput, Text } from "@web-ui";
import { useMultipleTranslations } from "@apparatus";
import styles from './line-style-group.module.css';

interface Props {
    style: RouteStoryLineStyle;
    gearId: string;
    translationKey: typeof RouteStoryTranslationKey;
    onChange: (patch: Partial<RouteStoryLineStyle>) => void;
    showColorTransition?: boolean;
}

export const LineStyleGroup: FC<Props> = ({
    style,
    gearId,
    translationKey,
    onChange,
    showColorTransition = false,
}) => {
    const [
        linesLabel,
        pointsLabel,
        lineStyleLabel,
        solidLabel,
        dashedLabel,
        lineLabel,
        outlineLabel,
        colorLabel,
        sizeLabel,
        colorTransitionLengthLabel,
        opacityLabel,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.Lines },
        { n: gearId, t: translationKey.Points },
        { n: gearId, t: translationKey.LineStyle },
        { n: gearId, t: translationKey.Solid },
        { n: gearId, t: translationKey.Dashed },
        { n: gearId, t: translationKey.Line },
        { n: gearId, t: translationKey.Outline },
        { n: gearId, t: translationKey.Color },
        { n: gearId, t: translationKey.Size },
        { n: gearId, t: translationKey.ColorTransitionLength },
        { n: gearId, t: translationKey.Opacity },
    ]);

    const variantOptions: DropdownOption<'solid' | 'dashed'>[] = [
        { label: solidLabel, value: 'solid' as const },
        { label: dashedLabel, value: 'dashed' as const },
    ].filter((option) => option.label !== null && option.label !== undefined);

    const colorTransitionDisabled = showColorTransition && (!style.showRouteLine || style.lineStyle === 'dashed');

    return (
        <div className={styles['controls']}>
            <div className={styles['control-group']}>
                <div>
                    <Checkbox size="xs" checked={style.showRouteLine} onChange={(checked) => onChange({ showRouteLine: checked })}>
                        {linesLabel}
                    </Checkbox>
                </div>
                <div className={styles['line-grid']}>
                    <div className={styles['control-group']}>
                        <Text as="span" usage="caption" disabled={!style.showRouteLine} className={styles['variant-label']}>{lineStyleLabel}</Text>
                        <Dropdown className={styles['variant-dropdown']} ariaLabel={lineStyleLabel} disabled={!style.showRouteLine} size="xs" value={style.lineStyle} options={variantOptions} onChange={(lineStyle) => onChange({ lineStyle })} />
                    </div>
                    <div className={styles['control-group']}>
                        <Text as="span" usage="caption" disabled={!style.showRouteLine}>{lineLabel}</Text>
                        <div className={styles['grid']}>
                            <ColorSelectField label={colorLabel} opacityLabel={opacityLabel} disabled={!style.showRouteLine} value={style.color} size="xs" onChange={(color) => onChange({ color })} />
                            <NumberInput ariaLabel={sizeLabel} disabled={!style.showRouteLine} size="xs" min={1} max={8} step={1} value={style.width} onChange={(width) => onChange({ width })} unit="px" />
                        </div>
                    </div>
                    <div className={styles['control-group']}>
                        <Text as="span" usage="caption" disabled={!style.showRouteLine}>{outlineLabel}</Text>
                        <div className={styles['grid']}>
                            <ColorSelectField label={colorLabel} opacityLabel={opacityLabel} disabled={!style.showRouteLine} value={style.outlineColor} size="xs" onChange={(outlineColor) => onChange({ outlineColor })} />
                            <NumberInput ariaLabel={sizeLabel} disabled={!style.showRouteLine} size="xs" min={0} max={4} step={1} value={style.outlineWidth} onChange={(outlineWidth) => onChange({ outlineWidth })} unit="px" />
                        </div>
                    </div>
                    {showColorTransition ? (
                        <div className={styles['control-group']}>
                            <Text as="span" usage="caption" disabled={colorTransitionDisabled}>{colorTransitionLengthLabel}</Text>
                            <NumberInput ariaLabel={colorTransitionLengthLabel} disabled={colorTransitionDisabled} size="xs" min={0} max={100} step={1} value={style.colorTransitionLengthPixels} onChange={(colorTransitionLengthPixels) => onChange({ colorTransitionLengthPixels })} unit="px" />
                        </div>
                    ) : null}
                </div>
            </div>
            <div className={styles['control-group']}>
                <div>
                    <Checkbox size="xs" checked={style.showRoutePoints} onChange={(checked) => onChange({ showRoutePoints: checked })}>
                        {pointsLabel}
                    </Checkbox>
                </div>
                <div className={styles['points-grid']}>
                    <div className={styles['grid']}>
                        <ColorSelectField label={colorLabel} opacityLabel={opacityLabel} disabled={!style.showRoutePoints} value={style.pointColor} size="xs" onChange={(pointColor) => onChange({ pointColor })} />
                        <NumberInput ariaLabel={sizeLabel} disabled={!style.showRoutePoints} size="xs" min={1} max={8} step={1} value={style.pointRadius} onChange={(pointRadius) => onChange({ pointRadius })} unit="px" />
                    </div>
                </div>
            </div>
        </div>
    );
};
