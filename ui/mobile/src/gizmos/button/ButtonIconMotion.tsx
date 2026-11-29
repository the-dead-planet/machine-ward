import { type ReactNode, useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import type { IconMotion } from "@ui";
import { useReducedMotion } from "../../motion/useReducedMotion";

export const ButtonIconMotion = ({ motion, children }: { motion?: IconMotion; children: ReactNode }) =>
    motion === 'spin' ? <SpinningGlyph>{children}</SpinningGlyph> : children;

const SpinningGlyph = ({ children }: { children: ReactNode }) => {
    const reducedMotion = useReducedMotion();
    const progress = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (reducedMotion) {
            return;
        }
        const spin = Animated.loop(Animated.timing(progress, {
            toValue: 1,
            duration: 800,
            easing: Easing.linear,
            useNativeDriver: true,
            isInteraction: false,
        }));
        spin.start();

        return () => {
            spin.stop();
            progress.setValue(0);
        };
    }, [progress, reducedMotion]);

    return <Animated.View style={{ transform: [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>{children}</Animated.View>;
};
