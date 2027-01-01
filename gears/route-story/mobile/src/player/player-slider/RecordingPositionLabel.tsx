import { FC } from "react";
import { ROUTE_READOUT_SEPARATOR } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { Readout } from "@mobile-ui";

export const RecordingPositionLabel: FC<{ recordingPosition: string; percentage: string }> = ({ recordingPosition, percentage }) => (
    <Readout numeric color="tertiary" nowrap>
        {`${recordingPosition}${ROUTE_READOUT_SEPARATOR}${percentage}`}
    </Readout>
);
