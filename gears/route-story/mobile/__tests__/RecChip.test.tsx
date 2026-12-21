import { render, screen, fireEvent } from "@testing-library/react-native";
import { SurveillanceState } from "@apparatus";
import { MobileRouteStoryProps } from "../src/model";
import { RecChip } from "../src/top-bar/RecChip";

let mockSurveillanceState: SurveillanceState = SurveillanceState.Stopped;

jest.mock("@apparatus", () => ({
    SurveillanceState: jest.requireActual("@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/chrono-lens/model").SurveillanceState,
    useMultipleTranslations: () => ["Stop recording"],
}));
jest.mock("@mobile-apparatus", () => ({
    useMobileMachineWard: () => ({ chronoLens: { surveillanceState$: {} } }),
}));
jest.mock("@tinker-chest", () => ({
    useSubjectState: () => [mockSurveillanceState],
}));
jest.mock("@mobile-ui", () => ({
    Chip: ({ children, size }: { children: string; size: string }) => {
        const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
        return <Text testID="rec-chip" accessibilityHint={size}>{children}</Text>;
    },
    useBlinkingPulse: () => 1,
}));

test("shows a small stop button while recording and hides it when stopped", async () => {
    const onStop = jest.fn();
    const props = {
        gearId: "route-story",
        translationKey: { StopRecording: "stop-recording" },
        playerOperator: { onStop, getBlinkingColor: () => "glitch" },
    } as unknown as MobileRouteStoryProps;
    mockSurveillanceState = SurveillanceState.InProgress;
    const { rerender } = await render(<RecChip {...props} />);
    expect(screen.getByTestId("rec-chip").props.accessibilityHint).toBe("sm");
    await fireEvent.press(screen.getByRole("button", { name: "Stop recording" }));
    expect(onStop).toHaveBeenCalledTimes(1);

    mockSurveillanceState = SurveillanceState.Stopped;
    await rerender(<RecChip {...props} />);
    expect(screen.queryByRole("button", { name: "Stop recording" })).toBeNull();
});
