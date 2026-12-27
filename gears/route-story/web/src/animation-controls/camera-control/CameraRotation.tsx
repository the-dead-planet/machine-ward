import { FC, PointerEvent, useRef, useState } from "react";
import { Icons, useTheme } from "@ui";
import { Badge, Tooltip } from "@web-ui";
import { CameraAxis, cameraGuideViewBox, getCameraGuides } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { CameraAxisFields, CameraAxisFieldsProps } from "./CameraAxisFields";
import { CameraAxisGuide } from "./CameraAxisGuide";
import { CameraAxisGrip } from "./CameraAxisGrip";
import { CameraPoseGlyph } from "./CameraPoseGlyph";
import { useCameraAxisDrag } from "./useCameraAxisDrag";
import styles from "./camera-mast.module.css";

export const CameraRotation: FC<CameraAxisFieldsProps & {
    compact: boolean;
    compassHint?: string;
    onDragStart: () => void;
    onDragEnd: () => void;
}> = ({ compact, compassHint, onDragStart, onDragEnd, ...fields }) => {
    const theme = useTheme();
    const { values, onChange } = fields;
    const diagramMode = theme.mode === "dark" ? "light" : "dark";
    const [active, setActive] = useState<CameraAxis>("cameraBearing");
    const [preview, setPreview] = useState<CameraAxis>();
    const [bearingPreview, setBearingPreview] = useState<number>();
    const drawing = useRef<SVGSVGElement>(null);
    const previewBearing = (angle?: number) => {
        setBearingPreview(angle);
        setPreview(angle === undefined ? undefined : "cameraBearing");
    };
    const select = (axis: CameraAxis) => {
        setActive(axis);
        previewBearing();
    };
    const drag = useCameraAxisDrag(drawing, values, select, onChange, onDragStart, onDragEnd);
    const { guides, nearest, zeroOffset, dialCenter, pitchCenter } = getCameraGuides(values);
    const shown = drag.dragging ? active : preview;
    const nearestGrip = (event: PointerEvent) => {
        const matrix = drawing.current!.getScreenCTM()!;
        return nearest(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()));
    };
    const start = (event: PointerEvent) => {
        const { axis, guide, center } = nearestGrip(event);
        drag.start(event, axis, guide, center);
    };
    return (
        <div className={styles.rotation}>
            <div className={styles["rotation-top"]}>
                <div
                    className={styles.pose}
                    data-compact={compact || undefined}
                    data-appearance-mode={diagramMode}
                    data-appearance-color="neutral"
                    data-appearance-variant="ghost"
                >
                    <svg
                        ref={drawing}
                        className={styles.drawing}
                        viewBox={cameraGuideViewBox}
                        data-camera-gimbal
                        aria-hidden="true"
                        data-dragging={drag.dragging || undefined}
                        onPointerMove={drag.move}
                        onPointerUp={drag.end}
                        onPointerCancel={drag.end}
                        onLostPointerCapture={drag.end}
                    >
                        {guides.map((item) => (
                            <CameraAxisGuide
                                key={item.axis}
                                item={item}
                                current={shown === item.axis}
                                mode={diagramMode}
                                compact={compact}
                                onPreview={previewBearing}
                                onStart={(event) => drag.start(event, item.axis, item.guide, item.center, true)}
                            />
                        ))}
                        <CameraPoseGlyph values={values} shaftEnd={values.showRollDial ? dialCenter : pitchCenter} showRollDial={values.showRollDial} />
                        {guides.map((item) => (
                            <CameraAxisGrip
                                key={item.axis}
                                item={item}
                                current={shown === item.axis}
                                mode={diagramMode}
                                compact={compact}
                                angle={values[item.axis]}
                                pitchCenter={pitchCenter}
                                zeroOffset={zeroOffset}
                                bearingPreview={bearingPreview}
                                onPreview={(event) => setPreview(event && nearestGrip(event).axis)}
                                onStart={start}
                            />
                        ))}
                    </svg>
                    {compassHint && (
                        <Tooltip content={compassHint} color="intel" placement="left" size="xs">
                            <span className={styles["pose-link"]}>
                                <Badge color="intel" icon={Icons.NounProject.Link} />
                            </span>
                        </Tooltip>
                    )}
                </div>
            </div>
            <CameraAxisFields {...fields} onPreview={setPreview} />
        </div>
    );
};
