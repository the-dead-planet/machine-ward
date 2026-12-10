import type { Map } from "maplibre-gl";
import { FC, RefObject } from "react";
import { CartomancerTranslationKey, GaugeControlsType, ToolbarTuningPopupProps, useTranslate } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { useSubjectState } from "@tinker-chest";
import { Checkbox, Popup } from "@web-ui";
import styles from "./controls.module.css";

const options: readonly [keyof GaugeControlsType, CartomancerTranslationKey][] = [
    ["globeProjection", CartomancerTranslationKey.GlobeView],
    ["showZoomButtons", CartomancerTranslationKey.ShowZoomButtons],
    ["showCompass", CartomancerTranslationKey.ShowCompassButton],
    ["showGreenScreen", CartomancerTranslationKey.ShowGreenScreen],
];

export const GaugeControlsPopup: FC<ToolbarTuningPopupProps<Map>> = ({ anchor, onClose }) => {
    const { cartomancer } = useWebMachineWard();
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
            role="dialog"
            aria-label={translate({ n: cartomancer.namespace, t: CartomancerTranslationKey.GaugeControls })}
            onClose={onClose}
        >
            <div className={styles["gauge-controls"]}>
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
            </div>
        </Popup>
    );
};
