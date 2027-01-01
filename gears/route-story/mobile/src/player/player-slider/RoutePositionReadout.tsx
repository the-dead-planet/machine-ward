import { FC } from "react";
import { formatRoutePositionReadout, RoutePositionReadoutValues } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { Readout } from "@mobile-ui";

export const RoutePositionReadout: FC<{ values: RoutePositionReadoutValues }> = ({ values }) => (
    <Readout numeric color="tertiary" nowrap>
        {formatRoutePositionReadout(values)}
    </Readout>
);
