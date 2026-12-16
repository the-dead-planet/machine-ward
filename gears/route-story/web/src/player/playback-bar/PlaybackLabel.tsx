import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { Divider, Icon, Tooltip } from "@web-ui";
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
            <Tooltip color="tertiary" content={playbackLabel} placement="top">
                <span tabIndex={0} role="img" aria-label={playbackLabel}>
                    <Icon src={Icons.NounProject.PlaybackVideo} size="sm" color="tertiary" />
                </span>
            </Tooltip>
            <Divider color="tertiary" orientation="vertical" aria-hidden="true" />
        </div>
    );
};
