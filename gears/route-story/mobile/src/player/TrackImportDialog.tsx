import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Dialog, Radio, Text } from "@mobile-ui";
import { TrackImportDialogProps, useTrackImportDialog } from "@the-dead-planet/machine-ward-gears-route-story-common";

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

export const TrackImportDialog: FC<TrackImportDialogProps> = (props) => {
    const {
        canStitch, selectedChoice, selectChoice,
        header, cancelLabel, stitchLabel, replaceLabel, applyLabel, stitchHint, replaceHint, unavailableHint,
        cancel, apply,
    } = useTrackImportDialog(props);

    return (
        <Dialog
            header={header}
            closeText={cancelLabel}
            onClose={cancel}
            save={{ saveText: applyLabel, onSave: apply }}
        >
            <View accessibilityRole="radiogroup" accessibilityLabel={header}>
                <Radio corners="square" checked={selectedChoice === 'stitch'} disabled={!canStitch} onChange={() => selectChoice('stitch')}>
                    {stitchLabel}
                </Radio>
                <Radio corners="square" checked={selectedChoice === 'replace'} onChange={() => selectChoice('replace')}>
                    {replaceLabel}
                </Radio>
            </View>
            {!canStitch && <Text>{unavailableHint}</Text>}
            <View style={styles.trackExplanation}>
                {canStitch && (
                    <Text
                        style={[styles.trackExplanationLine, selectedChoice === 'replace' && styles.hiddenTrackExplanation]}
                        accessibilityElementsHidden={selectedChoice === 'replace'}
                        importantForAccessibility={selectedChoice === 'replace' ? 'no-hide-descendants' : 'auto'}
                    >
                        {stitchHint}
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
