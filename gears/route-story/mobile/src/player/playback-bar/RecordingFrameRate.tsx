import { FC } from "react";
import { useTranslation } from "@apparatus";
import { useMobileMachineWard } from "@mobile-apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { Dropdown } from "@mobile-ui";
import { DEFAULT_PRESETS_DISABLED, PLAYBACK_CONTROL_SIZE, recordingFrameRateOptions } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { MobileRouteStoryProps } from "../../model";

const options = recordingFrameRateOptions.map(({ value, label }) => ({ value, label: String(label) }));

export const RecordingFrameRate: FC<Pick<MobileRouteStoryProps, "gearId" | "translationKey" | "playbackPresets">> = ({
    gearId, translationKey, playbackPresets,
}) => {
    const { chronoLens } = useMobileMachineWard();
    const [frameRate, setFrameRate] = useSubjectState(chronoLens.fps$);
    const disabled = useObservableState(playbackPresets.disabled$, DEFAULT_PRESETS_DISABLED);
    const label = useTranslation({ n: gearId, t: translationKey.RecordingFrameRate });

    return (
        <Dropdown
            accessibilityLabel={label}
            value={frameRate}
            onChange={setFrameRate}
            disabled={disabled}
            color="tertiary"
            variant="outline"
            size={PLAYBACK_CONTROL_SIZE}
            options={options}
            fitTriggerToOptions
        />
    );
};
