import { ChronoLens } from "@apparatus";
import { RouteStoryFile, RouteStoryGear } from "../src";

export class TestRouteStoryGear extends RouteStoryGear<unknown, ChronoLens, RouteStoryFile, unknown> {
    public fitBounds = () => {};
    public fileToText = async () => "";
    public readImage = async () => {};
    public onCleanupStory = async () => {};
    public topBarChipComponent = () => null;
    public routeUploadComponent = () => null;
    public layerStylingComponent = () => null;
    public cameraComponent = () => null;
    public playerComponent = () => null;
    public routeLayerComponent = () => null;
    public imagesLayerComponent = () => null;
}
