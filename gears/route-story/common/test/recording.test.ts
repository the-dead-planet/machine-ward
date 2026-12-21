import { expect } from "chai";
import { it } from "mocha";
import { Cartomancer, ChronoLens, GearApparatus, Individuator, SignaliumBureau, SurveillanceState, ToolsStation } from "@apparatus";
import { TestRouteStoryGear } from "./test-route-story-gear";

class TestRecorder extends ChronoLens {
    public fileType = "mp4";
    public startRecording = async () => {};
    public stopRecording = async () => {};
    public download = async () => {};
    public destroyRecording = () => {};
}

it("clears the recording chip, border and playback when the recorder stops itself", () => {
    const chronoLens: ChronoLens = new TestRecorder(new Individuator(false));
    const cartomancer = new Cartomancer<unknown>();
    const toolsStation = new ToolsStation<unknown>();
    const gear = new TestRouteStoryGear({ chronoLens, cartomancer, toolsStation } as GearApparatus<unknown, ChronoLens>);
    chronoLens.setUpSurveillance(new SignaliumBureau(), new AbortController().signal);
    try {
        const { playerOperator } = gear.getProps();
        playerOperator.onStart();
        expect(toolsStation.topBarTools$.value.has(gear.recTopBarToolId)).to.equal(true);
        expect(cartomancer.blinkingState$.value).not.to.equal(null);
        chronoLens.surveillanceState$.next(SurveillanceState.Stopped);
        expect(chronoLens.isPlaying$.value).to.equal(false);
        expect(cartomancer.blinkingState$.value).to.equal(null);
        expect(toolsStation.topBarTools$.value.has(gear.recTopBarToolId)).to.equal(false);
    } finally {
        chronoLens.clearSurveillance();
    }
});
