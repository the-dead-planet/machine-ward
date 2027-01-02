import type { Map } from "maplibre-gl";
import { Cartomancer } from "@apparatus";
import { MapEditor } from "./map-editing/MapEditor";
import { MapEditToolbar } from "./map-editing/MapEditToolbar";

export class WebCartomancer extends Cartomancer<Map> {
    public constructor() {
        super({ overlay: MapEditor, toolbar: MapEditToolbar });
    }
}
