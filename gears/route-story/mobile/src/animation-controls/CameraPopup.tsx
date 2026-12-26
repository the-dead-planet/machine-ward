import { FC } from "react";
import { ScrollView, useWindowDimensions } from "react-native";
import { ToolPopupProps, useMultipleTranslations } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { Popup, Tabstrip } from "@mobile-ui";
import { DEFAULT_PRESETS_DISABLED, RouteStoryLayerStylingPopupProps } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../model";
import { PresetPicker } from "../PresetPicker";
import { AnimationControls } from "./AnimationControls";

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
    const { width, height } = useWindowDimensions();
    const preset = useObservableState(playbackPresets.selected$, undefined);
    const disabled = useObservableState(playbackPresets.disabled$, DEFAULT_PRESETS_DISABLED);
    const [title, camera, close, restore] = useMultipleTranslations([
        { n: gearId, t: translationKey.RecordingCameraConfiguration },
        { n: gearId, t: translationKey.Camera },
        { n: gearId, t: translationKey.Close },
        { n: gearId, t: translationKey.RestoreDefaults },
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
                </Tabstrip>
            </ScrollView>
        </Popup>
    );
};
