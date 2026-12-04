import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { MobileMap } from "@mobile-apparatus";
import {
    Checkbox,
    ClockSliceInput,
    IconRotateInput,
    Slider,
    ToggleSwitch,
} from "@mobile-ui";
import { clamp } from "@tinker-chest";
import {
    Animatrix,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { ColorVariant, Icons } from "@ui";
import { MobileRouteStoryProps } from "../model";
import { useMobileAnimationControls } from "./useMobileAnimationControls";
import { AnimationControlRow } from "./AnimationControlRow";
// import { AnimationControlsSearch } from "./AnimationControlsSearch";

const styles = StyleSheet.create({
    panel: {
        gap: 8,
        paddingVertical: 6,
    },
    orientation: {
        flexDirection: "row",
        gap: 8,
    },
    orientationField: {
        flex: 1,
    },
});

export const AnimationControls: FC<
    Pick<MobileRouteStoryProps, "animatrix"> & { map: MobileMap; color: ColorVariant }
> = (props) => {
    const { animatrix, map, color } = props;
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
        changeZoom,
        changePitch,
    } = useMobileAnimationControls(animatrix, map);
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
        <View style={styles.panel}>
            {/* <AnimationControlsSearch {...props} /> */}
            {/*
                    <AnimationControlRow color={color}>
                         <Checkbox
                             color={color}
                            checked={panToWholeRouteAtEnd}
                            onChange={() =>
                                setAnimationControls((previous) => ({
                                    ...previous,
                                    panToWholeRouteAtEnd:
                                        !previous.panToWholeRouteAtEnd,
                                }))
                            }
                        >
                            {panToWholeRouteAtEndLabel}
                        </Checkbox>
                    </AnimationControlRow>
            */}
                <View style={styles.orientation}>
                     <AnimationControlRow color={color} label={followCurrentPointLabel}>
                         <ToggleSwitch
                             color={color}
                            ariaLabel={followCurrentPointLabel}
                            checked={followCurrentPoint}
                            onChange={() =>
                                setAnimationControls((previous) => ({
                                    ...previous,
                                    followCurrentPoint:
                                        !previous.followCurrentPoint,
                                }))
                            }
                        />
                    </AnimationControlRow>
                     {followCurrentPoint && (
                         <AnimationControlRow color={color} label={zoomLabel} style={styles.orientationField}>
                             <Slider
                                 color={color}
                                 ariaLabel={zoomLabel}
                                value={cameraZoom}
                                step={0.1}
                                min={Animatrix.zoomRange[0]}
                                max={Animatrix.zoomRange[1]}
                                onChange={changeZoom}
                                showNumberInput
                                 showStepControls
                             />
                         </AnimationControlRow>
                     )}
                </View>
                     {followCurrentPoint && <>
                     {/*
                         <AnimationControlRow color={color} label={easeDurationLabel}>
                             <Slider
                                 color={color}
                                 ariaLabel={easeDurationLabel}
                                value={easeDuration}
                                min={Animatrix.easeDurationRange[0]}
                                max={Animatrix.easeDurationRange[1]}
                                step={100}
                                onChange={(value) =>
                                    setAnimationControls((previous) => ({
                                        ...previous,
                                        easeDuration: clamp(
                                            value,
                                            Animatrix.easeDurationRange,
                                        ),
                                    }))
                                }
                                showNumberInput
                                showStepControls
                            />
                        </AnimationControlRow>
                    */}
                         <AnimationControlRow color={color}>
                             <Checkbox
                                 color={color}
                                checked={autoRotate}
                                onChange={() =>
                                    setAnimationControls((previous) => ({
                                        ...previous,
                                        autoRotate: !previous.autoRotate,
                                    }))
                                }
                            >
                                {autoRotateLabel}
                            </Checkbox>
                        </AnimationControlRow>
                    <View style={styles.orientation}>
                         <AnimationControlRow color={color} label={pitchLabel} style={styles.orientationField}>
                            <ClockSliceInput
                                color={color}
                                numberInputPlacement="below"
                                ariaLabel={pitchLabel}
                                numberInputUnit="°"
                                showNumberInput
                                value={cameraTilt}
                                min={Animatrix.cameraTiltRange[0]}
                                max={Animatrix.cameraTiltRange[1]}
                                onChange={changePitch}
                                formatValue={(angle) => `${angle}°`}
                            />
                        </AnimationControlRow>
                          <AnimationControlRow color={color} label={cameraAngleLabel} style={styles.orientationField}>
                             <IconRotateInput
                                 color={color}
                                 numberInputPlacement="below"
                                ariaLabel={cameraAngleLabel}
                                showNumberInput
                                valueAdjustment={-90}
                                icon={Icons.NounProject.CameraVideoSide}
                                value={cameraAngle}
                                min={Animatrix.cameraAngleRange[0]}
                                max={Animatrix.cameraAngleRange[1]}
                                onChange={(value) =>
                                    setAnimationControls((previous) => ({
                                        ...previous,
                                        cameraAngle: clamp(
                                            value,
                                            Animatrix.cameraAngleRange,
                                        ),
                                    }))
                                }
                            />
                        </AnimationControlRow>
                          <AnimationControlRow color={color} label={cameraRollLabel} style={styles.orientationField}>
                             <IconRotateInput
                                 color={color}
                                 numberInputPlacement="below"
                                ariaLabel={cameraRollLabel}
                                showNumberInput
                                icon={Icons.NounProject.CameraVideoFront}
                                value={cameraRoll}
                                min={Animatrix.cameraRollRange[0]}
                                max={Animatrix.cameraRollRange[1]}
                                disabled
                            />
                        </AnimationControlRow>
                    </View>
                    </>}
        </View>
    );
};
