import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { useToolPanelSizeClamp } from "@apparatus";
import { useMobileMachineWard } from "@mobile-apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { SideToolPanel } from "../tool-panels/side-panels/SideToolPanel";
import { ToolIcons } from "../map-tools-grid/ToolIcons";
import { TopToolsGridArea } from "../map-tools-grid/TopToolsGridArea";
import { MapGuideHints } from "./MapGuideHints";
import { SecondaryBottomToolPanel } from "../tool-panels/bottom-panels/secondary-bottom-panel/SecondaryBottomToolPanel";
import { BottomToolPanel } from "../tool-panels/bottom-panels/primary-bottom-panel/BottomToolPanel";
import { MobileMap } from "@mobile-apparatus";
import { Attributions } from "../../attributions/Attributions";
import { Theme, ThemeContext, VisibilityContext } from "@ui";
import { NoticesTopToolbar } from "../notices/NoticesTopToolbar";

const styles = StyleSheet.create({
    mainArea: {
        flex: 1,
        flexDirection: 'row',
    },
    mapArea: {
        flex: 1,
        flexDirection: 'row',
    },
    rightTools: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        top: 0,
        justifyContent: 'flex-end',
    },
    hiddenInterface: {
        opacity: 0,
    },
});

interface Props {
    map?: MobileMap;
    selectedStyleTheme: Theme;
    hideInterface: boolean;
}

export const MapToolsGridAreas: FC<Props> = ({
    map,
    selectedStyleTheme,
    hideInterface,
}) => {
    const { toolsStation } = useMobileMachineWard();
    const [activeLeftPanelToolId, setActiveLeftPanelToolId] = useSubjectState(toolsStation.activeLeftPanelToolId$);
    const [activeRightPanelToolId, setActiveRightPanelToolId] = useSubjectState(toolsStation.activeRightPanelToolId$);
    const [activeBottomPanelToolId, setActiveBottomPanelToolId] = useSubjectState(toolsStation.activeBottomPanelToolId$);
    const [activeBottomSecondaryPanelToolId, setActiveBottomSecondaryPanelToolId] = useSubjectState(toolsStation.activeBottomSecondaryPanelToolId$);
    const { groupSidePanelsInBottomSecondaryToolbar } = useToolPanelSizeClamp();
    const toolPanels = useObservableState(toolsStation.toolPanelsByPlacement$, []);
    const hasSecondaryBottomPanel = groupSidePanelsInBottomSecondaryToolbar &&
        toolPanels.some(({ placement }) => placement === "left" || placement === "right");

    return (
        <>
            <View
                style={hideInterface && styles.hiddenInterface}
                pointerEvents={hideInterface ? "none" : "box-none"}
                accessibilityElementsHidden={hideInterface}
                importantForAccessibility={hideInterface ? "no-hide-descendants" : "auto"}
            >
                <NoticesTopToolbar />
            </View>
            <View pointerEvents="box-none" style={styles.mainArea}>
                <View
                    style={[styles.mainArea, hideInterface && styles.hiddenInterface]}
                    pointerEvents={hideInterface ? "none" : "box-none"}
                    accessibilityElementsHidden={hideInterface}
                    importantForAccessibility={hideInterface ? "no-hide-descendants" : "auto"}
                >
                    {groupSidePanelsInBottomSecondaryToolbar
                        ? null
                        : (
                            <SideToolPanel
                                placement="left"
                                map={map}
                                activeId={activeLeftPanelToolId}
                                onActiveIdChange={setActiveLeftPanelToolId}
                            />
                        )}
                    <ThemeContext.Provider value={selectedStyleTheme}>
                        <View pointerEvents="box-none" style={styles.mapArea}>
                            <ToolIcons placement="left" map={map} />
                            <TopToolsGridArea map={map} />
                            {map && <MapGuideHints />}
                            <View style={styles.rightTools} pointerEvents="box-none">
                                <ToolIcons placement="right" map={map} />
                            </View>
                        </View>
                    </ThemeContext.Provider>
                    {groupSidePanelsInBottomSecondaryToolbar
                        ? null
                        : (
                            <SideToolPanel
                                placement="right"
                                map={map}
                                activeId={activeRightPanelToolId}
                                onActiveIdChange={setActiveRightPanelToolId}
                            />
                        )}
                </View>
                <ThemeContext.Provider value={selectedStyleTheme}>
                    <VisibilityContext.Provider value="visible">
                        <Attributions />
                    </VisibilityContext.Provider>
                </ThemeContext.Provider>
            </View>
            <View
                style={hideInterface && styles.hiddenInterface}
                pointerEvents={hideInterface ? "none" : "box-none"}
                accessibilityElementsHidden={hideInterface}
                importantForAccessibility={hideInterface ? "no-hide-descendants" : "auto"}
            >
                <BottomToolPanel
                    map={map}
                    activeId={activeBottomPanelToolId}
                    onActiveIdChange={setActiveBottomPanelToolId}
                    joinHeaderButtons={groupSidePanelsInBottomSecondaryToolbar}
                    hasSecondaryBottomPanel={hasSecondaryBottomPanel}
                />
                {groupSidePanelsInBottomSecondaryToolbar
                    ? (
                        <SecondaryBottomToolPanel
                            map={map}
                            activeId={activeBottomSecondaryPanelToolId}
                            onActiveIdChange={setActiveBottomSecondaryPanelToolId}
                        />
                    )
                    : null}
            </View>
        </>
    );
};
