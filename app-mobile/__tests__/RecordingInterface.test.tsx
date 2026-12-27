import { ReactNode } from "react";
import { Text } from "react-native";
import { act, render } from "@testing-library/react-native";
import { BehaviorSubject } from "rxjs";
import { MapSection } from "../src/machine/MapSection";
import type { CanvasInterfaceVisibility } from "@apparatus";

const mockCanvasInterfaceVisibility = new BehaviorSubject<CanvasInterfaceVisibility>('visible');
const mockCartomancer = {
    overlays$: new BehaviorSubject(new Map()),
    map: null,
};
const mockUnmount = jest.fn();
const mockPopupUnmount = jest.fn();
const mockToolsStation = {
    activeLeftPanelToolId$: new BehaviorSubject(null),
    activeRightPanelToolId$: new BehaviorSubject(null),
    activeBottomPanelToolId$: new BehaviorSubject(null),
    activeBottomSecondaryPanelToolId$: new BehaviorSubject(null),
    toolPanelsByPlacement$: new BehaviorSubject([]),
    topTools$: new BehaviorSubject(new Map([["route-story-camera", () => <Text>Camera mast</Text>]])),
};

jest.mock("@mobile-apparatus", () => ({
    useMobileMachineWard: () => ({
        cartomancer: mockCartomancer,
        toolsStation: mockToolsStation,
        canvasInterfaceVisibility$: mockCanvasInterfaceVisibility,
    }),
}));

jest.mock("@apparatus", () => ({
    useMapSection: () => ({ handleError: jest.fn() }),
    useSelectedStyleTheme: () => ({}),
    useToolPanelSizeClamp: () => ({ groupSidePanelsInBottomSecondaryToolbar: false }),
}));

jest.mock("@ui", () => ({
    ThemeContext: jest.requireActual<typeof import("react")>("react").createContext({}),
    VisibilityContext: jest.requireActual<typeof import("react")>("react").createContext('visible'),
    ErrorBoundary: ({ children }: { children: ReactNode }) => children,
}));

jest.mock("../src/machine/map-canvas/MapCanvas", () => {
    const { Text, View } = jest.requireActual<typeof import("react-native")>("react-native");
    return {
        MapCanvas: ({ children }: { children: ReactNode }) => (
            <View testID="map"><Text>Route layer</Text>{children}</View>
        ),
    };
});

jest.mock("../src/machine/Popups", () => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    const { useContext, useEffect } = jest.requireActual<typeof import("react")>("react");
    const { VisibilityContext }: typeof import("@ui") = jest.requireMock("@ui");
    return {
        Popups: () => {
            const visibility = useContext(VisibilityContext);
            useEffect(() => mockPopupUnmount, []);
            return visibility === 'visible' ? <Text>Tool popup</Text> : null;
        },
    };
});

jest.mock("../src/machine/notices/NoticesTopToolbar", () => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    return { NoticesTopToolbar: () => <Text>Notices</Text> };
});

jest.mock("../src/machine/map-tools-grid/ToolIcons", () => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    return { ToolIcons: ({ placement }: { placement: string }) => <Text>{placement} tool icons</Text> };
});

jest.mock("../src/machine/map-tools-grid/MapGuideHints", () => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    return { MapGuideHints: () => <Text>Guide hints</Text> };
});

jest.mock("../src/attributions/Attributions", () => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    return { Attributions: () => <Text>Attributions</Text> };
});

jest.mock("../src/machine/tool-panels/side-panels/SideToolPanel", () => ({
    SideToolPanel: () => null,
}));

jest.mock("../src/machine/tool-panels/bottom-panels/secondary-bottom-panel/SecondaryBottomToolPanel", () => ({
    SecondaryBottomToolPanel: () => null,
}));

jest.mock("../src/machine/tool-panels/bottom-panels/primary-bottom-panel/BottomToolPanel", () => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    const { useEffect } = jest.requireActual<typeof import("react")>("react");
    return {
        BottomToolPanel: () => {
            useEffect(() => mockUnmount, []);
            return <Text>Player panel</Text>;
        },
    };
});

test("hides controls without unmounting playback, attribution or the map", async () => {
    mockCanvasInterfaceVisibility.next('visible');
    mockUnmount.mockClear();
    mockPopupUnmount.mockClear();
    const screen = await render(<MapSection />);
    const interfaceLabels = ["Notices", "left tool icons", "right tool icons", "Camera mast", "Guide hints", "Player panel"];
    const map = screen.getByTestId("map");

    for (const label of interfaceLabels) {
        expect(screen.getByText(label)).toBeVisible();
    }
    expect(screen.getByText("Tool popup")).toBeVisible();
    expect(screen.getByText("Attributions")).toBeVisible();

    for (const hidden of [true, false, true]) {
        await act(() => mockCanvasInterfaceVisibility.next(hidden ? 'hidden' : 'visible'));
        for (const label of interfaceLabels) {
            if (hidden) {
                expect(screen.getByText(label, { includeHiddenElements: true })).not.toBeVisible();
                expect(screen.queryByText(label)).toBeNull();
            } else {
                expect(screen.getByText(label)).toBeVisible();
            }
        }
        expect(screen.queryByText("Tool popup") !== null).toBe(!hidden);
        expect(screen.getByText("Attributions")).toBeVisible();
        expect(screen.getByTestId("map")).toBe(map);
        expect(screen.getByText("Route layer")).toBeVisible();
        expect(mockUnmount).not.toHaveBeenCalled();
        expect(mockPopupUnmount).not.toHaveBeenCalled();
    }

    await act(() => mockCanvasInterfaceVisibility.next('visible'));
    for (const label of interfaceLabels) {
        expect(screen.getByText(label)).toBeVisible();
    }
    expect(screen.getByText("Tool popup")).toBeVisible();
    expect(mockUnmount).not.toHaveBeenCalled();
    await screen.unmount();
});
