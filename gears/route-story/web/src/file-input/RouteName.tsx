import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import { parsers, ToolPanelProps, useMultipleTranslations } from "@apparatus";
import { FileInput } from "@web-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import { WebRouteStoryProps } from "../model";
import { RecordingTiming } from "./RecordingTiming";
import styles from "./file-input.module.css";

export const RouteName: FC<ToolPanelProps<maplibregl.Map> & WebRouteStoryProps> = ({
    gearId, translationKey, map, data$, fileOperator, renameRoute, resetStory, animatrix, displayedImageCount$,
}) => {
    const [{ routeName, geojson }] = useSubjectState(data$);
    const theme = useTheme();
    const { control } = theme.sizes;
    const [{ isLessThanMd }] = useSubjectState(theme.media$);
    const fileInputSize = "xs";
    const [fileLabel, noNameLabel, renameLabel, purgeLabel, cancelLabel, purgeStoryText] = useMultipleTranslations([
        { n: gearId, t: geojson ? translationKey.ReplaceFile : translationKey.UploadFile },
        { n: gearId, t: translationKey.NoName },
        { n: gearId, t: translationKey.RenameRoute },
        { n: gearId, t: translationKey.PurgeStory },
        { n: gearId, t: translationKey.Cancel },
        { n: gearId, t: translationKey.PurgeStoryText },
    ]);

    return (
        <div className={styles["route-header"]}>
            <FileInput
                className={styles["route-file"]}
                mutiple
                size={fileInputSize}
                style={{ marginInlineStart: 12 + (control.sm.height - control[fileInputSize].height) / 2 }}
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
                variant="ghost"
                accept={[...parsers.keys(), "image/png", "image/jpeg", "image/jpg"].join(', ')}
                onUpload={(files) => fileOperator.uploadFile(files, map)}
            />
            {geojson && !isLessThanMd && <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$ }} />}
        </div>
    );
};
