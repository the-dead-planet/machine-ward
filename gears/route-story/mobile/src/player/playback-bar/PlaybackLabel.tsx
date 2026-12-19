import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Icons } from "@ui";
import { Divider, Icon, Tooltip } from "@mobile-ui";
import { PLAYBACK_CONTROL_ROW_HEIGHT } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

const styles = StyleSheet.create({
    footerLabel: {
        height: PLAYBACK_CONTROL_ROW_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 8,
        marginRight: 'auto',
    },
});

export const PlaybackLabel: FC<Pick<MobileRouteStoryProps, "animatrix">> = ({
    animatrix,
}) => {
    const [playbackLabel] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.Playback },
    ]);

    return (
        <View style={styles.footerLabel}>
            <Tooltip color="tertiary" content={playbackLabel} placement="top">
                <View accessible accessibilityRole="image" accessibilityLabel={playbackLabel}>
                    <Icon icon={Icons.NounProject.PlaybackVideo} size="sm" color="tertiary" />
                </View>
            </Tooltip>
            <Divider color="tertiary" orientation="vertical" />
        </View>
    );
};
