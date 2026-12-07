import { FC } from "react";
import { RouteStoryLineStyle, RouteStoryTranslationKey } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Checkbox, ColorSelectField, Dropdown, Label, NumberInput } from "@mobile-ui";
import { View, StyleSheet } from "react-native";
import { useMultipleTranslations } from "@apparatus";

const styles = StyleSheet.create({
    controls: {
        gap: 15,
    },
    'control-group': {
        gap: 4,
    },
    grid: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    'line-grid': {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 4,
    },
    'line-control': {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 100,
        gap: 4,
    },
    'points-control': {
        width: '33.333%',
    },
    'grid-fill': {
        flex: 1,
    },
});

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

    const variantOptions = [
        { label: solidLabel, value: 'solid' as const },
        { label: dashedLabel, value: 'dashed' as const },
    ];

    const colorTransitionDisabled = showColorTransition && (!style.showRouteLine || style.lineStyle === 'dashed');

    return (
        <View style={styles.controls}>
            <View style={styles['control-group']}>
                <Checkbox size="xs" checked={style.showRouteLine} onChange={(checked) => onChange({ showRouteLine: checked })}>
                    {linesLabel}
                </Checkbox>
                <View style={styles['line-grid']}>
                    <View style={styles['line-control']}>
                        <Label disabled={!style.showRouteLine}>{lineStyleLabel}</Label>
                        <Dropdown
                            disabled={!style.showRouteLine}
                            size="xs"
                            value={style.lineStyle}
                            options={variantOptions}
                            onChange={(lineStyle) => onChange({ lineStyle })}
                        />
                    </View>
                    <View style={styles['line-control']}>
                        <Label disabled={!style.showRouteLine}>{lineLabel}</Label>
                        <View style={styles['grid']}>
                            <ColorSelectField label={colorLabel} opacityLabel={opacityLabel} disabled={!style.showRouteLine} value={style.color} size="xs" onChange={(color) => onChange({ color })} />
                            <View style={styles['grid-fill']}>
                                <NumberInput ariaLabel={sizeLabel} disabled={!style.showRouteLine} size="xs" min={1} max={8} step={1} value={style.width} onChange={(width) => onChange({ width })} unit="px" />
                            </View>
                        </View>
                    </View>
                    <View style={styles['line-control']}>
                        <Label disabled={!style.showRouteLine}>{outlineLabel}</Label>
                        <View style={styles['grid']}>
                            <ColorSelectField label={colorLabel} opacityLabel={opacityLabel} disabled={!style.showRouteLine} value={style.outlineColor} size="xs" onChange={(outlineColor) => onChange({ outlineColor })} />
                            <View style={styles['grid-fill']}>
                                <NumberInput ariaLabel={sizeLabel} disabled={!style.showRouteLine} size="xs" min={0} max={4} step={1} value={style.outlineWidth} onChange={(outlineWidth) => onChange({ outlineWidth })} unit="px" />
                            </View>
                        </View>
                    </View>
                    {showColorTransition ? (
                        <View style={styles['line-control']}>
                            <Label disabled={colorTransitionDisabled}>{colorTransitionLengthLabel}</Label>
                            <NumberInput ariaLabel={colorTransitionLengthLabel} disabled={colorTransitionDisabled} size="xs" min={0} max={100} step={1} value={style.colorTransitionLengthPixels} onChange={(colorTransitionLengthPixels) => onChange({ colorTransitionLengthPixels })} unit="px" />
                        </View>
                    ) : null}
                </View>
            </View>
            <View style={styles['control-group']}>
                <Checkbox size="xs" checked={style.showRoutePoints} onChange={(checked) => onChange({ showRoutePoints: checked })}>
                    {pointsLabel}
                </Checkbox>
                <View style={styles['points-control']}>
                    <View style={styles['grid']}>
                        <ColorSelectField label={colorLabel} opacityLabel={opacityLabel} disabled={!style.showRoutePoints} value={style.pointColor} size="xs" onChange={(pointColor) => onChange({ pointColor })} />
                        <View style={styles['grid-fill']}>
                            <NumberInput ariaLabel={sizeLabel} disabled={!style.showRoutePoints} size="xs" min={1} max={8} step={1} value={style.pointRadius} onChange={(pointRadius) => onChange({ pointRadius })} unit="px" />
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
};
