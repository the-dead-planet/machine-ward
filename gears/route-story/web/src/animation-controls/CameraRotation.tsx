import { FC, PointerEvent, useRef, useState } from "react";
import { Icons, useTheme } from "@ui";
import { Badge, Tooltip } from "@web-ui";
import { CameraAxisFields, CameraAxisFieldsProps } from "./CameraAxisFields";
import { CameraPoseGlyph } from "./CameraPoseGlyph";
import { pointerPoint, useCameraAxisDrag } from "./useCameraAxisDrag";
import {
    cameraGuideViewBox, getBearingAtPoint, getCameraGuidePath, getCameraGuidePoint, getCameraGuides, guideCenter, CameraAxis, cameraAxisColors, cameraAxisRanges,
    ProjectedCameraGuide,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { CameraCompass } from "./CameraCompass";
import styles from "./camera-mast.module.css";

const gripTransform = (guide: ProjectedCameraGuide, angle: number) => {
    const { x, y } = getCameraGuidePoint(guide, angle);
    const next = getCameraGuidePoint(guide, angle + 0.1);
    const rotation = Math.atan2(next.y - y, next.x - x) * 180 / Math.PI;
    return `translate(${x} ${y}) rotate(${rotation})`;
};

const bearingGrip = "-8,0 0,-4 8,0 0,4";
// MapLibre GL JS considers higher pitches experimental.
const supportedPitch = 60;

export const CameraRotation: FC<CameraAxisFieldsProps & { compact: boolean; compassHint?: string }> = ({ compact, compassHint, ...fields }) => {
    const theme = useTheme();
    const { values, onChange } = fields;
    const diagramMode = theme.mode === "dark" ? "light" : "dark";
    const [active, setActive] = useState<CameraAxis>("cameraBearing");
    const [preview, setPreview] = useState<CameraAxis>();
    const [bearingPreview, setBearingPreview] = useState<number>();
    const drawing = useRef<SVGSVGElement>(null);
    const select = (axis: CameraAxis) => {
        setActive(axis);
        setBearingPreview(undefined);
        setPreview(undefined);
    };
    const drag = useCameraAxisDrag(drawing, values, select, onChange);
    const { guides, nearest: nearestGuide, zeroOffset, dialCenter, pitchCenter } = getCameraGuides(values);
    const shown = drag.dragging ? active : preview;

    const nearest = (event: PointerEvent) => {
        const matrix = drawing.current!.getScreenCTM()!;
        const pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        return nearestGuide(pointer);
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
                        {guides.map(({ axis, guide, path, transform, center }) => {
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
                                    {axis === "cameraPitch" ? (
                                        <>
                                            <path
                                                d={getCameraGuidePath(guide, [cameraAxisRanges.cameraPitch[0], supportedPitch])}
                                                className={styles.guide}
                                                data-current={shown === axis}
                                            />
                                            <path
                                                d={getCameraGuidePath(guide, [supportedPitch, cameraAxisRanges.cameraPitch[1]])}
                                                className={styles.guide}
                                                data-appearance-color="glitch"
                                            />
                                        </>
                                    ) : <path d={path} className={styles.guide} data-current={shown === axis} />}
                                    {axis === "cameraBearing" && (
                                        <ellipse
                                            rx={Math.hypot(guide.u.x, guide.v.x)}
                                            ry={Math.hypot(guide.u.y, guide.v.y)}
                                            className={styles["ring-target"]}
                                            strokeWidth={compact ? 16 : 12}
                                            onPointerMove={(event) => {
                                                if (event.pointerType !== "mouse" || drag.dragging) {
                                                    return;
                                                }
                                                const point = pointerPoint(event, drawing.current!, center);
                                                setPreview(axis);
                                                setBearingPreview(point && getBearingAtPoint(guide, point));
                                            }}
                                            onPointerLeave={() => {
                                                setBearingPreview(undefined);
                                                setPreview(undefined);
                                            }}
                                            onPointerDown={(event) => drag.start(event, axis, guide, center, true)}
                                        />
                                    )}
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
                                            points={axis === "cameraBearing" ? bearingGrip : "-6,0 0,-2.5 6,0 0,2.5"}
                                            transform={gripTransform(guide, angle)}
                                            className={styles.grip}
                                        />
                                    )}
                                    {axis === "cameraBearing" && bearingPreview !== undefined && (
                                        <polygon
                                            points={bearingGrip}
                                            transform={gripTransform(guide, bearingPreview)}
                                            className={styles.grip}
                                            opacity={0.7}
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
