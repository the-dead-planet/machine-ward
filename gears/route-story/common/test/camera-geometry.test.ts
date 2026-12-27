import { expect } from "chai";
import { describe, it } from "mocha";
import {
    bearingCenter,
    cameraDepth,
    cameraHalfLength,
    getCameraGuideAngle,
    getEdgeOnDragDelta,
    getCameraGuide,
    getCameraGuidePoint,
    getDialCenter,
    guideCenter,
    projectCameraPoint,
    rotateCameraPoint,
} from "../src/animatrix/tinkers/camera-geometry";
import { getRouteFitPadding } from "../src/animatrix/tinkers/route-fit";

const zero = { cameraBearing: 0, cameraPitch: 0, cameraRoll: 0 };
const pose = { cameraBearing: 55, cameraPitch: 42, cameraRoll: 215 };
const axes = ["cameraBearing", "cameraPitch", "cameraRoll"] as const;

describe("Camera gimbal geometry", () => {
    it("keeps the near corners inside the toolbars when tilted", () => {
        const padding = { top: 60, right: 100, bottom: 120, left: 50 };
        expect(getRouteFitPadding(padding, 800, 600, 0, 60)).to.deep.equal(padding);
        for (const pitch of [30, 60, 80]) {
            const fit = getRouteFitPadding(padding, 800, 600, pitch, 60);
            const focalLength = 300 / Math.tan(Math.PI / 6);
            const depth = focalLength - (300 - fit.bottom) * Math.sin(pitch * Math.PI / 180);
            expect((400 - fit.right) * focalLength / depth).to.be.closeTo(300, 0.001);
            expect((400 - fit.left) * focalLength / depth).to.be.closeTo(350, 0.001);
        }
    });
    it("looks straight down at zero with north upper left and east upper right", () => {
        const forward = rotateCameraPoint([0, 0, -1], zero);
        const lens = projectCameraPoint(forward);
        expect(cameraDepth(forward)).to.be.lessThan(0);
        expect(lens.x).to.equal(0);
        expect(lens.y).to.be.greaterThan(0);
        const bearing = getCameraGuide("cameraBearing", zero);
        const roll = getCameraGuide("cameraRoll", zero);
        expect(bearingCenter.y).to.be.closeTo(guideCenter.y + lens.y * cameraHalfLength, 1e-10);
        for (const direction of ["u", "v"] as const) {
            const outer = bearing[direction];
            expect(roll[direction].x).to.be.closeTo(outer.x * 6 / 31, 1e-12);
            expect(roll[direction].y).to.be.closeTo(outer.y * 6 / 31, 1e-12);
            expect(outer.y).to.be.lessThan(0);
            expect(outer.x < 0).to.equal(direction === "u");
        }
    });

    it("keeps the pitch arc and roll dial on the projected rear axis, even edge-on", () => {
        for (const values of [zero, pose, { ...zero, cameraBearing: 45, cameraPitch: 80 }]) {
            const forward = projectCameraPoint(rotateCameraPoint([0, 0, -1], values));
            const pitch = getCameraGuidePoint(getCameraGuide("cameraPitch", values), values.cameraPitch);
            const rear = getDialCenter(pitch);
            const roll = getCameraGuidePoint(getCameraGuide("cameraRoll", values), values.cameraRoll);
            const north = projectCameraPoint(rotateCameraPoint([0, 6, 0], values));
            expect(pitch.x * forward.y - pitch.y * forward.x).to.be.closeTo(0, 1e-10);
            expect(pitch.x * forward.x + pitch.y * forward.y).to.be.lessThan(0);
            for (const coordinate of ["x", "y"] as const) {
                expect(rear[coordinate]).to.be.closeTo(guideCenter[coordinate] - (cameraHalfLength + 0.125) * forward[coordinate], 1e-10);
                expect(roll[coordinate]).to.be.closeTo(north[coordinate], 1e-10);
            }
        }
    });

    it("keeps the roll rim inside the bearing ring with room for its diamond", () => {
        const bearing = getCameraGuide("cameraBearing", zero);
        const innerLimit = 0.6 * Math.hypot(bearing.u.x, bearing.v.x) - 4 - 1.5;
        let furthest = 0;
        for (let cameraBearing = 0; cameraBearing < 360; cameraBearing += 5) {
            const pitch = getCameraGuide("cameraPitch", { ...zero, cameraBearing });
            for (let cameraPitch = 0; cameraPitch <= 80; cameraPitch += 2) {
                const center = getDialCenter(getCameraGuidePoint(pitch, cameraPitch));
                const roll = getCameraGuide("cameraRoll", { ...zero, cameraBearing, cameraPitch });
                for (let angle = 0; angle < 360; angle += 10) {
                    const rim = getCameraGuidePoint(roll, angle);
                    furthest = Math.max(furthest, Math.hypot(center.x + rim.x - bearingCenter.x, center.y + rim.y - bearingCenter.y));
                }
            }
        }
        expect(furthest).to.be.lessThan(innerLimit);
    });

    it("keeps the active ring fixed and recovers its handle motion", () => {
        for (const axis of axes) {
            const guide = getCameraGuide(axis, pose);
            const angle = pose[axis];
            for (const delta of [-25, 30]) {
                const next = { ...pose, [axis]: pose[axis] + delta };
                expect(getCameraGuide(axis, next)).to.deep.equal(guide);
                const to = getCameraGuidePoint(guide, angle + delta);
                expect((getCameraGuideAngle(guide, to)! + 360) % 360).to.be.closeTo(angle + delta, 1e-10);
            }
        }
    });

    it("inverts a projected ring across the angle seam in either direction", () => {
        const guide = getCameraGuide("cameraBearing", zero);
        const before = getCameraGuidePoint(guide, 359);
        const after = getCameraGuidePoint(guide, 1);
        expect(getCameraGuideAngle(guide, before)).to.be.closeTo(-1, 1e-10);
        expect(getCameraGuideAngle(guide, { x: 0, y: 0 })).to.equal(undefined);
        expect(getCameraGuideAngle(guide, after)).to.be.closeTo(1, 1e-10);
    });

    it("uses stable linear dragging for edge-on rings, including their turning points", () => {
        const guide = { u: { x: 20, y: 0 }, v: { x: 0, y: 0 } };
        const first = getEdgeOnDragDelta(guide, { x: 0, y: 0 }, { x: -10, y: 0 }, 90);
        const second = getEdgeOnDragDelta(guide, { x: -10, y: 0 }, { x: -20, y: 0 }, 90);
        expect(first).to.be.closeTo(90 / Math.PI, 1e-10);
        expect(second).to.be.closeTo(first, 1e-10);
        expect(getEdgeOnDragDelta(guide, { x: 20, y: 0 }, { x: 20, y: 10 }, 0)).to.be.closeTo(first, 1e-10);
    });

    it("projects a full pitch circle with one fixed shaft length at every bearing", () => {
        for (const cameraBearing of [0, 45, 87, 135, 225, 315]) {
            const guide = getCameraGuide("cameraPitch", { ...zero, cameraBearing });
            for (let cameraPitch = 0; cameraPitch <= 360; cameraPitch += 5) {
                const tip = projectCameraPoint(rotateCameraPoint([0, 0, 54], { ...zero, cameraBearing, cameraPitch }));
                const point = getCameraGuidePoint(guide, cameraPitch);
                expect(point.x).to.be.closeTo(tip.x, 1e-10);
                expect(point.y).to.be.closeTo(tip.y, 1e-10);
            }
        }
    });
});
