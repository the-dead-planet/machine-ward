import { FC, useRef } from "react";
import classNames from "classnames";
import { useMultipleTranslations } from "@apparatus";
import {
    RouteStoryTranslationKey,
    SliderMarkerReadoutProps,
    useSliderMarkerReadout,
} from "@the-dead-planet/machine-ward-gears-route-story-common";
import { Icons } from "@ui";
import { Button } from "@web-ui";
import { SliderMarkerReadout } from "./SliderMarkerReadout";
import styles from "./slider-markers.module.css";

interface Props extends SliderMarkerReadoutProps {
    gearId: string;
    translationKey: typeof RouteStoryTranslationKey;
}

export const DraggedSliderMarker: FC<Props> = ({ gearId, translationKey, ...props }) => {
    const anchorRef = useRef<HTMLDivElement>(null);
    const preview = useSliderMarkerReadout(props);
    const [label] = useMultipleTranslations([{ n: gearId, t: translationKey.PanToImage }]);

    if (!preview) {
        return null;
    }

    return (
        <div
            ref={anchorRef}
            aria-hidden="true"
            inert
            className={classNames(styles["image-marker-container"], styles["drag-marker"])}
            style={{ left: `${preview.position}%` }}
        >
            <SliderMarkerReadout anchorRef={anchorRef} preview={preview} dragging />
            <Button icon={Icons.NounProject.Target} size="xs" color="tertiary" aria-label={label} tabIndex={-1} className={styles["pan-to-icon"]} />
            <span className={classNames(styles["image-marker"], styles["drag-marker"], styles["highlight"])} />
        </div>
    );
};
