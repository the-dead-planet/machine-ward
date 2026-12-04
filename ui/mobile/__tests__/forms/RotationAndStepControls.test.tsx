import {
    act,
    fireEvent,
    render,
    renderHook,
} from "@testing-library/react-native";
import { AccessibilityInfo, PanResponder, Text } from "react-native";
import {
    SurfaceVariant,
    getClockGeometry,
    getCompanionNumberInputWidth,
    Orientation,
    Theme,
    ThemeContext,
    ThemeName,
    sizeOptions,
    themeSpecifications,
    useRotationInput,
    useStepRepeat,
} from "@ui";
import { StepControls } from "../../src/forms/step-controls/StepControls";
import { IconRotateInput } from "../../src/forms/icon-rotate-input/IconRotateInput";
import { Slider } from "../../src/forms/slider/Slider";
import { ClockInput } from "../../src/forms/clock-input/ClockInput";
import { ClockSliceInput } from "../../src/forms/clock-input/ClockSliceInput";
import { ClockDurationInput } from "../../src/forms/clock-input/ClockDurationInput";

jest.mock("../../src/design-system/icons", () => ({ Icon: () => null }));

beforeEach(() => {
    jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(
        false,
    );
});

afterEach(() => {
    jest.restoreAllMocks();
});

const media = {
    initial: () => ({
        orientation: Orientation.Landscape,
        windowWidth: 800,
        windowHeight: 600,
    }),
    subscribe: () => ({ unsubscribe: () => undefined }),
};

test("independently composed companion number fields share the width for their control size", async () => {
    const theme = new Theme(themeSpecifications[ThemeName.Default].light, media, false);
    const size = "lg";
    try {
        for (const Control of [Slider, ClockInput, ClockSliceInput, IconRotateInput]) {
            const screen = await render(
                <ThemeContext.Provider value={theme}>
                    <Control value={50} onChange={() => {}} size={size} ariaLabel="Value" showNumberInput />
                </ThemeContext.Provider>,
            );
            const field = screen.getByLabelText("Value (#)").parent?.parent?.parent;
            expect(field).toHaveStyle({
                width: getCompanionNumberInputWidth(size),
            });
            await screen.unmount();
        }
    } finally {
        theme.destroy();
    }
});

test("rotation uses clock dial geometry and responds to every theme control size", async () => {
    const theme = new Theme(
        themeSpecifications[ThemeName.Default].light,
        media,
        false,
    );
    try {
        for (const size of sizeOptions) {
            const screen = await render(
                <ThemeContext.Provider value={theme}>
                    <IconRotateInput
                        value={45}
                        onChange={() => {}}
                        size={size}
                    />
                </ThemeContext.Provider>,
            );
            const { svgSize } = getClockGeometry(
                theme.sizes.control[size].height,
                "angle",
            );
            expect(screen.getByRole("adjustable")).toHaveStyle({
                width: svgSize,
                height: svgSize,
            });
            await screen.unmount();
        }
    } finally {
        theme.destroy();
    }
});

test("rotation crosses north smoothly, stops at partial bounds, and ignores disabled moves", async () => {
    const onChange = jest.fn();
    const hook = await renderHook(
        (props: {
            value: number;
            min: number;
            max: number;
            disabled: boolean;
        }) => useRotationInput({ ...props, onChange, step: 5 }),
        { initialProps: { value: 355, min: 0, max: 360, disabled: false } },
    );
    await act(() => hook.result.current.start(355));
    await act(() => hook.result.current.move(5));
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(hook.result.current.displayAngle).toBe(365);
    await hook.rerender({ value: 5, min: 0, max: 360, disabled: true });
    await act(() => hook.result.current.move(15));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(hook.result.current.dragging).toBe(false);
    await act(() => hook.result.current.stop());
    await hook.rerender({ value: 85, min: 20, max: 90, disabled: false });
    await act(() => hook.result.current.start(85));
    await act(() => hook.result.current.move(110));
    expect(onChange).toHaveBeenLastCalledWith(90);
    await act(() => hook.result.current.move(100));
    expect(onChange).toHaveBeenLastCalledWith(80);
    await hook.unmount();
});

test("held steps use current bounds and callbacks, and stop when disabled", async () => {
    jest.useFakeTimers();
    const onChange = jest.fn();
    const updatedOnChange = jest.fn();
    try {
        const hook = await renderHook(
            (props: {
                value: number;
                max: number;
                disabled: boolean;
                onChange: (value: number) => void;
            }) => useStepRepeat(props),
            { initialProps: { value: 1, max: 10, disabled: false, onChange } },
        );
        await act(() => hook.result.current.start(1));
        expect(onChange).toHaveBeenLastCalledWith(2);
        await hook.rerender({
            value: 2,
            max: 3,
            disabled: false,
            onChange: updatedOnChange,
        });
        await act(() => jest.advanceTimersByTime(400));
        expect(updatedOnChange).toHaveBeenLastCalledWith(3);
        await hook.rerender({
            value: 3,
            max: 10,
            disabled: true,
            onChange: updatedOnChange,
        });
        await act(() => jest.advanceTimersByTime(1000));
        expect(updatedOnChange).toHaveBeenCalledTimes(1);
        await hook.unmount();
    } finally {
        jest.useRealTimers();
    }
});

test("step buttons forward non-default appearance and disabled priority to Button", async () => {
    for (const mode of ["light", "dark"] as const) {
        const theme = new Theme(themeSpecifications[ThemeName.Default][mode], media, false);
        try {
            const content = (disabled = false) => (
                <ThemeContext.Provider value={theme}>
                    <StepControls
                        value={5}
                        onChange={() => {}}
                        color="intel"
                        variant="outline"
                        highlightColor="hazard"
                        highlighted
                        disabled={disabled}
                    >
                        <Text>Value</Text>
                    </StepControls>
                </ThemeContext.Provider>
            );
            const screen = await render(content());
            for (const disabled of [false, true]) {
                await screen.rerender(content(disabled));
                const appearance = theme.resolveAppearance(
                    "outline",
                    "intel",
                    "hazard",
                    disabled ? "disabled" : "active-pressed",
                );
                expect(screen.getByLabelText("+")).toHaveStyle({
                    backgroundColor: appearance.surface,
                    borderColor: appearance.border.color,
                });
            }
            expect(screen.getByLabelText("+")).toBeDisabled();
            await screen.unmount();
        } finally {
            theme.destroy();
        }
    }
});

const stepVariants: (SurfaceVariant | undefined)[] = [
    undefined,
    "outline",
    "inset",
];

test.each(stepVariants)(
    "composed step controls use an independent variant (%s) and preserve value and disabled behavior",
    async (stepVariant) => {
        const theme = new Theme(
            themeSpecifications[ThemeName.Default].light,
            media,
            false,
        );
        try {
            for (const Control of [
                Slider,
                ClockInput,
                ClockSliceInput,
                ClockDurationInput,
                IconRotateInput,
            ]) {
                const onChange = jest.fn();
                const content = (disabled = false) => (
                    <ThemeContext.Provider value={theme}>
                        <Control
                            value={50}
                            step={2}
                            onChange={onChange}
                            color="intel"
                            variant="fill"
                            ariaLabel="Value"
                            showStepControls
                            stepControlsProps={{
                                variant: stepVariant,
                                disabled: false,
                            }}
                            disabled={disabled}
                        />
                    </ThemeContext.Provider>
                );
                const screen = await render(content());
                const appearance = theme.resolveAppearance(
                    stepVariant ?? "ghost",
                    "intel",
                );
                const increment = screen.getByLabelText("Value (+)");
                expect(increment).toHaveStyle({
                    backgroundColor: appearance.surface,
                    borderWidth: appearance.border.width,
                });
                if (Control === IconRotateInput) {
                    expect(screen.getByRole("adjustable")).toHaveStyle({
                        backgroundColor: theme.resolveAppearance(
                            "fill",
                            "intel",
                        ).surface,
                    });
                }
                await fireEvent(increment, "pressIn");
                await fireEvent(increment, "pressOut");
                expect(onChange).toHaveBeenLastCalledWith(52);
                await screen.rerender(content(true));
                expect(screen.getByLabelText("Value (+)")).toBeDisabled();
                await fireEvent(screen.getByLabelText("Value (+)"), "pressIn");
                expect(onChange).toHaveBeenCalledTimes(1);
                await screen.unmount();
            }
        } finally {
            theme.destroy();
        }
    },
);

test("native rotation keeps one responder, exposes adjustable actions, and disables all input", async () => {
    const theme = new Theme(
        themeSpecifications[ThemeName.Default].light,
        media,
        false,
    );
    const onChange = jest.fn();
    const createResponder = jest.spyOn(PanResponder, "create");
    try {
        const content = (value: number, disabled = false) => (
            <ThemeContext.Provider value={theme}>
                <IconRotateInput
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    color="intel"
                    label="Rotation"
                />
            </ThemeContext.Provider>
        );
        const screen = await render(content(45));
        const dial = screen.getByRole("adjustable");
        expect(dial.props.onStartShouldSetResponder()).toBe(true);
        await fireEvent(dial, "accessibilityAction", {
            nativeEvent: { actionName: "increment" },
        });
        expect(onChange).toHaveBeenLastCalledWith(46);
        await screen.rerender(content(46, true));
        expect(createResponder).toHaveBeenCalledTimes(1);
        expect(
            screen.getByRole("adjustable").props.onStartShouldSetResponder(),
        ).toBe(false);
        expect(screen.getByRole("adjustable")).toBeDisabled();
        await screen.unmount();
    } finally {
        createResponder.mockRestore();
        theme.destroy();
    }
});
