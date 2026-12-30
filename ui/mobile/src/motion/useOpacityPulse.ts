import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { useReducedMotion } from "./useReducedMotion";

const ease = Easing.inOut(Easing.ease);
const fade = (progress: number) => ease(1 - Math.abs(2 * progress - 1));
const blink = (progress: number) => 1 - ease(Math.max(0, Math.min(1, (progress - 0.45) / 0.1)));

export const useOpacityPulse = (animation: "none" | "blinking" | "fade-in-out"): Animated.Value => {
    const opacity = useRef(new Animated.Value(1)).current;
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (reducedMotion || animation === "none") {
            opacity.setValue(1);
            return;
        }

        opacity.setValue(0);
        const pulse = Animated.loop(Animated.timing(opacity, {
            toValue: 1,
            duration: animation === "blinking" ? 1600 : 6000,
            easing: animation === "blinking" ? blink : fade,
            useNativeDriver: true,
            isInteraction: false,
        }));
        pulse.start();

        return () => pulse.stop();
    }, [animation, opacity, reducedMotion]);

    return opacity;
};
