import { FC } from "react";
import { ROUTE_READOUT_SEPARATOR } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Caption } from "@mobile-ui";
import { FontType } from "@ui";

export const RecordingPositionLabel: FC<{ recordingPosition: string; percentage: string }> = ({ recordingPosition, percentage }) => (
    <Caption fontType={FontType.Numeric} color="tertiary" tabular nowrap>
        {`${recordingPosition}${ROUTE_READOUT_SEPARATOR}${percentage}`}
    </Caption>
);
