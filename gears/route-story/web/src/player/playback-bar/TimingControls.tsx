import { FC } from "react";
import { Divider } from "@web-ui";
import { WebRouteStoryProps } from "../../model";
import { RecordingTiming } from "./RecordingTiming";

export const TimingControls: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "animatrix" | "displayedImageCount$"> & { compact: boolean; speedHint?: string }> = ({
    gearId,
    translationKey,
    speedHint,
    animatrix,
    displayedImageCount$,
    compact,
}) => {
    return (
        <>
            <Divider
                color="tertiary"
                orientation={compact ? "horizontal" : "vertical"}
                mr={compact ? undefined : "xs"}
                aria-hidden="true"
            />
            <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$, speedHint }} />
        </>
    );
};
