


import { describe } from "mocha";
import { expect } from "chai";
import { AnimationControlsType, Animatrix } from "../src";

describe("Route story gear", () => {
    describe("Animatrix", () => {
        describe("Animation controls", () => {
            it("should throw if followCurrentPoint incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ followCurrentPoint: false })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ followCurrentPoint: "" } as unknown as AnimationControlsType)).to.throw("Follow current point should be of type boolean");
            });
            it("should throw if playbackPacing incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ playbackPacing: 'distance' })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ playbackPacing: 'invalid' as 'timeline' })).to.throw("Playback pacing should be timeline or distance");
            });
            it("should throw if autoRotate incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ autoRotate: false })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ autoRotate: "" } as unknown as AnimationControlsType)).to.throw("Auto rotate should be of type boolean");
            });
            it("should throw if cameraAngle incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraAngle: 90 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraAngle: 2000000 } as unknown as AnimationControlsType)).to.throw("Camera angle should be within range [0, 360]");
                expect(() => Animatrix.validateAnimationControls({ cameraAngle: "" } as unknown as AnimationControlsType)).to.throw("Camera angle should be of type number");
            });
            it("should throw if cameraRoll incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraRoll: 90 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraRoll: 2000000 } as unknown as AnimationControlsType)).to.throw("Camera roll should be within range [0, 360]");
                expect(() => Animatrix.validateAnimationControls({ cameraRoll: "" } as unknown as AnimationControlsType)).to.throw("Camera roll should be of type number");
            });
            it("should throw if camera tilt incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraTilt: 20 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraTilt: 200 } as unknown as AnimationControlsType)).to.throw("Pitch should be within range [0, 85]");
                expect(() => Animatrix.validateAnimationControls({ cameraTilt: "" } as unknown as AnimationControlsType)).to.throw("Pitch should be of type number");
            });
            it("should throw if camera zoom incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraZoom: 13 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraZoom: 200 } as unknown as AnimationControlsType)).to.throw("Zoom should be within range [0, 20]");
                expect(() => Animatrix.validateAnimationControls({ cameraZoom: "" } as unknown as AnimationControlsType)).to.throw("Zoom should be of type number");
            });
            it("should throw if displayImageDuration incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ displayImageDuration: 4500 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ displayImageDuration: 2000000 } as unknown as AnimationControlsType)).to.throw("Image pause duration should be within range [1000, 10000]");
                expect(() => Animatrix.validateAnimationControls({ displayImageDuration: 0 })).to.throw("Image pause duration should be within range [1000, 10000]");
                expect(() => Animatrix.validateAnimationControls({ displayImageDuration: "" } as unknown as AnimationControlsType)).to.throw("Image pause duration should be of type number");
            });
            it("should throw if routePlaybackDuration incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ routePlaybackDuration: 15000 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ routePlaybackDuration: 2000000 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ routePlaybackDuration: 1000 })).to.throw("Route animation duration should be within range [3000, Infinity]");
                expect(() => Animatrix.validateAnimationControls({ routePlaybackDuration: "" } as unknown as AnimationControlsType)).to.throw("Route animation duration should be of type number");
            });
            it("should throw if easeDuration incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ easeDuration: 200 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ easeDuration: 1234 } as unknown as AnimationControlsType)).to.throw("Ease duration should be within range [0, 1000]");
                expect(() => Animatrix.validateAnimationControls({ easeDuration: -10 } as unknown as AnimationControlsType)).to.throw("Ease duration should be within range [0, 1000]");
                expect(() => Animatrix.validateAnimationControls({ easeDuration: "" } as unknown as AnimationControlsType)).to.throw("Ease duration should be of type number");
            });
        });
        it("defaults stored playback pacing to distance", () => {
            const animatrix = new Animatrix();

            expect(animatrix.cleanUpAnimationControls({}).playbackPacing).to.equal('distance');
            expect(animatrix.cleanUpAnimationControls({ playbackPacing: 'timeline' }).playbackPacing).to.equal('timeline');
        });
        it("raises saved durations below the new minimums", () => {
            const animatrix = new Animatrix();
            expect(animatrix.cleanUpAnimationControls({ displayImageDuration: 0, routePlaybackDuration: 1000 }))
                .to.include({ displayImageDuration: 1000, routePlaybackDuration: 3000 });
            expect(animatrix.cleanUpAnimationControls({ displayImageDuration: 1500, routePlaybackDuration: 3456 }))
                .to.include({ displayImageDuration: 1500, routePlaybackDuration: 3456 });
        });
        it("bounds restored durations and replaces invalid values with defaults", () => {
            const animatrix = new Animatrix();
            expect(animatrix.cleanUpAnimationControls({ displayImageDuration: 20_000, routePlaybackDuration: '3000' }))
                .to.include({ displayImageDuration: 10_000, routePlaybackDuration: Animatrix.defaultControls.routePlaybackDuration });
        });
    });
});
