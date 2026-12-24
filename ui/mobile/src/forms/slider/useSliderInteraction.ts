import { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, PanResponder } from "react-native";
import { SliderProps, snapSliderValue, ThemeAppearanceState } from "@ui";

export const useSliderInteraction = ({
    value,
    min = 0,
    max = 100,
    step = 1,
    disabled,
    highlighted,
    onChange,
    orientation,
}: SliderProps, trackInset: number) => {
    const vertical = orientation === "vertical";
    const [containerLength, setContainerLength] = useState(0);
    const length = Math.max(0, containerLength - trackInset * 2);
    const [dragging, setDragging] = useState(false);
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const context = useRef({
        value,
        min,
        max,
        step,
        disabled,
        onChange,
        length,
        trackInset,
        vertical,
    });
    context.current = { value, min, max, step, disabled, onChange, length, trackInset, vertical };
    const startPosition = useRef(0);
    const startPagePosition = useRef(0);

    useEffect(() => {
        if (disabled) {
            setDragging(false);
            setFocused(false);
            setHovered(false);
        }
    }, [disabled]);

    const [panResponder] = useState(() => {
        const updateValue = (position: number) => {
            const current = context.current;
            if (current.disabled || current.length <= 0) {
                return;
            }
            const ratio = Math.max(0, Math.min(1, position / current.length));
            const nextValue = snapSliderValue(
                current.min + ratio * (current.max - current.min),
                current.min,
                current.max,
                current.step,
            );
            if (nextValue !== current.value) {
                current.onChange?.(nextValue);
            }
        };
        return PanResponder.create({
            onStartShouldSetPanResponder: () => !context.current.disabled,
            onMoveShouldSetPanResponder: () => !context.current.disabled,
            onPanResponderGrant: (event) => {
                const current = context.current;
                if (current.disabled) {
                    return;
                }
                setDragging(true);
                const { locationX, locationY, pageX, pageY } = event.nativeEvent;
                startPosition.current = current.vertical
                    ? current.length - locationY + current.trackInset
                    : locationX - current.trackInset;
                startPagePosition.current = current.vertical ? -pageY : pageX;
                updateValue(startPosition.current);
            },
            onPanResponderMove: (event) => {
                const { pageX, pageY } = event.nativeEvent;
                const pagePosition = context.current.vertical ? -pageY : pageX;
                updateValue(startPosition.current + pagePosition - startPagePosition.current);
            },
            onPanResponderRelease: () => setDragging(false),
            onPanResponderTerminate: () => setDragging(false),
        });
    });

    const adjustValue = (direction: number) => {
        if (!disabled) {
            onChange?.(
                snapSliderValue(value + direction * step, min, max, step),
            );
        }
    };
    const state: ThemeAppearanceState = disabled
        ? "disabled"
        : highlighted || dragging
            ? "active-pressed"
            : focused || hovered
                ? "hover-focus"
                : "default";

    return {
        state,
        focused: focused && !disabled,
        length,
        interaction: {
            ...panResponder.panHandlers,
            onLayout: ({ nativeEvent: { layout } }: LayoutChangeEvent) => setContainerLength(vertical ? layout.height : layout.width),
            onFocus: () => setFocused(true),
            onBlur: () => setFocused(false),
            onPointerEnter: () => setHovered(true),
            onPointerLeave: () => setHovered(false),
        },
        adjustValue,
    };
};
