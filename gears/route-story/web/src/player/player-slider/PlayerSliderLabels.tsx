import { FC } from "react";
import { PlayerSliderReadoutProps, usePlayerSliderReadout } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { PlayerPositionReadout } from "./PlayerPositionReadout";

export const PlayerSliderLabels: FC<PlayerSliderReadoutProps> = (props) => {
    const values = usePlayerSliderReadout(props);
    return <PlayerPositionReadout {...values} />;
};
