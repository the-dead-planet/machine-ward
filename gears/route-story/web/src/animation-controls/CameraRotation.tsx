import { FC, PointerEvent, useRef, useState } from "react";
import { useTheme } from "@ui";
import { CameraAxisFields, CameraAxisFieldsProps } from "./CameraAxisFields";
import { CameraPoseGlyph } from "./CameraPoseGlyph";
import { useCameraAxisDrag } from "./useCameraAxisDrag";
import { bearingCenter, bearingDashes, cameraGuideViewBox, getCameraGuide, getCameraGuidePath, getCameraGuidePoint, getDialCenter, guideCenter } from "./camera-geometry";
import { CameraCompass } from "./CameraCompass";
import { CameraAxis, cameraAxes, cameraAxisColors, cameraAxisRanges } from "./tinkers";
import styles from "./camera-mast.module.css";

export const CameraRotation: FC<CameraAxisFieldsProps & { compact: boolean }> = ({ compact, ...fields }) => {
    const theme = useTheme();
    const { values, onChange } = fields;
    const diagramMode = theme.mode === "dark" ? "light" : "dark";
    const [active, setActive] = useState<CameraAxis>("cameraBearing");
    const [preview, setPreview] = useState<CameraAxis>();
    const drawing = useRef<SVGSVGElement>(null);
    const select = (axis: CameraAxis) => {
        setActive(axis);
        setPreview(undefined);
    };
    const drag = useCameraAxisDrag(drawing, values, select, onChange);
    const pitchGuide = getCameraGuide("cameraPitch", values);
    // Keep the zero label one thumb-width before the arc along its projected tangent.
    const zeroOffset = 11 / Math.hypot(pitchGuide.v.x, pitchGuide.v.y);
    const tip = getCameraGuidePoint(pitchGuide, values.cameraPitch);
    const dialCenter = getDialCenter(tip);
    const pitchCenter = { x: guideCenter.x + tip.x, y: guideCenter.y + tip.y };
    const guides = cameraAxes.filter((axis) => axis !== "cameraRoll" || values.showRollDial).map((axis) => {
        const center = axis === "cameraBearing" ? bearingCenter : axis === "cameraPitch" ? guideCenter : dialCenter;
        const guide = axis === "cameraPitch" ? pitchGuide : getCameraGuide(axis, values);
        const path = axis === "cameraBearing" ? bearingDashes : getCameraGuidePath(guide, cameraAxisRanges[axis]);
        const point = getCameraGuidePoint(guide, values[axis]);
        const target = axis === "cameraRoll" ? center : { x: center.x + point.x, y: center.y + point.y };
        return { axis, guide, center, path, point, target, transform: `translate(${center.x} ${center.y})` };
    });
    const shown = preview ?? active;

    const nearest = (event: PointerEvent) => {
        const matrix = drawing.current!.getScreenCTM()!;
        const pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        const distance = ({ target }: typeof guides[number]) => Math.hypot(target.x - pointer.x, target.y - pointer.y);
        // Keep Bearing, Pitch, Roll priority when projected centers coincide.
        return guides.reduce((best, candidate) => distance(candidate) + 0.5 < distance(best) ? candidate : best);
    };
    const start = (event: PointerEvent) => {
        const { axis, guide, center } = nearest(event);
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
                        {guides.map(({ axis, guide, path, transform }) => {
                            if (axis === "cameraRoll") {
                                return null;
                            }
                            return (
                                <g
                                    key={axis}
                                    data-axis={axis}
                                    data-appearance-mode={diagramMode}
                                    data-appearance-color={cameraAxisColors[axis]}
                                    data-appearance-variant="fill-inverse"
                                    transform={transform}
                                >
                                    {axis === "cameraBearing" && <CameraCompass guide={guide} compact={compact} />}
                                    <path d={path} className={styles.guide} data-current={shown === axis} />
                                    {shown === axis && axis === "cameraPitch" && (
                                        <path d={path} className={styles["guide-sweep"]} pathLength={1} />
                                    )}
                                </g>
                            );
                        })}
                        <CameraPoseGlyph
                            values={values}
                            shaftEnd={values.showRollDial ? dialCenter : pitchCenter}
                            showRollDial={values.showRollDial}
                        />
                        {guides.map(({ axis, guide, center, path, transform, point: { x, y } }) => {
                            const angle = values[axis];
                            const dial = axis === "cameraRoll";
                            const next = getCameraGuidePoint(guide, angle + 0.1);
                            const rotation = Math.atan2(next.y - y, next.x - x) * 180 / Math.PI;
                            return (
                                <g
                                    key={axis}
                                    data-axis={axis}
                                    data-current={shown === axis}
                                    data-appearance-mode={diagramMode}
                                    data-appearance-color={cameraAxisColors[axis]}
                                    data-appearance-variant="fill-inverse"
                                    transform={transform}
                                >
                                    {dial ? (
                                        <>
                                            <path
                                                d={path}
                                                className={styles["dial-base"]}
                                                transform={`translate(${(guideCenter.x - center.x) / 16} ${(guideCenter.y - center.y) / 16})`}
                                            />
                                            <path d={path} className={styles.grip} data-current={shown === axis} />
                                            <path d={path} transform="scale(.72)" className={styles["dial-face"]} />
                                            <line
                                                x1={0}
                                                y1={0}
                                                x2={pitchCenter.x - center.x}
                                                y2={pitchCenter.y - center.y}
                                                data-appearance-color={cameraAxisColors.cameraPitch}
                                                className={styles.shaft}
                                            />
                                            <line x2={x * 0.9} y2={y * 0.9} className={styles.indicator} />
                                            <text
                                                x={guide.u.x * 1.5}
                                                y={guide.u.y * 1.5}
                                                textAnchor="middle"
                                                dominantBaseline="central"
                                                className={styles["axis-zero"]}
                                            >
                                                0
                                            </text>
                                        </>
                                    ) : (
                                        <polygon
                                            points={axis === "cameraBearing" ? "-8,0 0,-4 8,0 0,4" : "-6,0 0,-2.5 6,0 0,2.5"}
                                            transform={`translate(${x} ${y}) rotate(${rotation})`}
                                            className={styles.grip}
                                        />
                                    )}
                                    {axis === "cameraPitch" && (
                                        <text
                                            x={guide.u.x - guide.v.x * zeroOffset}
                                            y={guide.u.y - guide.v.y * zeroOffset}
                                            textAnchor="middle"
                                            dominantBaseline="central"
                                            className={styles["axis-zero"]}
                                        >
                                            0
                                        </text>
                                    )}
                                    <circle
                                        cx={dial ? 0 : x}
                                        cy={dial ? 0 : y}
                                        r={compact ? 18 : 12}
                                        className={styles["grip-target"]}
                                        onPointerMove={(event) => event.pointerType === "mouse" && setPreview(nearest(event).axis)}
                                        onPointerLeave={() => setPreview(undefined)}
                                        onPointerDown={start}
                                    />
                                </g>
                            );
                        })}
                    </svg>
                </div>
            </div>
            <CameraAxisFields {...fields} onSelect={select} onPreview={setPreview} />
        </div>
    );
};
