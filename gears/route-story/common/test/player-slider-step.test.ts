import { expect } from "chai";
import { it } from "mocha";
import { BehaviorSubject } from "rxjs";
import { Cartomancer, ChronoLens, GearApparatus, ToolsStation } from "@apparatus";
import { createFeature, GeoJson } from "@tinker-chest";
import { getRouteGeometryData } from "../src/tinkers/source-layers";
import { getPlayerSliderStep } from "../src/tinkers/player";
import { TestRouteStoryGear } from "./test-route-story-gear";

it("steps the player by one meter or one second in milliseconds", () => {
    expect(getPlayerSliderStep("distance")).to.equal(1);
    expect(getPlayerSliderStep("timeline")).to.equal(1000);
});

it("seeks by meters in distance mode and by milliseconds in timeline mode", () => {
    const gear = new TestRouteStoryGear({
        cartomancer: new Cartomancer<unknown>(),
        toolsStation: new ToolsStation<unknown>(),
        chronoLens: { isPlaying$: new BehaviorSubject(false) },
    } as GearApparatus<unknown, ChronoLens>);
    const geojson: GeoJson = {
        type: 'FeatureCollection',
        features: [
            createFeature([0, 0], { id: 0, time: '1970-01-01T00:00:00Z' }),
            createFeature([1, 0], { id: 1, time: '1970-01-01T00:00:01Z' }),
        ],
    };
    const geometry = getRouteGeometryData(geojson);
    gear.data$.next({ geojson });
    gear.routeGeometryData$.next(geometry);
    gear.routeTimes$.next({
        startTime: geojson.features[0].properties.time,
        endTime: geojson.features[1].properties.time,
        startTimeEpoch: 0,
        endTimeEpoch: 1000,
        duration: 1000,
    });

    const { playerOperator } = gear.getProps();
    playerOperator.seekSlider(geometry.totalDistanceMeters / 2);
    expect(gear.progressMs$.value).to.be.closeTo(500, 1);
    gear.animatrix.controls$.next({ ...gear.animatrix.controls$.value, playbackPacing: 'timeline' });
    playerOperator.seekSlider(300);
    expect(gear.progressMs$.value).to.equal(300);
});
