import { useSyncExternalStore } from "react";
import { AccessibilityInfo } from "react-native";

// Avoid starting motion before the system preference is available.
const INITIAL_REDUCED_MOTION = true;

let reducedMotion = INITIAL_REDUCED_MOTION;
const listeners = new Set<() => void>();
let stopWatching: (() => void) | undefined;

const updatePreference = (enabled: boolean) => {
    if (reducedMotion === enabled) {
        return;
    }

    reducedMotion = enabled;
    listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    if (!stopWatching) {
        let acceptInitialValue = true;
        const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", enabled => {
            acceptInitialValue = false;
            updatePreference(enabled);
        });
        void AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
            if (acceptInitialValue) {
                updatePreference(enabled);
            }
        }, () => {});
        stopWatching = () => {
            acceptInitialValue = false;
            subscription.remove();
            stopWatching = undefined;
            reducedMotion = INITIAL_REDUCED_MOTION;
        };
    }

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            stopWatching?.();
        }
    };
};

const getSnapshot = () => reducedMotion;

export const useReducedMotion = (): boolean => useSyncExternalStore(subscribe, getSnapshot);
