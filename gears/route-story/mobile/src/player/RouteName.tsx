import { FC } from "react";
import { StyleProp, ViewStyle } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Rename } from "@mobile-ui";
import { MobileRouteStoryProps } from "../model";

export type RouteNameProps = Pick<MobileRouteStoryProps, 'gearId' | 'translationKey' | 'data$' | 'fileOperator' | 'renameRoute'>;

export const RouteName: FC<RouteNameProps & { style?: StyleProp<ViewStyle> }> = ({
    gearId, translationKey, data$, fileOperator, renameRoute, style,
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
            style={style}
            size="xs"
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
