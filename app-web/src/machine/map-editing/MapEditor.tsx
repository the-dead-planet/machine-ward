import type { FC } from "react";
import type { Map } from "maplibre-gl";
import { CartomancerTranslationKey as Key, type MapEditorProps, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { Diamond } from "@web-ui";
import { MapAnchor, useMapEditGeometry, useWebMachineWard } from "@web-apparatus";
import styles from "./map-editing.module.css";
import { SelectedPoint } from "./SelectedPoint";

export const MapEditor: FC<MapEditorProps<Map>> = (props) => {
    const { map, editor, showSinglePoint } = props;
    const { cartomancer } = useWebMachineWard();
    const [selected] = useSubjectState(editor.selected$);
    const translate = useTranslate();
    const { points, tool, preview, insertion, hoveredPoint, shown, suppressClick } = useMapEditGeometry(props);

    if (!tool) {
        return showSinglePoint && points.length === 1 ? (
            <MapAnchor map={map} point={points[0]} className={styles["draft-point"]}>
                <Diamond color="tertiary" />
            </MapAnchor>
        ) : null;
    }

    const draggingIndex = preview && ("point" in preview.target ? preview.target.point : preview.target.edge + 1);

    return (
        <>
            {shown.map((point, index) => (
                <MapAnchor key={index} map={map} point={point}>
                    <button
                        type="button"
                        aria-label={`${translate({ n: cartomancer.namespace, t: Key.SelectPoint })} ${index + 1}`}
                        aria-pressed={selected === index}
                        className={styles.handle}
                        onClick={event => {
                            if (event.detail === 0 || !suppressClick.current) {
                                editor.selected$.next(index);
                            }
                        }}
                    >
                        <Diamond
                            color="tertiary"
                            state={draggingIndex === index ? "dragging" : selected === index ? "selected" : hoveredPoint === point ? "hovered" : "default"}
                        />
                    </button>
                </MapAnchor>
            ))}
            {insertion && !preview && (
                <MapAnchor map={map} point={insertion} className={styles.preview}>
                    <Diamond color="tertiary" state="insertion" />
                </MapAnchor>
            )}
            {selected !== null && shown[selected] && !preview && (
                <MapAnchor map={map} point={shown[selected]} anchor="bottom" className={styles.popup}>
                    <SelectedPoint
                        label={translate({ n: cartomancer.namespace, t: Key.DeletePoint })}
                        point={shown[selected]}
                        remove={editor.removeSelected}
                    />
                </MapAnchor>
            )}
        </>
    );
};
