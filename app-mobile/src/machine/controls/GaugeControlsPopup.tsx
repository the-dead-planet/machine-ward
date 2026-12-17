import { FC, RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { CartomancerTranslationKey, gaugeControlOptions, ToolbarTuningPopupProps, useTranslate } from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { CheckboxGroup, Popup } from "@mobile-ui";

const styles = StyleSheet.create({
    controls: {
        gap: 8,
        padding: 12,
    },
});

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
            <View onAccessibilityEscape={onClose}>
                <CheckboxGroup
                    ariaLabel={translate({ n: cartomancer.namespace, t: CartomancerTranslationKey.GaugeControls })}
                    style={styles.controls}
                    color="primary"
                    options={gaugeControlOptions.map(([value, translationKey]) => ({
                        value,
                        label: translate({ n: cartomancer.namespace, t: translationKey }),
                    }))}
                    value={gaugeControlOptions.map(([key]) => key).filter((key) => controls[key])}
                    onChange={(_selection, changed) => setControls((previous) => ({ ...previous, [changed.value]: changed.checked }))}
                />
            </View>
        </Popup>
    );
};
