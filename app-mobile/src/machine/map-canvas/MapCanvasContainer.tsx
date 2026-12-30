import { FC, ReactNode, useEffect, useRef } from "react";
import { Animated, LayoutChangeEvent, StyleSheet, View } from "react-native";
import { RecordingView, useViewRecorder } from "react-native-view-recorder";
import { useSubjectState } from "@tinker-chest";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useOpacityPulse } from "@mobile-ui";
import { useTheme } from "@ui";

const styles = StyleSheet.create({
    recordingView: {
        flex: 1,
    },
    mapBorder: {
        ...StyleSheet.absoluteFill,
        borderWidth: 2,
    },
});

interface Props {
    map: MobileMap;
    children?: ReactNode;
}

/**
 * Keep the map border outside the recording view so it never resizes the map or enters the capture.
 */
export const MapCanvasContainer: FC<Props> = ({
    map,
    children,
}) => {
    const viewRecorderRef = useRef(null);
    const recorder = useViewRecorder();
    const theme = useTheme();
    const { cartomancer, chronoLens, signaliumBureau } = useMobileMachineWard();
    const [mapBorder] = useSubjectState(cartomancer.mapBorder$);
    const opacity = useOpacityPulse(mapBorder?.animation ?? "none");

    useEffect(() => {
        const abortController = new AbortController();
        chronoLens.viewRecorder = recorder;
        chronoLens.setUpSurveillance(signaliumBureau, abortController.signal);

        return () => {
            abortController.abort();
            chronoLens.viewRecorder = null;
            chronoLens.clearSurveillance();
        };
    }, [recorder]);

    const handleLayoutChange = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;
        map.mapSize$.next({ width, height })
    };

    return (
        <View style={StyleSheet.absoluteFill}>
            <RecordingView
                ref={viewRecorderRef}
                sessionId={recorder.sessionId}
                style={styles.recordingView}
                onLayout={handleLayoutChange}
            >
                {children}
            </RecordingView>
            {mapBorder && (
                <Animated.View
                    testID="map-border"
                    pointerEvents="none"
                    style={[styles.mapBorder, { borderColor: theme.color(mapBorder.color), opacity }]}
                />
            )}
        </View>
    );
};
