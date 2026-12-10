import type { Map } from "maplibre-gl";
import { FC, RefObject } from "react";
import { ToolbarTuningPopupProps, ToolIconPlacement, useToolbarTuningSelection, useTranslate } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { Button, Popup } from "@web-ui";
import styles from "../../machine.module.css";

export const ToolbarTuningPopup: FC<ToolbarTuningPopupProps<Map> & { side: ToolIconPlacement }> = ({ side, ...props }) => {
    const { toolsStation, cartomancer } = useWebMachineWard();
    const { toolbarTuningContributions, selected, select } = useToolbarTuningSelection(toolsStation, side);
    const translate = useTranslate();

    if (selected) {
        return <selected.contentComponent key={selected.id} {...props} />;
    }
    if (!toolbarTuningContributions.length) {
        return null;
    }

    return (
        <Popup
            visible
            anchor={props.anchor as RefObject<HTMLElement | null>}
            triggerAnchor={side === "left" ? "bottom-right" : "top-left"}
            popupAnchor={side === "left" ? "top-left" : "bottom-right"}
            color={side === "right" ? "primary" : "neutral"}
            role="dialog"
            initialFocus="button:not(:disabled)"
            aria-label={translate({ n: cartomancer.namespace, t: cartomancer.translationKey.Tuning })}
            onClose={props.onClose}
        >
            <div className={styles['tuning-choices']}>
                {toolbarTuningContributions.map(({ id, title }) => (
                    <Button key={id} onClick={() => select(id)}>{translate(title)}</Button>
                ))}
            </div>
        </Popup>
    );
};
