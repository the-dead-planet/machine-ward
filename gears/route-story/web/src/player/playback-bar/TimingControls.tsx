import { FC } from "react";
import { Divider } from "@web-ui";
import { useSubjectState } from "@tinker-chest";
import { usePlaybackSpeed } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { useWebMachineWard } from "@web-apparatus";
import { WebRouteStoryProps } from "../../model";
import { RecordingTiming } from "./RecordingTiming";

export const TimingControls: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey" | "data$" | "routeTimes$" | "animatrix" | "displayedImageCount$"> & { compact: boolean }> = ({
    gearId,
    translationKey,
    data$,
    routeTimes$,
    animatrix,
    displayedImageCount$,
    compact,
}) => {
    const [{ geojson }] = useSubjectState(data$);
    const { cartomancer } = useWebMachineWard();
    const speed = usePlaybackSpeed(animatrix, data$, routeTimes$, cartomancer.zoom$);
    const stackFooter = !!geojson && compact;

    if (!geojson) {
        return null;
    }

    return (
        <>
            <Divider
                color="tertiary"
                orientation={stackFooter ? "horizontal" : "vertical"}
                mr={stackFooter ? undefined : "xs"}
                aria-hidden="true"
            />
            <RecordingTiming {...{ gearId, translationKey, animatrix, displayedImageCount$ }} speedHint={speed?.hint} />
        </>
    );
};
