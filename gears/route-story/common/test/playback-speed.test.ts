import { expect } from "chai";
import { getPlaybackSpeed } from "../src/animatrix/hooks/useRecordingTiming";

describe("playback speed", () => {
    it("doubles projected pixel speed for each zoom level", () => {
        expect(getPlaybackSpeed('distance', 2_000, 6_000, 0.25, 0)).to.equal(64);
        expect(getPlaybackSpeed('distance', 2_000, 6_000, 0.25, 1)).to.equal(128);
    });

    it("uses the recorded-to-playback time ratio for timeline pacing", () => {
        expect(getPlaybackSpeed('timeline', 2_000, 6_000, 0.25, 10)).to.equal(3);
    });
});
