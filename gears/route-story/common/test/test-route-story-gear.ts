import { ChronoLens } from "@apparatus";
import { RouteStoryFile, RouteStoryGear } from "../src";

export class TestRouteStoryGear extends RouteStoryGear<unknown, ChronoLens, RouteStoryFile, unknown> {
    public restoreDraft = () => this.restoreManualRoute();
    public fitBounds = () => {};
    public fileToText = async () => "";
    public readImage: RouteStoryGear<unknown, ChronoLens, RouteStoryFile, unknown>['readImage'] = async () => {};
    public onCleanupStory = async () => {};
    public topBarChipComponent = () => null;
    public layerStylingComponent = () => null;
    public cameraComponent = () => null;
    public playerComponent = () => null;
    public playerHeaderComponent = () => null;
    public routeLayerComponent = () => null;
    public imagesLayerComponent = () => null;
}
