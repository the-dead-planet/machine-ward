import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { BehaviorSubject, of } from "rxjs";
import type { FrameRate } from "@apparatus";
import { Orientation, Theme, ThemeContext, ThemeName, themeSpecifications } from "@ui";
import { RouteStoryTranslationKey } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { RecordingFrameRate } from "../src/player/playback-bar/RecordingFrameRate";

jest.mock("@apparatus", () => ({
    Cartomancer: { maxPitch: 60, maxZoom: 18 },
    useTranslation: () => "Recording frame rate",
}));
jest.mock("@mobile-apparatus", () => ({
    useMobileMachineWard: () => ({ chronoLens: { fps$: mockFrameRate } }),
}));
jest.mock("@mobile-ui", () => jest.requireActual("../../../../ui/mobile/src/forms/dropdown/Dropdown"));
jest.mock("../../../../ui/mobile/src/design-system/icons", () => ({ Icon: () => null }));
jest.mock("@the-dead-planet/machine-ward-gears-route-story-common", () => ({
    ...jest.requireActual("@the-dead-planet/machine-ward-gears-route-story-common/src/model"),
    ...jest.requireActual("@the-dead-planet/machine-ward-gears-route-story-common/src/player/playback-bar/tinkers"),
    ...jest.requireActual("@the-dead-planet/machine-ward-gears-route-story-common/src/presets"),
}));

const mockFrameRate = new BehaviorSubject<FrameRate>(30);
const theme = new Theme(themeSpecifications[ThemeName.Default].light, {
    initial: () => ({ orientation: Orientation.Portrait, windowWidth: 360, windowHeight: 800 }),
    subscribe: () => ({ unsubscribe: () => undefined }),
});

test("changes playback frame rate until the recording phase locks it", async () => {
    const disabled$ = new BehaviorSubject(false);
    await render(
        <ThemeContext.Provider value={theme}>
            <RecordingFrameRate
                gearId="route-story"
                translationKey={RouteStoryTranslationKey}
                playbackPresets={{ selected$: of(undefined), disabled$, apply: jest.fn() }}
            />
        </ThemeContext.Provider>,
    );
    const frameRateControl = () => screen.getByRole("combobox", { name: "Recording frame rate" });

    expect(frameRateControl()).toHaveAccessibilityValue({ text: "30 FPS" });
    await fireEvent.press(frameRateControl());
    await fireEvent.press(screen.getByRole("menuitem", { name: "60 FPS" }));
    expect(mockFrameRate.value).toBe(60);
    expect(frameRateControl()).toHaveAccessibilityValue({ text: "60 FPS" });

    await act(() => disabled$.next(true));
    expect(frameRateControl()).toBeDisabled();
    await fireEvent.press(frameRateControl());
    expect(screen.queryByRole("menuitem", { name: "30 FPS" })).toBeNull();
});
