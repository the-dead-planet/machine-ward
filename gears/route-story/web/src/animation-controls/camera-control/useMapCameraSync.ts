import { useEffect } from "react";
import type { Map, MapEventType } from "maplibre-gl";
import type { Animatrix } from "@thedeadplanet/machine-ward-gears-route-story-common";

export const useMapCameraSync = (map: Map, animatrix: Animatrix, cameraTrackingEnabled: boolean) => {
    useEffect(() => {
        if (cameraTrackingEnabled) {
            return;
        }

        const { cameraBearing, cameraPitch } = animatrix.controls$.value;
        map.jumpTo({ bearing: cameraBearing, pitch: cameraPitch }, { cameraSource: "mast" });
        const preview = (event: MapEventType["move"]) => {
            // MapLibre's automatic snap to north has no originalEvent.
            if ("cameraSource" in event && event.cameraSource !== "navigation") {
                return;
            }
            animatrix.previewMapCamera(event.type === "rotate" ? { bearing: map.getBearing() } : { pitch: map.getPitch() });
        };
        
        map.on("rotate", preview);
        map.on("pitch", preview);
        map.on("moveend", animatrix.commitMapCamera);

        return () => {
            map.off("rotate", preview);
            map.off("pitch", preview);
            map.off("moveend", animatrix.commitMapCamera);
            animatrix.cameraPreview$.next(null);
        };
    }, [map, animatrix, cameraTrackingEnabled]);
};
