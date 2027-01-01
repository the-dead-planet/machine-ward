import { FC } from "react";
import { formatRoutePositionReadout, RoutePositionReadoutValues } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { Readout } from "@web-ui";

export const RoutePositionReadout: FC<{ values: RoutePositionReadoutValues; className?: string }> = ({ values, className }) => (
    <Readout numeric color="tertiary" nowrap className={className}>
        {formatRoutePositionReadout(values)}
    </Readout>
);
