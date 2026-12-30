import { FC } from "react";
import { Animated, Pressable } from "react-native";
import { MobileRouteStoryProps } from "../model";
import { Chip, useOpacityPulse } from "@mobile-ui";
import { SurveillanceState, useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { useMobileMachineWard } from "@mobile-apparatus";

export const RecChip: FC<MobileRouteStoryProps> = ({
    gearId,
    translationKey,
    playerOperator,
}) => {
    const { chronoLens } = useMobileMachineWard();
    const [surveillanceState] = useSubjectState(chronoLens.surveillanceState$);
    const opacity = useOpacityPulse("blinking");

    const [
        stopRecordingLabel,
    ] = useMultipleTranslations([
        { n: gearId, t: translationKey.StopRecording },
    ]);

    if (surveillanceState === SurveillanceState.Stopped) {
        return null;
    }

    return (
        <Animated.View style={{ opacity }}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={stopRecordingLabel}
                onPress={() => playerOperator.onStop()}
            >
                <Chip
                    variant="fill"
                    size="sm"
                    color={playerOperator.getBlinkingColor(surveillanceState)}
                    tooltip={stopRecordingLabel}
                >
                    REC
                </Chip>
            </Pressable>
        </Animated.View>
    );
};
