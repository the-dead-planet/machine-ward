import type { Map } from "maplibre-gl";
import { FC } from "react";
import { ToolPopupProps, useMultipleTranslations } from "@apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { Popup, Tabstrip } from "@web-ui";
import { DEFAULT_PRESETS_DISABLED, RouteStoryLayerStylingPopupProps } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../model";
import { PresetPicker } from "../PresetPicker";
import { AnimationControls } from "./AnimationControls";
import styles from "./animation-controls.module.css";

export const CameraPopup: FC<ToolPopupProps<Map> & RouteStoryLayerStylingPopupProps<Map> & WebRouteStoryProps> = ({
    gearId, translationKey, toolIcon, map, animatrix, playbackPresets, onClose,
}) => {
    const [anchor] = useSubjectState(toolIcon.anchorRef$);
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
            popupClassName={styles['camera-popup']}
            onClose={onClose}
            role="dialog"
            aria-label={title}
        >
            <Tabstrip
                size="sm"
                color="primary"
                variant="fill-inverse"
                value="camera"
                onChange={() => {}}
                options={[{ value: 'camera', label: camera }]}
                overflowAccessibilityLabel={title}
                headerEnd={<PresetPicker {...{ gearId, translationKey, preset, disabled }} color="primary" applyPreset={playbackPresets.apply} />}
                actions={{
                    primary: {
                        label: close,
                        onPress: () => {
                            onClose();
                            (anchor.current as HTMLElement | null)?.focus();
                        },
                    },
                    secondary: !disabled && preset !== 'classic' ? { label: restore, onPress: () => playbackPresets.apply('classic') } : undefined,
                }}
            >
                <AnimationControls map={map} animatrix={animatrix} color="primary" />
            </Tabstrip>
        </Popup>
    );
};
