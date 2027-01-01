import { type FC, type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Marker, type LngLatLike, type Map, type MarkerOptions } from "maplibre-gl";

interface Props {
    map: Map;
    point: LngLatLike;
    children: ReactNode;
    className?: string;
    anchor?: MarkerOptions["anchor"];
}

export const MapAnchor: FC<Props> = ({
    map,
    point,
    children,
    className,
    anchor,
}) => {
    const [element] = useState(() => document.createElement("div"));
    const [marker] = useState(() => new Marker({ element, className, anchor }));

    useEffect(() => {
        marker.setLngLat(point);
    }, [marker, point]);

    useEffect(() => {
        marker.addTo(map);
        return () => { marker.remove(); };
    }, [map, marker]);

    return createPortal(children, element);
};
