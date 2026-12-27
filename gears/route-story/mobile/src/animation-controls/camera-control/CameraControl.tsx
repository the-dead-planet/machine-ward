import { FC } from "react";
import { TopToolsProps } from "@apparatus";
import { MobileMap } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import { MobileRouteStoryProps } from "../../model";
import { CameraMast } from "./CameraMast";

export const CameraControl: FC<TopToolsProps<MobileMap> & MobileRouteStoryProps> = (props) => {
    const [{ geojson }] = useSubjectState(props.data$);
    return geojson ? <CameraMast {...props} /> : null;
};
