import { expect } from "chai";
import { Cartomancer, ChronoLens, GearApparatus, SurveillanceState, ToolsStation, Translatron } from "@apparatus";
import { BehaviorSubject } from "rxjs";
import { TestRouteStoryGear } from "./test-route-story-gear";

const setupPresets = () => {
    const cartomancer = new Cartomancer<unknown>();
    const toolsStation = new ToolsStation<unknown>();
    const surveillanceState$ = new BehaviorSubject(SurveillanceState.Stopped);
    const gear = new TestRouteStoryGear({
        cartomancer,
        chronoLens: { surveillanceState$ },
        toolsStation,
        translatron: new Translatron(),
    } as GearApparatus<unknown, ChronoLens>);
    return { cartomancer, toolsStation, surveillanceState$, gear };
};

it("applies and detects a playback preset independently of map and layer styling", () => {
    const { cartomancer, toolsStation, gear } = setupPresets();
    gear.progressMs$.next(500);
    gear.state$.next({ ...gear.state$.value, markerLayerVisibility: false });
    gear.animatrix.controls$.next({
        ...gear.animatrix.controls$.value,
        easeDuration: 100,
        routePlaybackDuration: 42000,
        displayImageDuration: 7000,
        playbackPacing: 'timeline',
    });
    cartomancer.selectedStyle$.next({ id: 'osm' });
    const styling = gear.state$.value;
    let selected: 'classic' | 'fixed' | undefined;
    const subscription = gear.playbackPresets.selected$.subscribe((preset) => { selected = preset; });

    try {
        gear.playbackPresets.apply('classic');
        expect(gear.animatrix.controls$.value).to.include({
            cameraPitch: 60,
            routePlaybackDuration: 42000,
            displayImageDuration: 7000,
            playbackPacing: 'timeline',
            easeDuration: 200,
        });
        expect(cartomancer.selectedStyle$.value.id).to.equal('osm');
        expect(gear.state$.value).to.deep.equal(styling);
        expect(gear.progressMs$.value).to.equal(500);
        gear.state$.next({ ...gear.state$.value, imageMarkerStyle: { shape: 'hexagon', size: 'medium' } });
        cartomancer.selectedStyle$.next({ id: 'open-free-map-dark' });
        expect(selected).to.equal('classic');
        gear.animatrix.controls$.next({ ...gear.animatrix.controls$.value, cameraPitch: 14 });
        expect(selected).to.be.undefined;
        const beforeFixed = gear.animatrix.controls$.value;
        gear.playbackPresets.apply('fixed');
        expect(selected).to.equal('fixed');
        expect(gear.animatrix.controls$.value).to.deep.equal({ ...beforeFixed, followCurrentPointPosition: false, followCurrentPointBearing: false });
    } finally {
        subscription.unsubscribe();
        gear.cleanup();
        toolsStation.cleanUp();
    }
});

it("keeps playback controls unchanged until the recording is stopped", () => {
    const { toolsStation, surveillanceState$, gear } = setupPresets();
    const { playbackPresets } = gear.getProps();
    let disabled: boolean | undefined;
    const subscription = playbackPresets.disabled$.subscribe((value) => { disabled = value; });
    try {
        const controls = gear.animatrix.controls$.value;
        for (const state of [SurveillanceState.InProgress, SurveillanceState.Paused]) {
            surveillanceState$.next(state);
            expect(disabled).to.equal(true);
            playbackPresets.apply('classic');
            expect(gear.animatrix.controls$.value).to.deep.equal(controls);
        }
        surveillanceState$.next(SurveillanceState.Stopped);
        expect(disabled).to.equal(false);
        playbackPresets.apply('classic');
        expect(gear.animatrix.controls$.value.cameraPitch).to.equal(60);
    } finally {
        subscription.unsubscribe();
        gear.cleanup();
        toolsStation.cleanUp();
    }
});
