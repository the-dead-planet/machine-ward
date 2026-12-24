import { FC } from "react";
import { FrameRate, useTranslation } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { useObservableState, useSubjectState } from "@tinker-chest";
import { Dropdown } from "@web-ui";
import {
    DEFAULT_PRESETS_DISABLED,
    PLAYBACK_CONTROL_SIZE,
    recordingFrameRateOptions,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "../../model";

export const RecordingFrameRate: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "playbackPresets">> = ({
    gearId, translationKey, playbackPresets,
}) => {
    const { chronoLens } = useWebMachineWard();
    const [frameRate, setFrameRate] = useSubjectState(chronoLens.fps$);
    const disabled = useObservableState(playbackPresets.disabled$, DEFAULT_PRESETS_DISABLED);
    const label = useTranslation({ n: gearId, t: translationKey.RecordingFrameRate });

    return (
        <Dropdown<FrameRate>
            ariaLabel={label}
            value={frameRate}
            disabled={disabled}
            color="tertiary"
            variant="outline"
            size={PLAYBACK_CONTROL_SIZE}
            options={recordingFrameRateOptions}
            onChange={setFrameRate}
        />
    );
};
