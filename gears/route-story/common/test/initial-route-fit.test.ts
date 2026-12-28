import { expect } from "chai";
import { Cartomancer, ChronoLens, GearApparatus, ToolsStation, Translatron } from "@apparatus";
import { BehaviorSubject } from "rxjs";
import { TestRouteStoryGear } from "./test-route-story-gear";

it("fits the latest route once, after the map style, camera and player layout are ready", () => {
    const cartomancer = new Cartomancer<unknown>();
    const toolsStation = new ToolsStation<unknown>();
    const ready = new BehaviorSubject(false);
    const fits: (GeoJSON.BBox | undefined)[] = [];
    class TestGear extends TestRouteStoryGear {
        protected override cameraReady$() {
            return ready;
        }
        public startInitialFit() {
            return this.fitInitialRoute();
        }
    }
    const gear = new TestGear({ cartomancer, toolsStation, translatron: new Translatron() } as GearApparatus<unknown, ChronoLens>);
    gear.fitBoundsHandler = (_map, bounds) => { fits.push(bounds); };
    cartomancer.map = {};
    toolsStation.activeBottomPanelToolId$.next("player");
    gear.data$.next({ boundingBox: [1, 2, 3, 4] });
    const fit = gear.startInitialFit();
    cartomancer.isStyleLoaded$.next(true);
    ready.next(true);
    expect(fits).to.be.empty;
    gear.data$.next({ boundingBox: [5, 6, 7, 8] });
    toolsStation.setToolbarHeight("bottomPanel", 100);
    expect(fits).to.deep.equal([[5, 6, 7, 8]]);
    expect(fit.closed).to.equal(true);
});
