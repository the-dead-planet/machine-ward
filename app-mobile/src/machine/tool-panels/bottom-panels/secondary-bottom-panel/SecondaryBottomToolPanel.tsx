import { FC, useState } from "react";
import { Animated, ScrollView, StyleSheet, View } from "react-native";
import { useSecondaryBottomToolPanel } from "@apparatus";
import { useMobileMachineWard } from "@mobile-apparatus";
import { useTheme } from "@ui";
import { ToolPanelHeader } from "../../panel-header/ToolPanelHeader";
import { BottomSecondaryToolPanelResizeHandle } from "./SecondaryBottomToolPanelResizeHandle";
import { MobileMap } from "@mobile-apparatus";
import { useAnimatedSize } from "../../useAnimatedSize";
import { resolveElevationStyle } from "@mobile-ui";

const styles = StyleSheet.create({
    container: {
        position: "relative",
    },
    component: {
        flex: 1,
        minHeight: 0,
    },
    componentContent: {
        flexGrow: 1,
    },
});

interface Props {
    map?: MobileMap;
    activeId: string | null;
    onActiveIdChange: (activeId: string | null) => void;
}

export const SecondaryBottomToolPanel: FC<Props> = ({
    map,
    activeId,
    onActiveIdChange,
}) => {
    const theme = useTheme();
    const { toolsStation } = useMobileMachineWard();
    const [isDragging, setIsDragging] = useState(false);

    const { show, effectiveHeight, toolPanel, handleToolSelect } =
        useSecondaryBottomToolPanel(activeId, onActiveIdChange);

    const animatedHeight = useAnimatedSize(effectiveHeight, {
        animate: !isDragging,
    });

    if (!show) {
        return null;
    }

    return (
        <View
            ref={(instance) => {
                toolsStation.bottomSecondaryToolPanelSizeRef.current = instance;
            }}
            style={styles.container}
        >
            <Animated.View
                style={{
                    height: animatedHeight,
                    backgroundColor: theme.resolveAppearance().surface,
                    borderTopWidth: 1,
                    borderTopColor: theme.color("primary"),
                    ...resolveElevationStyle(theme, "raised", "up"),
                }}
            >
                <ToolPanelHeader
                    placement="bottom"
                    activeId={activeId}
                    onActiveIdChange={handleToolSelect}
                    headerControls={
                        toolPanel?.headerComponent ? (
                            <toolPanel.headerComponent
                                map={map}
                                placement={toolPanel.placement}
                            />
                        ) : undefined
                    }
                />
                {toolPanel ? (
                    <ScrollView
                        style={styles.component}
                        contentContainerStyle={styles.componentContent}
                    >
                        <toolPanel.contentComponent
                            map={map}
                            placement={toolPanel.placement}
                        />
                    </ScrollView>
                ) : null}
            </Animated.View>
            <BottomSecondaryToolPanelResizeHandle
                onDraggingChange={setIsDragging}
            />
        </View>
    );
};
