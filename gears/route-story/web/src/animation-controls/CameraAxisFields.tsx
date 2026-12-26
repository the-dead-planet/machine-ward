import { FC, Fragment, ReactNode } from "react";
import { Icons } from "@ui";
import { Button, NumberInput, Tooltip } from "@web-ui";
import { Animatrix } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { CAMERA_CONTROL_SIZE, CAMERA_ROLL_ENABLED, CameraAxis, cameraAxes, cameraAxisColors, cameraAxisRanges } from "./tinkers";
import styles from "./camera-mast.module.css";

export interface CameraAxisFieldsProps {
    labels: Record<CameraAxis, string>;
    values: Record<CameraAxis, number> & { followCurrentPointBearing: boolean; showRollDial: boolean };
    onChange: (axis: CameraAxis, value: number) => void;
    rollControl: ReactNode;
    restoreLabel: string;
    bearingHint?: string;
}

export const CameraAxisFields: FC<CameraAxisFieldsProps & {
    onSelect: (axis: CameraAxis) => void;
    onPreview: (axis?: CameraAxis) => void;
}> = ({ labels, values, onChange, rollControl, restoreLabel, bearingHint, onSelect, onPreview }) => (
    <div className={styles.fields}>
        {cameraAxes.map((axis) => {
            if (axis === "cameraRoll" && !CAMERA_ROLL_ENABLED) {
                return null;
            }
            const bearing = axis === "cameraBearing";
            const offset = bearing && values.followCurrentPointBearing;
            const hint = bearing ? bearingHint : undefined;
            const defaultValue = Animatrix.defaultControls[axis];
            const restore = `${restoreLabel}: ${labels[axis]} ${defaultValue}°`;
            const field = (
                <div
                    className={styles["axis-field"]}
                    data-dimmed={axis === "cameraRoll" && !values.showRollDial || undefined}
                    data-hint={hint ? true : undefined}
                    onPointerEnter={(event) => event.pointerType === "mouse" && onPreview(axis)}
                    onPointerLeave={() => onPreview()}
                >
                    <NumberInput
                        label={labels[axis]}
                        aria-description={hint}
                        prepend={offset && Math.round(values.cameraBearing) > 0 ? "+" : undefined}
                        fitContent
                        value={values[axis]}
                        displayValue={Math.round(values[axis])}
                        min={cameraAxisRanges[axis][0]}
                        max={cameraAxisRanges[axis][1]}
                        step={1}
                        unit="°"
                        size={CAMERA_CONTROL_SIZE}
                        variant="ghost"
                        color={cameraAxisColors[axis]}
                        onChange={(value) => onChange(axis, value)}
                        onFocus={() => onSelect(axis)}
                        showStepControls={false}
                        autoSelect
                        textAlign="right"
                        clampToBounds
                        commitOnBlur
                    />
                </div>
            );
            return (
                <Fragment key={axis}>
                    {axis === "cameraRoll" && rollControl}
                    {hint ? (
                        <Tooltip content={hint} placement="left" size={CAMERA_CONTROL_SIZE} color="primary">
                            {field}
                        </Tooltip>
                    ) : field}
                    <Button
                        className={styles.restore}
                        icon={Icons.NounProject.Restore}
                        iconSize={10}
                        size="xs"
                        variant="ghost"
                        corners="circle"
                        color={cameraAxisColors[axis]}
                        aria-label={restore}
                        tooltip={restore}
                        tooltipPlacement="left"
                        disabled={values[axis] === defaultValue}
                        onClick={() => onChange(axis, defaultValue)}
                    />
                </Fragment>
            );
        })}
    </div>
);
