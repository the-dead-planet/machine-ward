import { FC } from "react";
import { ScrollView, useWindowDimensions } from "react-native";
import { FrameRate, ToolPopupProps, useMultipleTranslations } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { Dropdown, Popup, Tabstrip } from "@mobile-ui";
import { DEFAULT_PRESETS_DISABLED, RouteStoryLayerStylingPopupProps } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";
import { PresetPicker } from "../PresetPicker";
import { AnimationControls } from "./AnimationControls";
import { AnimationControlRow } from "./AnimationControlRow";

export const CameraPopup: FC<ToolPopupProps<MobileMap> & RouteStoryLayerStylingPopupProps<MobileMap> & MobileRouteStoryProps> = ({
    gearId,
    translationKey,
    toolIcon,
    map,
    animatrix,
    playbackPresets,
    onClose,
}) => {
    const [anchor] = useSubjectState(toolIcon.anchorRef$);
    const { chronoLens } = useMobileMachineWard();
    const [frameRate, setFrameRate] = useSubjectState(chronoLens.fps$);
    const { width, height } = useWindowDimensions();
    const preset = useObservableState(playbackPresets.selected$, undefined);
    const disabled = useObservableState(playbackPresets.disabled$, DEFAULT_PRESETS_DISABLED);
    const [title, camera, close, restore, frameRateLabel] = useMultipleTranslations([
        { n: gearId, t: translationKey.RecordingCameraConfiguration },
        { n: gearId, t: translationKey.Camera },
        { n: gearId, t: translationKey.Close },
        { n: gearId, t: translationKey.RestoreDefaults },
        { n: gearId, t: translationKey.RecordingFrameRate },
    ]);

    if (!map || !anchor?.current) {
        return null;
    }

    return (
        <Popup
            compactPlacement="top"
            visible
            anchor={anchor as unknown as React.RefObject<HTMLElement | null>}
            triggerAnchor="top-left"
            popupAnchor="bottom-right"
            color="primary"
            variant="fill-inverse"
            popupStyle={{ width: Math.min(420, width - 16), maxHeight: height - 16 }}
            onClose={onClose}
        >
            <ScrollView keyboardShouldPersistTaps="handled">
                <Tabstrip
                    size="sm"
                    color="primary"
                    variant="fill-inverse"
                    value="camera"
                    onChange={() => { }}
                    options={[{ value: 'camera', label: camera }]}
                    overflowAccessibilityLabel={title}
                    headerEnd={<PresetPicker {...{ gearId, translationKey, preset, disabled }} color="primary" applyPreset={playbackPresets.apply} />}
                    actions={{
                        primary: { label: close, onPress: onClose },
                        secondary: !disabled && preset !== 'classic' ? { label: restore, onPress: () => playbackPresets.apply('classic') } : undefined,
                    }}
                >
                    <AnimationControls map={map} animatrix={animatrix} color="primary" />
                    <AnimationControlRow color="primary" label={frameRateLabel}>
                        <Dropdown<FrameRate>
                            accessibilityLabel={frameRateLabel}
                            value={frameRate}
                            disabled={disabled}
                            color="primary"
                            size="sm"
                            options={[
                                { value: 30, label: "30 FPS" },
                                { value: 60, label: "60 FPS" },
                            ]}
                            onChange={setFrameRate}
                        />
                    </AnimationControlRow>
                </Tabstrip>
            </ScrollView>
        </Popup>
    );
};
