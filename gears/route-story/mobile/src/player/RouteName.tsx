import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Rename } from "@mobile-ui";
import { PLAYBACK_CONTROL_SIZE } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";

type RouteNameProps = Pick<MobileRouteStoryProps, 'gearId' | 'translationKey' | 'data$' | 'fileOperator' | 'renameRoute'>;

export const RouteName: FC<RouteNameProps> = ({
    gearId, translationKey, data$, fileOperator, renameRoute,
}) => {
    const [{ routeName, geojson }] = useSubjectState(data$);
    const [pending] = useSubjectState(fileOperator.pendingTrack$);
    const [busy] = useSubjectState(fileOperator.isLoading$);
    const [noNameLabel, renameLabel] = useMultipleTranslations([
        { n: gearId, t: translationKey.NoName },
        { n: gearId, t: translationKey.Rename },
    ]);

    return (
        <Rename
            size={PLAYBACK_CONTROL_SIZE}
            disabled={busy || !!pending}
            name={routeName}
            nameProps={{ variant: 'ghost' }}
            renameLabel={renameLabel}
            onRename={geojson ? renameRoute : undefined}
            tooltipPlacement="top"
            noNameLabel={noNameLabel}
            color="tertiary"
            variant="ghost"
        />
    );
};
