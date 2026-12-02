import type * as maplibregl from "maplibre-gl";
import { FC } from "react";
import { useObservableState } from "@tinker-chest";
import { useWebMachineWard } from "@web-apparatus";

interface Props {
    map?: maplibregl.Map;
}

export const Popups: FC<Props> = ({ map }) => {
    const { toolsStation } = useWebMachineWard();
    const active = useObservableState(toolsStation.activeToolPopup$, null);
    if (!active) {
        return null;
    }
    const { id, popup } = active;
    return <popup.contentComponent key={id} map={map} onClose={() => toolsStation.closeToolPopup(id)} />;
};
