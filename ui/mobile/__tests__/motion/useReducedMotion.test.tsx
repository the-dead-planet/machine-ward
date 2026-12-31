import { act, renderHook } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";
import { useReducedMotion } from "../../src/motion/useReducedMotion";

afterEach(() => {
    jest.restoreAllMocks();
});

it("shares the native subscription until the last consumer unmounts", async () => {
    const remove = jest.fn();
    const subscribe = jest.spyOn(AccessibilityInfo, "addEventListener").mockReturnValue({ remove });
    const read = jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
    const first = await renderHook(useReducedMotion);
    const second = await renderHook(useReducedMotion);

    expect(first.result.current).toBe(false);
    expect(second.result.current).toBe(false);
    expect(read).toHaveBeenCalledTimes(1);
    expect(subscribe).toHaveBeenCalledTimes(1);

    await first.unmount();
    expect(remove).not.toHaveBeenCalled();
    await act(() => subscribe.mock.calls[0][1](true));
    expect(second.result.current).toBe(true);

    await second.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
});
