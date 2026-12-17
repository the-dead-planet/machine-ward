import type { Map } from "maplibre-gl";
import { FC, RefObject } from "react";
import { CartomancerTranslationKey, gaugeControlOptions, ToolbarTuningPopupProps, useTranslate } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { useSubjectState } from "@tinker-chest";
import { CheckboxGroup, Popup } from "@web-ui";
import styles from "./controls.module.css";

export const GaugeControlsPopup: FC<ToolbarTuningPopupProps<Map>> = ({ anchor, onClose }) => {
    const { cartomancer } = useWebMachineWard();
    const [controls, setControls] = useSubjectState(cartomancer.gaugeControls$);
    const translate = useTranslate();
    const label = translate({ n: cartomancer.namespace, t: CartomancerTranslationKey.GaugeControls });

    return (
        <Popup
            visible
            anchor={anchor as RefObject<HTMLElement | null>}
            triggerAnchor="top-left"
            popupAnchor="bottom-right"
            variant="fill-inverse"
            color="primary"
            role="dialog"
            initialFocus='input[type="checkbox"]'
            aria-label={label}
            onClose={onClose}
        >
            <CheckboxGroup
                ariaLabel={label}
                className={styles["gauge-controls"]}
                color="primary"
                options={gaugeControlOptions.map(([value, translationKey]) => ({
                    value,
                    label: translate({ n: cartomancer.namespace, t: translationKey }),
                }))}
                value={gaugeControlOptions.map(([key]) => key).filter((key) => controls[key])}
                onChange={(_selection, changed) => setControls((previous) => ({ ...previous, [changed.value]: changed.checked }))}
            />
        </Popup>
    );
};
