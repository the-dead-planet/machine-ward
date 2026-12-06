import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import { parsers, ToolPanelProps, useMultipleTranslations } from "@apparatus";
import { Button, FileInput } from "@web-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons } from "@ui";
import { WebRouteStoryProps } from "../model";
import styles from "./file-input.module.css";

export const RouteName: FC<ToolPanelProps<maplibregl.Map> & WebRouteStoryProps> = ({
    gearId, translationKey, map, data$, fileOperator, renameRoute, resetStory, fitBoundsHandler, animatrix,
}) => {
    const [{ routeName, geojson, boundingBox }] = useSubjectState(data$);
    const [fileLabel, noNameLabel, renameLabel, purgeLabel, cancelLabel, purgeStoryText, fitRouteLabel] = useMultipleTranslations([
        { n: gearId, t: geojson ? translationKey.ReplaceFile : translationKey.UploadFile },
        { n: gearId, t: translationKey.NoName },
        { n: gearId, t: translationKey.RenameRoute },
        { n: gearId, t: translationKey.PurgeStory },
        { n: gearId, t: translationKey.Cancel },
        { n: gearId, t: translationKey.PurgeStoryText },
        { n: animatrix.namespace, t: animatrix.translationKey.FitWholeRoute },
    ]);

    return (
        <div className={styles["route-header"]}>
            <FileInput
                className={styles["route-file"]}
                mutiple
                size="xs"
                uploadPlacement="end"
                alignActionsEnd
                actionButtons={[{
                    id: 'fit-route',
                    element: (
                        <Button
                            icon={Icons.NounProject.Target}
                            size="xs"
                            color="neutral"
                            variant="ghost"
                            corners="circle"
                            aria-label={fitRouteLabel}
                            tooltip={fitRouteLabel}
                            tooltipPlacement="top"
                            disabled={!boundingBox}
                            onClick={() => fitBoundsHandler(map, boundingBox)}
                        />
                    ),
                }]}
                fileIcon={geojson ? Icons.NounProject.ReplaceFile : Icons.NounProject.Upload}
                fileName={routeName}
                fileNameProps={{ variant: 'ghost' }}
                renameLabel={renameLabel}
                onRename={geojson ? renameRoute : undefined}
                fileUploadButtonProps={{ corners: 'circle' }}
                fileLabel={fileLabel}
                fileTooltipPlacement="top"
                noNameLabel={noNameLabel}
                purgeButtonProps={{ corners: 'circle' }}
                purgeConfirmationDialogProps={{ variant: 'fill-translucent' }}
                purgeLabel={purgeLabel}
                purgeTooltipPlacement="top"
                cancelLabel={cancelLabel}
                purgeText={purgeStoryText}
                onPurge={resetStory}
                color="neutral"
                variant="ghost"
                accept={[...parsers.keys(), "image/png", "image/jpeg", "image/jpg"].join(', ')}
                onUpload={(files) => fileOperator.uploadFile(files, map)}
            />
        </div>
    );
};
