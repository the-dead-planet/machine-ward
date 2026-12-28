import type * as maplibregl from "maplibre-gl";
import { PlayerOperator } from "@thedeadplanet/machine-ward-gears-route-story-common/src/player-operator";
import { WebChronoLens } from "@web-apparatus";
import { WebMarkerImageData } from "./images/image-parser";
import { RouteStoryProps } from "@thedeadplanet/machine-ward-gears-route-story-common";

export type WebPlayerOperator = PlayerOperator<maplibregl.Map, WebChronoLens, File, WebMarkerImageData>;
export type WebRouteStoryProps = RouteStoryProps<maplibregl.Map, WebChronoLens, File, WebMarkerImageData>;
