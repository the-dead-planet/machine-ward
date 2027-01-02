import { type FC, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { GeoJSONSource, Layer, Marker } from "@maplibre/maplibre-react-native";
import { CartomancerTranslationKey as Key, editableLineGeoJson, previewEditableLine, type MapEditorProps, type MapEditPreview, useTranslate } from "@apparatus";
import { type MobileMap, useMapEditGestures, useMobileMachineWard } from "@mobile-apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";
import { Diamond } from "@mobile-ui";
import { SelectedPoint } from "./SelectedPoint";

const styles = StyleSheet.create({
    target: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});

export const MapEditor: FC<MapEditorProps<MobileMap>> = ({
    id,
    map,
    editor,
    openOnMap,
    showSinglePoint,
}) => {
    const { cartomancer } = useMobileMachineWard();
    const [tool] = useSubjectState(editor.editTool$);
    const { points } = useObservableState(editor.draft$, editor.draft$.value);
    const [selected] = useSubjectState(editor.selected$);
    const [preview, setPreview] = useState<MapEditPreview | null>(null);
    const theme = useTheme();
    const translate = useTranslate();
    useMapEditGestures(id, map, editor, tool, openOnMap, setPreview);

    if (!tool) {
        return showSinglePoint && points.length === 1 ? (
            <Marker lngLat={points[0]}>
                <Diamond color="tertiary" />
            </Marker>
        ) : null;
    }

    const shown = previewEditableLine(points, preview?.provisional ? null : preview);
    const lineId = `${id}-editing-line`;

    return (
        <>
            <GeoJSONSource id={lineId} data={editableLineGeoJson(shown)}>
                <Layer id={`${lineId}-casing`} type="line" paint={{ "line-color": theme.color("neutral", 900), "line-width": 5 }} />
                <Layer id={lineId} type="line" paint={{ "line-color": theme.color("tertiary"), "line-width": 3 }} />
            </GeoJSONSource>
            {shown.map((point, index) => (
                <Marker key={index} lngLat={point} pointerEvents="none">
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${translate({ n: cartomancer.namespace, t: Key.SelectPoint })} ${index + 1}`}
                        accessibilityState={{ selected: selected === index }}
                        style={styles.target}
                        onPress={() => editor.selected$.next(index)}
                    >
                        <Diamond color="tertiary" state={preview && !preview.provisional && ("point" in preview.target ? preview.target.point : preview.target.edge + 1) === index
                            ? "dragging" : selected === index ? "selected" : "default"} />
                    </Pressable>
                </Marker>
            ))}
            {preview?.provisional && (
                <Marker lngLat={preview.point}>
                    <Diamond color="tertiary" state="insertion" />
                </Marker>
            )}
            {selected !== null && shown[selected] && !preview && (
                <Marker lngLat={shown[selected]} anchor="bottom">
                    <SelectedPoint
                        label={translate({ n: cartomancer.namespace, t: Key.DeletePoint })}
                        point={shown[selected]}
                        remove={editor.removeSelected}
                    />
                </Marker>
            )}
        </>
    );
};
