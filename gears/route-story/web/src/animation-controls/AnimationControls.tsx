import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import { useWebMachineWard } from "@web-apparatus";
import { clamp, useSubjectState } from "@tinker-chest";
import {
    Checkbox,
    ClockSliceInput,
    IconRotateInput,
    Slider,
    ToggleSwitch,
    Label,
} from "@web-ui";
import {
    AnimationControlsType,
    Animatrix,
    useCameraControls,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { ColorVariant, Icons } from "@ui";
import { WebRouteStoryProps } from "../model";
// import { AnimationControlsSearch } from "./AnimationControlsSearch";
import styles from "./animation-controls.module.css";

export const AnimationControls: FC<
    Pick<WebRouteStoryProps, "animatrix"> & { map: maplibregl.Map; color: ColorVariant }
> = (props) => {
    const { map, animatrix, color } = props;
    const { chronoLens } = useWebMachineWard();
    const [isPlaying] = useSubjectState(chronoLens.isPlaying$);
    const {
        animationControls,
        setAnimationControls,
        followCurrentPointLabel,
        autoRotateLabel,
        cameraAngleLabel,
        cameraRollLabel,
        pitchLabel,
        zoomLabel,
        // easeDurationLabel,
        // panToWholeRouteAtEndLabel,
    } = useCameraControls(animatrix);

    const {
        followCurrentPoint,
        autoRotate,
        cameraAngle,
        cameraRoll,
        cameraTilt,
        cameraZoom,
        // easeDuration,
        // panToWholeRouteAtEnd,
    } = animationControls;

    return (
        <div className={styles.panel}>
            {/* <AnimationControlsSearch {...props} /> */}
            <div className={styles["controls-grid"]}>
            {/*
                    <Checkbox
                         color={color}
                        id="animation-controls-pan-to-whole-route-at-end"
                        checked={panToWholeRouteAtEnd}
                        onChange={() =>
                            setAnimationControls((prev) => ({
                                ...prev,
                                panToWholeRouteAtEnd:
                                    !prev.panToWholeRouteAtEnd,
                            }))
                        }
                    >
                        {panToWholeRouteAtEndLabel}
                    </Checkbox>
            */}
                <div className={styles["follow-row"]}>
                    <div className={styles.field}>
                         <Label color={color} htmlFor="animation-controls-follow-current-point">{followCurrentPointLabel}</Label>
                         <ToggleSwitch
                             color={color}
                            id="animation-controls-follow-current-point"
                            aria-label={followCurrentPointLabel}
                            checked={followCurrentPoint}
                            onChange={() =>
                                setAnimationControls((prev) => ({
                                    ...prev,
                                    followCurrentPoint:
                                        !prev.followCurrentPoint,
                                }))
                            }
                        />
                    </div>
                    {followCurrentPoint && (
                        <div className={`${styles.field} ${styles.zoom}`}>
                             <Label color={color} htmlFor="animation-controls-zoom">
                                {zoomLabel}
                            </Label>
                             <Slider
                                 color={color}
                                 id="animation-controls-zoom"
                                value={cameraZoom}
                                step={0.1}
                                min={Animatrix.zoomRange[0]}
                                max={Animatrix.zoomRange[1]}
                                onChange={(value) => {
                                    setAnimationControls((prev) => ({
                                        ...prev,
                                        cameraZoom: clamp(
                                            value,
                                            Animatrix.zoomRange,
                                        ),
                                    }));
                                    if (!isPlaying) {
                                        map.setZoom(value);
                                    }
                                }}
                                showNumberInput
                                 showStepControls
                             />
                         </div>
                    )}
                </div>
                    {followCurrentPoint && <>
                     {/*
                        <div className={styles.field}>
                             <Label color={color} htmlFor="animation-controls-ease-duration">
                                {easeDurationLabel}
                            </Label>
                             <Slider
                                 color={color}
                                 id="animation-controls-ease-duration"
                                showNumberInput
                                showStepControls
                                value={easeDuration}
                                min={Animatrix.easeDurationRange[0]}
                                max={Animatrix.easeDurationRange[1]}
                                step={100}
                                onChange={(value) =>
                                    setAnimationControls((prev) => ({
                                        ...prev,
                                        easeDuration: clamp(
                                            value,
                                            Animatrix.easeDurationRange,
                                        ),
                                    }))
                                }
                            />
                        </div>
                    */}
                             <Checkbox
                                 color={color}
                                id="animation-controls-auto-rotate"
                                checked={autoRotate}
                                onChange={() =>
                                    setAnimationControls((prev) => ({
                                        ...prev,
                                        autoRotate: !prev.autoRotate,
                                    }))
                                }
                            >
                                {autoRotateLabel}
                            </Checkbox>
                    <div className={styles.orientation}>
                        <div className={styles.field}>
                             <Label color={color} htmlFor="animation-controls-pitch">
                                {pitchLabel}
                            </Label>
                             <ClockSliceInput
                                 color={color}
                                 id="animation-controls-pitch"
                                 numberInputPlacement="below"
                                 ariaLabel={pitchLabel}
                                 numberInputUnit="°"
                                thumbIcon={Icons.NounProject.CameraVideoSide}
                                showNumberInput
                                value={cameraTilt}
                                min={Animatrix.cameraTiltRange[0]}
                                max={Animatrix.cameraTiltRange[1]}
                                onChange={(value) => {
                                    setAnimationControls(
                                        (prev): AnimationControlsType => ({
                                            ...prev,
                                            cameraTilt: clamp(
                                                value,
                                                Animatrix.cameraTiltRange,
                                            ),
                                        }),
                                    );
                                    if (!isPlaying) {
                                        map.setPitch(value);
                                    }
                                }}
                                formatValue={(angle) => `${angle}°`}
                            />
                        </div>
                        <div className={styles.field}>
                            <Label color={color} htmlFor="animation-controls-camera-angle">
                                {cameraAngleLabel}
                            </Label>
                            <IconRotateInput
                                color={color}
                                id="animation-controls-camera-angle"
                                ariaLabel={cameraAngleLabel}
                                numberInputPlacement="below"
                                showNumberInput
                                valueAdjustment={-90}
                                icon={Icons.NounProject.CameraVideoSide}
                                value={cameraAngle}
                                min={Animatrix.cameraAngleRange[0]}
                                max={Animatrix.cameraAngleRange[1]}
                                onChange={(value) =>
                                    setAnimationControls((prev) => ({
                                        ...prev,
                                        cameraAngle: clamp(value, Animatrix.cameraAngleRange),
                                    }))
                                }
                            />
                        </div>
                        <div className={styles.field}>
                             <Label color={color} htmlFor="animation-controls-camera-roll">
                                {cameraRollLabel}
                            </Label>
                             <IconRotateInput
                                 color={color}
                                  id="animation-controls-camera-roll"
                                 ariaLabel={cameraRollLabel}
                                 numberInputPlacement="below"
                                showNumberInput
                                icon={Icons.NounProject.CameraVideoFront}
                                value={cameraRoll}
                                min={Animatrix.cameraRollRange[0]}
                                max={Animatrix.cameraRollRange[1]}
                                onChange={(value) => {
                                    setAnimationControls((prev) => ({
                                        ...prev,
                                        cameraRoll: clamp(
                                            value,
                                            Animatrix.cameraRollRange,
                                        ),
                                    }));
                                    if (!isPlaying) {
                                        map.setRoll(value);
                                    }
                                }}
                                // formatValue={(angle) => `${angle}°`}
                            />
                        </div>
                    </div>
                    </>}
            </div>
        </div>
    );
};
