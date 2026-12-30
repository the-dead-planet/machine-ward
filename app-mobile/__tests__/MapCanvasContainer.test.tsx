import { act, render } from "@testing-library/react-native";
import { BehaviorSubject } from "rxjs";
import type { MapBorder } from "@apparatus";
import type { MobileMap } from "@mobile-apparatus";
import { MapCanvasContainer } from "../src/machine/map-canvas/MapCanvasContainer";

const mockMapBorder$ = new BehaviorSubject<MapBorder | null>(null);
const mockRecorder = { sessionId: "test" };
const mockChronoLens = { setUpSurveillance: jest.fn(), clearSurveillance: jest.fn() };

jest.mock("@mobile-apparatus", () => ({
    useMobileMachineWard: () => ({ cartomancer: { mapBorder$: mockMapBorder$ }, chronoLens: mockChronoLens }),
}));
jest.mock("react-native-view-recorder", () => ({
    RecordingView: jest.requireActual("react-native").View,
    useViewRecorder: () => mockRecorder,
}));
jest.mock("@mobile-ui", () => ({
    useOpacityPulse: (animation: string) => animation === "blinking" ? 0.5 : 1,
}));
jest.mock("@ui", () => ({
    useTheme: () => ({ color: (variant: string) => variant === "neutral" ? "#888888" : "#123456" }),
}));

it("shows a touch-transparent border independently of recording and clears it on exit", async () => {
    const screen = await render(<MapCanvasContainer map={{} as MobileMap} />);
    const border = () => screen.queryByTestId("map-border");

    expect(screen.root).not.toHaveStyle({ padding: 2 });
    await act(() => mockMapBorder$.next({ color: "neutral", animation: "blinking" }));
    expect(screen.root).toHaveStyle({ padding: 2 });
    expect(border()).toHaveProp("pointerEvents", "none");
    expect(border()).toHaveStyle({ borderColor: "#888888", opacity: 0.5, borderWidth: 2 });
    await act(() => mockMapBorder$.next({ color: "secondary", animation: "none" }));
    expect(border()).toHaveStyle({ borderColor: "#123456", opacity: 1 });
    await act(() => mockMapBorder$.next(null));
    expect(border()).toBeNull();
    expect(screen.root).not.toHaveStyle({ padding: 2 });
});
