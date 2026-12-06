import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Icons } from "@ui";
import { Divider, Icon, Text } from "@mobile-ui";
import { MobileRouteStoryProps } from "../../model";

const styles = StyleSheet.create({
    footerLabel: {
        height: 31,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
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
            <Icon icon={Icons.NounProject.PlaybackVideo} size="sm" color="tertiary" />
            <Text usage="label" color="tertiary">{playbackLabel.toLocaleUpperCase()}</Text>
            <Divider color="tertiary" orientation="vertical" />
        </View>
    );
};
