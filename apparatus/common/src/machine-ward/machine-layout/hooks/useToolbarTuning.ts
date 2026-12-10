import { ComponentType, createElement, useEffect, useRef, useState } from "react";
import { useObservableState } from "@tinker-chest";
import { ToolbarTuningPopupProps, ToolIconAnchor, ToolIconPlacement, ToolsStation } from "../../tools-station";
import { TranslationId } from "../../translatron";

export const useToolbarTuning = <TMap>(
    toolsStation: ToolsStation<TMap>,
    side: ToolIconPlacement,
    title: TranslationId,
    Popup: ComponentType<ToolbarTuningPopupProps<TMap> & { side: ToolIconPlacement }>,
) => {
    const toolbarTuningContributions = useObservableState(toolsStation.toolbarTuningContributions$, []);
    const available = toolbarTuningContributions.some((entry) => entry.side === side);
    const id = `toolbar-tuning:${side}`;
    const active = useObservableState(toolsStation.activeToolPopup$, null)?.id === id;
    const anchor = useRef<ToolIconAnchor | null>(null);
    const { n, t } = title;

    useEffect(() => {
        if (!available) {
            return;
        }
        toolsStation.addToolPopup(id, {
            title: { n, t },
            contentComponent: (props) => createElement(Popup, { ...props, side, anchor }),
            onClose: () => undefined,
        });
        return () => toolsStation.removeToolPopup(id);
    }, [toolsStation, id, n, t, side, anchor, available, Popup]);

    return {
        available,
        active,
        anchor,
        toggle: () => active ? toolsStation.closeToolPopup(id) : toolsStation.openToolPopup(id),
    };
};

export const useToolbarTuningSelection = <TMap>(toolsStation: ToolsStation<TMap>, side: ToolIconPlacement) => {
    const toolbarTuningContributions = useObservableState(toolsStation.toolbarTuningContributions$, []).filter((entry) => entry.side === side);
    const [selectedId, select] = useState<string>();
    return {
        toolbarTuningContributions,
        selected: toolbarTuningContributions.length === 1 ? toolbarTuningContributions[0] : toolbarTuningContributions.find(({ id }) => id === selectedId),
        select,
    };
};
