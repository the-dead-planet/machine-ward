import { FC } from "react";
import { PlayerSliderReadoutProps, usePlayerSliderReadout } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { RoutePlaybackReadout } from "./RoutePlaybackReadout";

export const PlayerSliderLabels: FC<PlayerSliderReadoutProps> = (props) => {
    const values = usePlayerSliderReadout(props);
    return <RoutePlaybackReadout {...values} />;
};
