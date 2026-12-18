import { FC } from "react";
import { formatRoutePositionReadout, RoutePositionReadoutValues } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { FontType } from "@ui";
import { Caption } from "@web-ui";

export const RoutePositionReadout: FC<{ values: RoutePositionReadoutValues; className?: string }> = ({ values, className }) => (
    <Caption fontType={FontType.Numeric} color="tertiary" tabular nowrap className={className}>
        {formatRoutePositionReadout(values)}
    </Caption>
);
