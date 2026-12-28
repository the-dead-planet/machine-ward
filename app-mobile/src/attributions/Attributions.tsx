import { FC } from "react";
import { Cartomancer, useEffectiveLeftPanelWidth, useTranslation } from "@apparatus";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { HexagonalPanel, Icon, LinkText, Tooltip } from "@mobile-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons, translucentSurfaceOpacity, useTheme } from "@ui";
import { useMobileMachineWard } from "@mobile-apparatus";

const styles = StyleSheet.create({
    anchor: {
        position: 'absolute',
        bottom: 24,
        marginLeft: 4,
        zIndex: 3,
        transform: [{ rotate: '-90deg' }],
        transformOrigin: [0, 0, 0],
    },
    short: {
        bottom: 8,
    },
    container: {
        height: 16,
        justifyContent: 'center',
    },
    content: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 6,
    },
    link: {
        fontSize: 8,
        lineHeight: 10,
    },
});

export const Attributions: FC = () => {
    const theme = useTheme();
    const { height } = useWindowDimensions();
    const [media] = useSubjectState(theme.media$);
    const leftPanelWidth = useEffectiveLeftPanelWidth();
    const { attributionVault, cartomancer, namespace, translationKey } = useMobileMachineWard();
    const tooltip = useTranslation({ n: namespace, t: translationKey.Attributions });
    const [selectedStyle] = useSubjectState(cartomancer.selectedStyle$);
    const [attributions] = useSubjectState(attributionVault.attributions$);
    const entries = attributions.get(selectedStyle.id);
    const textShade = Cartomancer.styles[selectedStyle.id].mode === 'dark' ? 300 : 700;
    const textHighlightShade = Cartomancer.styles[selectedStyle.id].mode === 'dark' ? 400 : 600;

    if (!entries || entries.length === 0) {
        return null;
    }

    return (
        <View pointerEvents="box-none" style={[styles.anchor, { left: leftPanelWidth }, height < 600 && styles.short]}>
            <HexagonalPanel
                size="xs"
                color="neutral"
                variant="fill-translucent"
                surfaceColor={theme.color('neutral', 500, translucentSurfaceOpacity.blurred)}
                style={styles.container}
            >
                <View style={styles.content}>
                    <Tooltip content={tooltip} placement="right">
                        <View>
                            <Icon
                                icon={Icons.NounProject.Attribution}
                                color={theme.color('neutral', textShade)}
                                width={10}
                                height={10}
                            />
                        </View>
                    </Tooltip>
                    {entries.map(({ text, shortText, href }) => (
                        <LinkText key={text} href={href} color="neutral" shade={textShade} highlightShade={textHighlightShade} style={styles.link} accessibilityLabel={text}>
                            {height < 600 || media.isLessThanMd ? shortText ?? text : text}
                        </LinkText>
                    ))}
                </View>
            </HexagonalPanel>
        </View>
    );
};
