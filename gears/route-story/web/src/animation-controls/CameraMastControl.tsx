import { FC } from "react";
import type { Map } from "maplibre-gl";
import { TopToolsProps } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { WebRouteStoryProps } from "../model";
import { CameraMast } from "./CameraMast";
import styles from "./camera-mast.module.css";

export const CameraMastControl: FC<TopToolsProps<Map> & WebRouteStoryProps> = (props) => {
    const { data$ } = props;
    const [{ geojson }] = useSubjectState(data$);
    
    return geojson ? (
        <div className={styles.anchor}>
            <CameraMast {...props} />
        </div>
    ) : null;
};
