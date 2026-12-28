import { useObservableState, useSubjectState } from "@tinker-chest";
import { useTheme } from "@ui";
import { useMachineWard } from "../../useMachineWard";
import { computeEffectiveWidth, LAYOUT_MINS } from "../tinkers";

export const useEffectiveLeftPanelWidth = (): number => {
    const theme = useTheme();
    const [media] = useSubjectState(theme.media$);
    const { toolsStation } = useMachineWard();
    const [panelLayout] = useSubjectState(toolsStation.panelLayout$);
    const activeLeftPanelToolId = useObservableState(toolsStation.activeLeftPanelToolId$, null);
    const toolPanels = useObservableState(toolsStation.toolPanelsByPlacement$, []);
    const leftToolPanels = toolsStation.getToolPanelsByPlacement(toolPanels).left;

    if (media.isLessThanSm) {
        return 0;
    }

    return computeEffectiveWidth({
        hasToolPanels: leftToolPanels.length > 0,
        isCollapsed: activeLeftPanelToolId === null,
        storedSize: panelLayout.leftWidth,
    }, LAYOUT_MINS.panels.left);
};
