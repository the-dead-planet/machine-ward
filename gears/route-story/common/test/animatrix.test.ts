


import { describe } from "mocha";
import { expect } from "chai";
import { AnimationControlsType, Animatrix } from "../src";

describe("Route story gear", () => {
    describe("Animatrix", () => {
        describe("Animation controls", () => {
            it("migrates saved camera flags without overriding the new settings", () => {
                const animatrix = new Animatrix();
                const legacy = { followCurrentPointPosition: false, followCurrentPointBearing: false };
                const migrated = animatrix.cleanUpAnimationControls(legacy);

                expect(migrated).to.include({ cameraTrackingEnabled: false, rotateCameraWithRoute: false });
                expect(migrated).not.to.have.property("followCurrentPointPosition");
                expect(migrated).not.to.have.property("followCurrentPointBearing");
                expect(animatrix.cleanUpAnimationControls({ ...legacy, cameraTrackingEnabled: true, rotateCameraWithRoute: true }))
                    .to.include({ cameraTrackingEnabled: true, rotateCameraWithRoute: true });
            });

            it("restores tracking flags only from booleans", () => {
                const animatrix = new Animatrix();
                expect(animatrix.cleanUpAnimationControls({ cameraTrackingEnabled: "false", rotateCameraWithRoute: 0 }))
                    .to.include({ cameraTrackingEnabled: true, rotateCameraWithRoute: true });
                expect(animatrix.cleanUpAnimationControls({ cameraTrackingEnabled: false, rotateCameraWithRoute: false }))
                    .to.include({ cameraTrackingEnabled: false, rotateCameraWithRoute: false });
            });

            it("previews the mast during playback and commits once even when the map fires moveend", () => {
                const animatrix = new Animatrix();
                const saved: number[] = [];
                const subscription = animatrix.controls$.subscribe(({ cameraPitch }) => saved.push(cameraPitch));
                animatrix.beginMastDrag();
                animatrix.updateMast("cameraPitch", 12);
                animatrix.commitMapCamera();
                animatrix.updateMast("cameraPitch", 45);
                expect(animatrix.liveControls.cameraPitch).to.equal(45);
                expect(saved).to.deep.equal([0]);
                animatrix.endMastDrag();
                animatrix.endMastDrag();
                expect(saved).to.deep.equal([0, 45]);
                subscription.unsubscribe();
            });

            it("only saves manual map orientation when tracking is off and the gesture ends", () => {
                const animatrix = new Animatrix();
                const original = animatrix.controls$.value;
                animatrix.previewMapCamera({ bearing: -10, pitch: 32 });
                expect(animatrix.cameraPreview$.value).to.equal(null);
                animatrix.commitMapCamera();
                expect(animatrix.controls$.value).to.equal(original);
                const free = { ...original, cameraTrackingEnabled: false };
                animatrix.controls$.next(free);
                animatrix.previewMapCamera({ bearing: -10, pitch: 32 });
                expect(animatrix.controls$.value).to.equal(free);
                expect(animatrix.cameraPreview$.value).to.deep.equal({ cameraBearing: 350, cameraPitch: 32 });
                animatrix.commitMapCamera();
                expect(animatrix.controls$.value).to.deep.equal({ ...free, cameraBearing: 350, cameraPitch: 32 });
                expect(animatrix.cameraPreview$.value).to.equal(null);
            });
            it("should throw if cameraTrackingEnabled incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraTrackingEnabled: false })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraTrackingEnabled: "" } as unknown as AnimationControlsType)).to.throw("Camera tracking should be of type boolean");
            });
            it("should throw if playbackPacing incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ playbackPacing: 'distance' })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ playbackPacing: 'invalid' as 'timeline' })).to.throw("Playback pacing should be timeline or distance");
            });
            it("should throw if rotateCameraWithRoute incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ rotateCameraWithRoute: false })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ rotateCameraWithRoute: "" } as unknown as AnimationControlsType)).to.throw("Rotate camera with route should be of type boolean");
            });
            it("should throw if cameraBearing incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraBearing: 90 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraBearing: 2000000 } as unknown as AnimationControlsType)).to.throw("Bearing should be within range [0, 360]");
                expect(() => Animatrix.validateAnimationControls({ cameraBearing: "" } as unknown as AnimationControlsType)).to.throw("Bearing should be of type number");
            });
            it("should throw if cameraRoll incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraRoll: 90 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraRoll: 2000000 } as unknown as AnimationControlsType)).to.throw("Camera roll should be within range [0, 360]");
                expect(() => Animatrix.validateAnimationControls({ cameraRoll: "" } as unknown as AnimationControlsType)).to.throw("Camera roll should be of type number");
            });
            it("should throw if camera tilt incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraPitch: 20 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraPitch: 61 })).to.throw("Pitch should be within range [0, 60]");
                expect(() => Animatrix.validateAnimationControls({ cameraPitch: "" } as unknown as AnimationControlsType)).to.throw("Pitch should be of type number");
            });
            it("should throw if camera zoom incorrect", () => {
                expect(() => Animatrix.validateAnimationControls({ cameraZoom: 13 })).to.not.throw();
                expect(() => Animatrix.validateAnimationControls({ cameraZoom: 19 })).to.throw("Zoom should be within range [0, 18]");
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
        it("preserves a visible roll dial and hides it for old or invalid preferences", () => {
            const animatrix = new Animatrix();
            expect(animatrix.cleanUpAnimationControls({ showRollDial: true, cameraRoll: 35 })).to.include({ showRollDial: true, cameraRoll: 35 });
            expect(animatrix.cleanUpAnimationControls({}).showRollDial).to.equal(false);
            expect(animatrix.cleanUpAnimationControls({ showRollDial: "true" }).showRollDial).to.equal(false);
        });
        it("clamps old pitch settings and restores malformed zoom and roll", () => {
            expect(new Animatrix().cleanUpAnimationControls({ cameraZoom: 19.9 })).to.include({ cameraZoom: 18 });
            expect(new Animatrix().cleanUpAnimationControls({ cameraZoom: 15.4 })).to.include({ cameraZoom: 15.5 });
            expect(new Animatrix().cleanUpAnimationControls({ cameraTilt: 85, cameraZoom: null, cameraRoll: "15" })).to.include({
                cameraPitch: 60,
                cameraZoom: Animatrix.defaultControls.cameraZoom,
                cameraRoll: Animatrix.defaultControls.cameraRoll,
            });
        });
        it("defaults stored playback pacing to distance", () => {
            const animatrix = new Animatrix();

            expect(animatrix.cleanUpAnimationControls({}).playbackPacing).to.equal('distance');
            expect(animatrix.cleanUpAnimationControls({ playbackPacing: 'timeline' }).playbackPacing).to.equal('timeline');
        });
        it("restores old camera angle and tilt without keeping the old field names", () => {
            const animatrix = new Animatrix();
            const legacy = { cameraAngle: 275, cameraTilt: 18 };

            expect(animatrix.cleanUpAnimationControls(legacy)).to.include({ cameraBearing: 275, cameraPitch: 18 })
                .and.not.have.any.keys("cameraAngle", "cameraTilt");
            expect(animatrix.cleanUpAnimationControls({ ...legacy, cameraBearing: 0, cameraPitch: 0 }))
                .to.include({ cameraBearing: 0, cameraPitch: 0 });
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
