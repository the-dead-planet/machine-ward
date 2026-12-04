import { FC } from "react";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useObservableState } from "@tinker-chest";

interface Props {
    map: MobileMap;
}

export const Popups: FC<Props> = ({ map }) => {
    const { toolsStation } = useMobileMachineWard();
    const active = useObservableState(toolsStation.activeToolPopup$, null);
    if (!active) {
        return null;
    }
    const { id, popup } = active;
    return <popup.contentComponent key={id} map={map} onClose={() => toolsStation.closeToolPopup(id)} />;
};
