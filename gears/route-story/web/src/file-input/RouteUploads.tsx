import type * as maplibregl from "maplibre-gl";
import { FC, useRef } from "react";
import { parsers, useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Icons } from "@ui";
import { Button } from "@web-ui";
import { WebRouteStoryProps } from "../model";
import { TrackImportDialog } from "./TrackImportDialog";
import styles from "./file-input.module.css";

type Props = Pick<WebRouteStoryProps, 'gearId' | 'translationKey' | 'data$' | 'fileOperator'> & { map: maplibregl.Map };

export const RouteUploads: FC<Props> = ({ gearId, translationKey, map, data$, fileOperator }) => {
    const [{ geojson }] = useSubjectState(data$);
    const [pending] = useSubjectState(fileOperator.pendingTrack$);
    const [busy] = useSubjectState(fileOperator.isLoading$);
    const trackInput = useRef<HTMLInputElement>(null);
    const imageInput = useRef<HTMLInputElement>(null);
    const [fileLabel, addImagesLabel, gpsCaption, imagesCaption] = useMultipleTranslations([
        geojson ? translationKey.ReplaceFile : translationKey.UploadFile,
        translationKey.AddImages, translationKey.UploadGps, translationKey.UploadImages,
    ].map((t) => ({ n: gearId, t })));
    const acceptedTrackTypes = [...new Set([...parsers.values()].flatMap((parser) => parser.fileTypes))].join(',');

    return (
        <div className={styles['upload-actions']}>
            {/* <Button icon={Icons.NounProject.Target} size="md" variant="ghost" corners="circle" caption={targetCaption}
                aria-label={fitRouteLabel} tooltip={fitRouteLabel} tooltipPlacement="top"
                disabled={!boundingBox} onClick={() => fitBoundsHandler(map, boundingBox)} /> */}
            <Button
                icon={Icons.NounProject.UploadMap}
                size="md"
                variant="ghost"
                corners="circle"
                caption={gpsCaption}
                aria-label={fileLabel}
                tooltip={fileLabel}
                tooltipPlacement="top"
                disabled={busy || !!pending}
                onClick={() => trackInput.current?.click()}
            />
            <Button
                icon={Icons.NounProject.UploadImage}
                size="md"
                variant="ghost"
                corners="circle"
                caption={imagesCaption}
                aria-label={addImagesLabel}
                tooltip={addImagesLabel}
                tooltipPlacement="top"
                disabled={busy || !!pending || !geojson || geojson.features.length < 2}
                onClick={() => imageInput.current?.click()}
            />
            {[
                { ref: trackInput, accept: acceptedTrackTypes, label: fileLabel },
                { ref: imageInput, accept: 'image/*', label: addImagesLabel },
            ].map(({ ref, accept, label }) => (
                <input
                    key={accept}
                    type="file"
                    hidden
                    ref={ref}
                    accept={accept}
                    aria-label={label}
                    multiple={ref === imageInput}
                    onChange={(event) => {
                        const files = Array.from(event.currentTarget.files ?? []);
                        event.currentTarget.value = '';
                        void fileOperator.uploadFile(files, map, ref === imageInput ? 'image' : 'track');
                    }}
                />
            ))}
            {pending && (
                <TrackImportDialog
                    gearId={gearId}
                    translationKey={translationKey}
                    incomingFirst={pending.stitch?.incomingFirst}
                    onResolve={(choice) => { void fileOperator.resolveTrack(choice, map); }}
                />
            )}
        </div>
    );
};
