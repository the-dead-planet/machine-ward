import { FC } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { getSideToolIconLayout, getToolbarTuningGeometry, LAYOUT_DEFAULTS, useToolbarTuning, useToolIcons, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { ToolIconRight } from "./tool-icons/ToolIconRight";
import { ToolIconLeft } from "./tool-icons/ToolIconLeft";
import { ToolbarTuningPopup } from "./tool-icons/ToolbarTuningPopup";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { hexagonGeometry, useTheme } from "@ui";
import { Button, resolveElevationStyle } from "@mobile-ui";

const toolIconGap = 4;

const styles = StyleSheet.create({
    icons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        zIndex: 4,
        overflow: 'hidden',
        width: '100%',
        height: '100%',
    },
    left: {
        paddingTop: 4,
        paddingLeft: 4,
        rowGap: toolIconGap,
        alignContent: 'flex-start',
    },
    right: {
        rowGap: toolIconGap,
        alignContent: 'flex-end',
        alignItems: 'flex-end',
        paddingBottom: 4,
        paddingRight: 4,
    },
    cell: {
        width: '50%',
    },
    tuning: {
        position: 'absolute',
        zIndex: 1,
    },
});

interface Props {
    map?: MobileMap;
    placement: 'right' | 'left';
}

export const ToolIcons: FC<Props> = ({
    map,
    placement,
}) => {
    const theme = useTheme();
    const { toolsStation, cartomancer } = useMobileMachineWard();
    const translate = useTranslate();
    const tuningTitle = {
        n: cartomancer.namespace,
        t: placement === 'left' ? cartomancer.translationKey.LeftTuning : cartomancer.translationKey.RightTuning,
    };
    const tuning = useToolbarTuning(toolsStation, placement, tuningTitle, ToolbarTuningPopup);
    const [{ windowWidth }] = useSubjectState(theme.media$);
    const { len, hasSpacer, toolIconsByPlacement } = useToolIcons(placement);
    const Component = placement === 'left' ? ToolIconLeft : ToolIconRight;
    const { size, height, regularHeight, scale } = getSideToolIconLayout(placement, windowWidth);
    const width = LAYOUT_DEFAULTS.icons[placement] - 2 * (regularHeight - height) * hexagonGeometry['flat-top'].aspectRatio;
    const staggeredCell: ViewStyle = placement === 'right'
        ? { transform: [{ translateX: 5 * scale }, { translateY: -height / 2 - 2 }] }
        : hasSpacer
            ? { transform: [{ translateX: -10 * scale }] }
            : { transform: [{ translateX: -11 * scale }, { translateY: height / 2 - 2 }] };
    const leftCellWithSpacer: ViewStyle | undefined = placement === 'left' && hasSpacer
        ? { transform: [{ translateY: -height / 2 - 3 }] }
        : undefined;
    const iconShadow: ViewStyle = resolveElevationStyle(theme, 'floating');
    const icons = placement === 'right'
        ? [...toolIconsByPlacement[placement]].reverse()
        : toolIconsByPlacement[placement];
    const color = placement === 'right' ? 'primary' : 'neutral';
    const geometry = getToolbarTuningGeometry(
        height,
        toolIconGap,
        height / 2 + toolIconGap - (placement === 'left' ? 3 : 2),
        (width - 4) / 2 - (placement === 'left' ? 10 : 5) * scale,
        theme.resolveAppearance('fill-inverse', color).border.width,
    );
    const tuningCenter = len === 0 ? width / 2
        : placement === 'right' ? (width - 4) / 2 + geometry.offset
        : hasSpacer ? 4 + (width - 4) / 2 - 10 * scale + geometry.offset
        : width * 0.75;

    if (len === 0 && !tuning.available) {
        return null;
    }

    return (
        <View
            pointerEvents="box-none"
            style={[
                styles.icons,
                styles[placement],
                { width },
            ]}
        >
            {hasSpacer ? (
                <View
                    pointerEvents="none"
                    style={{
                        width: "50%",
                        height,
                    }}
                />
            ) : null}
            {!map
                ? null
                : icons.map((toolIcon, index) => {
                    const i = index + 1 + (hasSpacer ? 1 : 0);
                    const isStaggered = placement === 'left'
                        ? i % 2 === 0
                        : i % 2 === 1;

                    return (
                        <View
                            key={toolIcon.id}
                            style={[
                                styles.cell,
                                isStaggered ? staggeredCell : leftCellWithSpacer,
                            ]}
                        >
                            <Component map={map} size={size} style={iconShadow} {...toolIcon} />
                        </View>
                    );
                })}
            {map && tuning.available && (
                <Button
                    forwardRef={(element) => { tuning.anchor.current = element; }}
                    fitContent
                    color={color}
                    highlightColor={placement === 'right' ? 'primary' : 'secondary'}
                    variant="fill-inverse"
                    highlighted={tuning.active}
                    accessibilityLabel={translate(tuningTitle)}
                    accessibilityState={{ expanded: tuning.active }}
                    tooltip={translate({ n: cartomancer.namespace, t: cartomancer.translationKey.Tuning })}
                    tooltipPlacement={placement === 'left' ? 'right' : 'left'}
                    onPress={tuning.toggle}
                    hitSlop={8}
                    style={[styles.tuning, {
                        width: geometry.width,
                        height: geometry.height,
                        left: tuningCenter - geometry.width / 2,
                        ...(placement === 'left'
                            ? { top: 4 + geometry.inset - geometry.height / 2 }
                            : { bottom: 4 + geometry.inset - geometry.height / 2 }),
                        transform: [{ skewX: placement === 'left' ? '-30deg' : '30deg' }],
                    }]}
                />
            )}
        </View>
    );
};
