import { renderHook } from "@testing-library/react-native";
import { Animated } from "react-native";
import { useOpacityPulse } from "../../src/motion/useOpacityPulse";
import { useReducedMotion } from "../../src/motion/useReducedMotion";

jest.mock("../../src/motion/useReducedMotion", () => ({ useReducedMotion: jest.fn() }));

afterEach(() => {
    jest.restoreAllMocks();
});

it("fades over six seconds and stops the native loop for static and reduced motion or unmount", async () => {
    const timing = jest.spyOn(Animated, "timing");
    const stop = jest.fn();
    const loop = jest.spyOn(Animated, "loop").mockReturnValue({ start: jest.fn(), stop, reset: jest.fn() });
    const hook = await renderHook(
        (animation: Parameters<typeof useOpacityPulse>[0]) => useOpacityPulse(animation),
        { initialProps: "fade-in-out" },
    );
    const { duration, easing } = timing.mock.calls[0][1];
    expect(duration).toBe(6000);
    expect([0, 0.5, 1].map(progress => easing?.(progress))).toEqual([0, 1, 0]);

    await hook.rerender("none");
    expect(stop).toHaveBeenCalledTimes(1);
    await hook.rerender("blinking");
    jest.mocked(useReducedMotion).mockReturnValue(true);
    await hook.rerender("blinking");
    expect(stop).toHaveBeenCalledTimes(2);
    expect(loop).toHaveBeenCalledTimes(2);

    jest.mocked(useReducedMotion).mockReturnValue(false);
    await hook.rerender("blinking");
    await hook.unmount();
    expect(stop).toHaveBeenCalledTimes(3);
});
