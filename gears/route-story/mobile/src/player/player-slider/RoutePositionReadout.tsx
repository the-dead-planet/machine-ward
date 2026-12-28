import { FC } from "react";
import { formatRoutePositionReadout, RoutePositionReadoutValues } from "@thedeadplanet/machine-ward-gears-route-story-common";
import { Caption } from "@mobile-ui";
import { FontType } from "@ui";

export const RoutePositionReadout: FC<{ values: RoutePositionReadoutValues }> = ({ values }) => (
    <Caption fontType={FontType.Numeric} color="tertiary" tabular nowrap>
        {formatRoutePositionReadout(values)}
    </Caption>
);
