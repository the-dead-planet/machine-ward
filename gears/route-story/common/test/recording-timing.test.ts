import { expect } from "chai";
import { Animatrix } from "../src/animatrix";
import { estimateRecordingTiming, indexRecordingImages } from "../src/player/player-slider/recording-timing";

describe("estimated recording timing", () => {
    it("counts assigned pauses in route order and ignores the dragged image's former pause", () => {
        const images = indexRecordingImages([
            { id: 1, distanceFraction: 1 },
            { id: 2, distanceFraction: 0.25 },
            { id: 3 },
            { id: 4, distanceFraction: 0.5 },
            { id: 5, distanceFraction: 0.5 },
        ]);
        const controls = Animatrix.defaultControls;
        expect(estimateRecordingTiming(controls, images, 50, 0.5)).to.deep.equal({
            recordingPosition: "00:00:18",
            estimate: "00:00:42",
        });
        expect(estimateRecordingTiming(controls, images, 75, 0.75, { draggedImageId: 2 }).recordingPosition).to.equal("00:00:29");
        expect(estimateRecordingTiming(controls, images, 100, 1, { atEnd: true }).recordingPosition).to.equal("00:00:42");
    });
});
