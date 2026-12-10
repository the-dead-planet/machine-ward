import { FC, RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { CartomancerTranslationKey, GaugeControlsType, ToolbarTuningPopupProps, useTranslate } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { Checkbox, Popup } from "@mobile-ui";

const styles = StyleSheet.create({
    controls: {
        gap: 8,
        padding: 12,
    },
});

const options: readonly [keyof GaugeControlsType, CartomancerTranslationKey][] = [
    ["globeProjection", CartomancerTranslationKey.GlobeView],
    ["showZoomButtons", CartomancerTranslationKey.ShowZoomButtons],
    ["showCompass", CartomancerTranslationKey.ShowCompassButton],
    ["showGreenScreen", CartomancerTranslationKey.ShowGreenScreen],
];

export const GaugeControlsPopup: FC<ToolbarTuningPopupProps<MobileMap>> = ({ anchor, onClose }) => {
    const { cartomancer } = useMobileMachineWard();
    const [controls, setControls] = useSubjectState(cartomancer.gaugeControls$);
    const translate = useTranslate();

    return (
        <Popup
            visible
            anchor={anchor as RefObject<HTMLElement | null>}
            triggerAnchor="top-left"
            popupAnchor="bottom-right"
            variant="fill-inverse"
            color="primary"
            onClose={onClose}
        >
            <View style={styles.controls} onAccessibilityEscape={onClose}>
                {options.map(([key, label]) => (
                    <Checkbox
                        key={key}
                        color="primary"
                        checked={controls[key]}
                        onChange={() => setControls((previous) => ({ ...previous, [key]: !previous[key] }))}
                    >
                        {translate({ n: cartomancer.namespace, t: label })}
                    </Checkbox>
                ))}
            </View>
        </Popup>
    );
};
