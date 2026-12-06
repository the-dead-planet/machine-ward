import { FC } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { getSideToolIconLayout, LAYOUT_DEFAULTS, useToolIcons } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { ToolIconRight } from "./tool-icons/ToolIconRight";
import { ToolIconLeft } from "./tool-icons/ToolIconLeft";
import { MobileMap } from "@mobile-apparatus";
import { hexagonGeometry, useTheme } from "@ui";
import { resolveElevationStyle } from "@mobile-ui";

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
        rowGap: 4,
        alignContent: 'flex-start',
    },
    right: {
        rowGap: 4,
        alignContent: 'flex-end',
        alignItems: 'flex-end',
        paddingBottom: 4,
        paddingRight: 4,
    },
    cell: {
        width: '50%',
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

    if (len === 0) {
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
        </View>
    );
};
