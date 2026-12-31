import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { diamondTransitionMs } from "@ui";
import { useReducedMotion } from "../../motion";

export const useDiamondScale = (target: number) => {
    const scale = useRef(new Animated.Value(target)).current;
    const previous = useRef(target);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        const changed = previous.current !== target;
        previous.current = target;

        if (reducedMotion || !changed) {
            scale.setValue(target);
            return;
        }

        const animation = Animated.timing(scale, {
            toValue: target,
            duration: diamondTransitionMs,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
            isInteraction: false,
        });
        animation.start();

        return () => animation.stop();
    }, [target, reducedMotion, scale]);

    return scale;
};
