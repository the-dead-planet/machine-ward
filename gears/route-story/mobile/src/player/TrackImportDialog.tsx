import { FC, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useMultipleTranslations } from "@apparatus";
import { Dialog, Radio, Text } from "@mobile-ui";
import { MobileRouteStoryProps } from "../model";

const styles = StyleSheet.create({
    trackExplanation: {
        flexDirection: 'row',
    },
    trackExplanationLine: {
        width: '100%',
    },
    overlappingTrackExplanation: {
        marginStart: '-100%',
    },
    hiddenTrackExplanation: {
        opacity: 0,
    },
});

type TrackChoice = 'stitch' | 'replace';
type Props = Pick<MobileRouteStoryProps, 'gearId' | 'translationKey'> & {
    incomingFirst?: boolean;
    onResolve: (choice: TrackChoice | 'cancel') => void;
};

export const TrackImportDialog: FC<Props> = ({ gearId, translationKey, incomingFirst, onResolve }) => {
    const [trackChoice, setTrackChoice] = useState<TrackChoice>('stitch');
    const canStitch = incomingFirst !== undefined;
    const selectedChoice = canStitch ? trackChoice : 'replace';
    const [combine, cancel, stitch, replace, apply, before, after, replaceHint, unavailable] = useMultipleTranslations([
        translationKey.CombineTracks, translationKey.Cancel, translationKey.StitchTracks,
        translationKey.ReplaceTrack, translationKey.ApplyTrackImport,
        translationKey.StitchBefore, translationKey.StitchAfter, translationKey.ReplaceTrackHint, translationKey.StitchUnavailable,
    ].map((t) => ({ n: gearId, t })));

    return (
        <Dialog
            header={combine}
            closeText={cancel}
            onClose={() => onResolve('cancel')}
            save={{ saveText: apply, onSave: () => onResolve(selectedChoice) }}
        >
            <View accessibilityRole="radiogroup" accessibilityLabel={combine}>
                <Radio corners="square" checked={selectedChoice === 'stitch'} disabled={!canStitch} onChange={() => setTrackChoice('stitch')}>
                    {stitch}
                </Radio>
                <Radio corners="square" checked={selectedChoice === 'replace'} onChange={() => setTrackChoice('replace')}>
                    {replace}
                </Radio>
            </View>
            {!canStitch && <Text>{unavailable}</Text>}
            <View style={styles.trackExplanation}>
                {canStitch && (
                    <Text
                        style={[styles.trackExplanationLine, selectedChoice === 'replace' && styles.hiddenTrackExplanation]}
                        accessibilityElementsHidden={selectedChoice === 'replace'}
                        importantForAccessibility={selectedChoice === 'replace' ? 'no-hide-descendants' : 'auto'}
                    >
                        {incomingFirst ? before : after}
                    </Text>
                )}
                <Text
                    style={[
                        styles.trackExplanationLine,
                        canStitch && styles.overlappingTrackExplanation,
                        selectedChoice === 'stitch' && styles.hiddenTrackExplanation,
                    ]}
                    accessibilityElementsHidden={selectedChoice === 'stitch'}
                    importantForAccessibility={selectedChoice === 'stitch' ? 'no-hide-descendants' : 'auto'}
                >
                    {replaceHint}
                </Text>
            </View>
        </Dialog>
    );
};
