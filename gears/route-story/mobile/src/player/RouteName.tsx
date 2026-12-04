import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { parsers, ToolPanelProps, useMultipleTranslations } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { FileInput } from "@mobile-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons, useTheme } from "@ui";
import { MobileRouteStoryProps } from "../model";
import { RecordingTiming } from "./RecordingTiming";

const styles = StyleSheet.create({
    routeHeader: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingTop: 12,
        paddingHorizontal: 7,
    },
    routeFile: {
        flexShrink: 1,
        minWidth: 0,
        maxWidth: "100%",
    },
});

export const RouteName: FC<ToolPanelProps<MobileMap> & MobileRouteStoryProps> = ({
    gearId, translationKey, map, data$, fileOperator, renameRoute, resetStory, animatrix, displayedImageCount$,
}) => {
    const [{ routeName, geojson }] = useSubjectState(data$);
    const [{ isLessThanMd }] = useSubjectState(useTheme().media$);
    const [fileLabel, noNameLabel, renameLabel, purgeLabel, cancelLabel, purgeStoryText] = useMultipleTranslations([
        { n: gearId, t: geojson ? translationKey.ReplaceFile : translationKey.UploadFile },
        { n: gearId, t: translationKey.NoName },
        { n: gearId, t: translationKey.RenameRoute },
        { n: gearId, t: translationKey.PurgeStory },
        { n: gearId, t: translationKey.Cancel },
        { n: gearId, t: translationKey.PurgeStoryText },
    ]);
    const acceptedFileTypes = [...[...parsers.values()].flatMap((parser) => parser.fileTypes), "image/png", "image/jpeg", "image/jpg"];

    return (
        <View style={styles.routeHeader}>
            <FileInput
                style={styles.routeFile}
                mutiple
                size="xs"
                fileIcon={geojson ? Icons.NounProject.ReplaceFile : Icons.NounProject.Upload}
                fileName={routeName}
                fileNameProps={{ variant: 'ghost' }}
                renameLabel={renameLabel}
                onRename={geojson ? renameRoute : undefined}
                fileUploadButtonProps={{ variant: 'fill', corners: 'circle' }}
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
                color="primary"
                variant="ghost"
                type={acceptedFileTypes}
                onUpload={(files) => fileOperator.uploadFile(files, map)}
            />
            {geojson && !isLessThanMd && <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$ }} />}
        </View>
    );
};
