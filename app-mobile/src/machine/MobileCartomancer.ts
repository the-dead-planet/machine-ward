import { Cartomancer } from "@apparatus";
import type { MobileMap } from "@mobile-apparatus";
import { MapEditor } from "./map-editing/MapEditor";
import { MapEditToolbar } from "./map-editing/MapEditToolbar";

export class MobileCartomancer extends Cartomancer<MobileMap> {
    public constructor() {
        super({
            overlay: MapEditor,
            toolbar: MapEditToolbar,
        });
    }
}
