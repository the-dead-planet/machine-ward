import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, Text } from "@web-ui";
import { Icons } from "@ui";
import { WebRouteStoryProps } from "../../model";
import styles from './playback-label.module.css';

export const PlaybackLabel: FC<Pick<WebRouteStoryProps, "animatrix">> = ({
    animatrix,
}) => {
    const [playbackLabel] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.Playback },
    ]);

    return (
        <div className={styles['footer-label']}>
            <Icon src={Icons.NounProject.PlaybackVideo} size="sm" color="tertiary" />
            <Text as="span" usage="label" color="tertiary">{playbackLabel.toLocaleUpperCase()}</Text>
            <Divider color="tertiary" orientation="vertical" aria-hidden="true" />
        </div>
    );
};
