import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { isErrorWithCode, errorCodes, pick, types } from '@react-native-documents/picker';
import { launchImageLibrary } from 'react-native-image-picker';
import { parsers, useMultipleTranslations } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { Button } from "@mobile-ui";
import { useSubjectState } from "@tinker-chest";
import { Icons } from "@ui";
import { MobileRouteStoryProps } from "../model";
import { TrackImportDialog } from "./TrackImportDialog";

const styles = StyleSheet.create({
    uploadActions: {
        flexDirection: 'row',
        gap: 4,
        justifyContent: 'flex-end',
        maxWidth: '100%',
    },
    uploadButton: {
        flexShrink: 1,
        minWidth: 0,
    },
});

type Props = Pick<MobileRouteStoryProps, 'gearId' | 'translationKey' | 'data$' | 'fileOperator'> & { map: MobileMap };

export const RouteUploads: FC<Props> = ({ gearId, translationKey, map, data$, fileOperator }) => {
    const [{ geojson }] = useSubjectState(data$);
    const [pending] = useSubjectState(fileOperator.pendingTrack$);
    const [busy] = useSubjectState(fileOperator.isLoading$);
    const [fileLabel, addImagesLabel, gpsCaption, imagesCaption] = useMultipleTranslations([
        geojson ? translationKey.ReplaceFile : translationKey.UploadFile,
        translationKey.AddImages, translationKey.UploadGps, translationKey.UploadImages,
    ].map((t) => ({ n: gearId, t })));

    const uploadTrack = async () => {
        const acceptedFileTypes = [...new Set([...parsers.values()].flatMap((parser) => parser.fileTypes.filter((type) => !type.startsWith('.'))))];
        try {
            const files = await pick({ type: [...acceptedFileTypes, types.allFiles] });
            await fileOperator.uploadFile(files, map, 'track');
        } catch (error) {
            if (!isErrorWithCode(error) || error.code !== errorCodes.OPERATION_CANCELED) {
                fileOperator.onError(error instanceof Error ? error : new Error(String(error)));
            }
        }
    };

    const uploadImages = async () => {
        try {
            const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 0 });
            if (result.errorCode) {
                throw new Error(result.errorMessage ?? result.errorCode);
            }
            const files = (result.assets ?? []).flatMap(({ uri, fileName, type, fileSize }) => !uri ? [] : [{
                uri,
                name: fileName ?? uri.split('/').at(-1) ?? uri,
                type: type ?? 'image/jpeg',
                nativeType: type ?? null,
                size: fileSize ?? null,
                error: null,
                isVirtual: false,
                convertibleToMimeTypes: null,
                hasRequestedType: true,
            }]);
            await fileOperator.uploadFile(files, map, 'image');
        } catch (error) {
            fileOperator.onError(error instanceof Error ? error : new Error(String(error)));
        }
    };

    return (
        <View style={styles.uploadActions}>
            {/* <Button icon={Icons.NounProject.Target} size="md" variant="ghost" corners="circle" caption={targetCaption}
                style={styles.uploadButton} accessibilityLabel={fitRouteLabel} tooltip={fitRouteLabel} tooltipPlacement="top"
                disabled={!boundingBox} onPress={() => fitBoundsHandler(map, boundingBox)} /> */}
            <Button
                icon={Icons.NounProject.UploadMap}
                size="md"
                variant="ghost"
                corners="circle"
                caption={gpsCaption}
                style={styles.uploadButton}
                accessibilityLabel={fileLabel}
                tooltip={fileLabel}
                tooltipPlacement="top"
                disabled={busy || !!pending}
                onPress={uploadTrack}
            />
            <Button
                icon={Icons.NounProject.UploadImage}
                size="md"
                variant="ghost"
                corners="circle"
                caption={imagesCaption}
                style={styles.uploadButton}
                accessibilityLabel={addImagesLabel}
                tooltip={addImagesLabel}
                tooltipPlacement="top"
                disabled={busy || !!pending || !geojson || geojson.features.length < 2}
                onPress={uploadImages}
            />
            {pending && (
                <TrackImportDialog
                    gearId={gearId}
                    translationKey={translationKey}
                    incomingFirst={pending.stitch?.incomingFirst}
                    onResolve={(choice) => { void fileOperator.resolveTrack(choice, map); }}
                />
            )}
        </View>
    );
};
