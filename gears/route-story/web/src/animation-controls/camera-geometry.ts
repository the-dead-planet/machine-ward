import type { CameraAxis } from "./tinkers";

export type CameraPoint = readonly [number, number, number];
export interface ProjectedPoint {
    x: number;
    y: number;
}
export interface ProjectedCameraGuide {
    u: ProjectedPoint;
    v: ProjectedPoint;
}

export const guideCenter = { x: 72, y: 72 };
export const cameraGuideViewBox = "12 12 120 100";

const radians = Math.PI / 180;
// Leave room for the 6-unit handle at the widest point of the projected circle.
const pitchRadius = 54;
const bearingRadius = 31;
const dialRadius = 6;
export const compassLabelRadius = (compact: boolean) => compact ? 50 : 45;
export const cameraScale = 0.75;
export const cameraHalfLength = 7.7 * cameraScale;

export const rotateCameraPoint = ([x, y, z]: CameraPoint, values: Record<CameraAxis, number>): CameraPoint => {
    const bearing = -values.cameraBearing * radians;
    const pitch = values.cameraPitch * radians;
    const roll = -values.cameraRoll * radians;
    const across = x * Math.cos(roll) - y * Math.sin(roll);
    const along = x * Math.sin(roll) + y * Math.cos(roll);
    const ground = along * Math.cos(pitch) - z * Math.sin(pitch);
    return [
        across * Math.cos(bearing) - ground * Math.sin(bearing),
        across * Math.sin(bearing) + ground * Math.cos(bearing),
        along * Math.sin(pitch) + z * Math.cos(pitch),
    ];
};

export const projectCameraPoint = ([x, y, z]: CameraPoint): ProjectedPoint => {
    return {
        x: (x - y) * Math.SQRT1_2,
        y: -0.6 * (x + y) * Math.SQRT1_2 - 0.8 * z,
    };
};

// Depth along the same viewing direction as the projection, increasing toward the viewer.
export const cameraDepth = ([x, y, z]: CameraPoint) => 0.6 * z - 0.8 * (x + y) * Math.SQRT1_2;

const lensOffset = projectCameraPoint([0, 0, -cameraHalfLength]).y;
export const bearingCenter = { x: guideCenter.x, y: guideCenter.y + lensOffset };

const dialDistance = cameraHalfLength + 0.125;
export const getDialCenter = (tip: ProjectedPoint) => ({
    x: guideCenter.x + tip.x * dialDistance / pitchRadius,
    y: guideCenter.y + tip.y * dialDistance / pitchRadius,
});

// Each Euler ring inherits only the rotations preceding it in MapLibre's Z-X-Z transform.
export const getCameraGuide = (axis: CameraAxis, values: Record<CameraAxis, number>): ProjectedCameraGuide => {
    const radius = axis === "cameraBearing" ? bearingRadius : axis === "cameraPitch" ? pitchRadius : dialRadius;
    const frame = {
        cameraBearing: axis === "cameraBearing" ? 0 : values.cameraBearing,
        cameraPitch: axis === "cameraRoll" ? values.cameraPitch : 0,
        cameraRoll: 0,
    };
    const u: CameraPoint = axis === "cameraPitch" ? [0, 0, radius] : [0, radius, 0];
    const v: CameraPoint = axis === "cameraPitch" ? [0, -radius, 0] : [radius, 0, 0];
    return {
        u: projectCameraPoint(rotateCameraPoint(u, frame)),
        v: projectCameraPoint(rotateCameraPoint(v, frame)),
    };
};

export const getCameraGuidePoint = (guide: ProjectedCameraGuide, degrees: number, scale = 1): ProjectedPoint => {
    const angle = degrees * radians;
    return {
        x: (guide.u.x * Math.cos(angle) + guide.v.x * Math.sin(angle)) * scale,
        y: (guide.u.y * Math.cos(angle) + guide.v.y * Math.sin(angle)) * scale,
    };
};

export const getCameraGuidePath = (guide: ProjectedCameraGuide, [min, max]: readonly [number, number]) => {
    const segments = Math.max(1, Math.ceil((max - min) / 5));
    const path = Array.from({ length: segments + 1 }, (_, index) => {
        const { x, y } = getCameraGuidePoint(guide, min + (max - min) * index / segments);
        return `${index === 0 ? "M" : "L"} ${x},${y}`;
    }).join(" ");
    return max - min === 360 ? `${path} Z` : path;
};

// Project a 4-unit annulus with mild perspective, centered on the existing guide ellipse.
const perspective = 0.075;
const bearingEdge = (degrees: number, radius: number) => {
    const angle = degrees * radians;
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);
    const depth = 1 - perspective * y / bearingRadius;
    return `${x * Math.sqrt(1 - perspective ** 2) / depth},${0.6 * (y - perspective * bearingRadius) / depth}`;
};

export const bearingDashes = Array.from({ length: 36 }, (_, index) => {
    const start = index * 10 - 3.5;
    const end = index * 10 + 3.5;
    const outer = bearingRadius + 2;
    const inner = bearingRadius - 2;
    return `M${bearingEdge(start, outer)}L${bearingEdge(end, outer)}L${bearingEdge(end, inner)}L${bearingEdge(start, inner)}Z`;
}).join("");

export const getCameraGuideAngle = ({ u, v }: ProjectedCameraGuide, point: ProjectedPoint) => {
    const determinant = u.x * v.y - u.y * v.x;
    if (Math.abs(determinant) < 1e-8 || Math.hypot(point.x, point.y) < 0.5) {
        return undefined;
    }
    return Math.atan2(
        (u.x * point.y - u.y * point.x) / determinant,
        (point.x * v.y - point.y * v.x) / determinant,
    ) / radians;
};

export const getEdgeOnDragDelta = (
    guide: ProjectedCameraGuide,
    from: ProjectedPoint,
    to: ProjectedPoint,
    initialValue: number,
) => {
    const { u, v } = guide;
    const radius = Math.max(Math.hypot(u.x, u.y), Math.hypot(v.x, v.y));
    if (radius === 0 || Math.abs(u.x * v.y - u.y * v.x) >= 1e-8) {
        return 0;
    }
    // An edge-on ring has no invertible screen ellipse, so use a fixed tangent for this drag.
    const angle = initialValue * radians;
    const tangent = {
        x: -u.x * Math.sin(angle) + v.x * Math.cos(angle),
        y: -u.y * Math.sin(angle) + v.y * Math.cos(angle),
    };
    const dominant = Math.hypot(u.x, u.y) >= Math.hypot(v.x, v.y) ? u : v;
    const direction = Math.hypot(tangent.x, tangent.y) > radius * 0.05
        ? tangent
        : { x: -dominant.y, y: dominant.x };
    return ((to.x - from.x) * direction.x + (to.y - from.y) * direction.y)
        / Math.hypot(direction.x, direction.y) / radius / radians;
};
