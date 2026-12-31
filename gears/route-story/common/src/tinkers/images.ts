import { themeSizes } from '@thedeadplanet/machine-ward-ui-common/src/design-system/theme/tinkers';
import type { ImageMarkerShape, ImageMarkerSize } from '../model';

export const THUMBNAIL_IMAGE_SIZE = 50;
export const imageMarkerSizeScale: Record<ImageMarkerSize, number> = { small: 0.8, medium: 1, large: 1.2 };
const hexagonHeightRatio = Math.sqrt(3) / 2;

export const getImageMarkerShapePath = (shape: ImageMarkerShape, size = 100, inset = 0): string => {
    const start = inset;
    const end = inset + size;
    const middle = inset + size / 2;
    if (shape === 'circle') {
        return `M${start} ${middle} a${size / 2} ${size / 2} 0 1 0 ${size} 0 a${size / 2} ${size / 2} 0 1 0 -${size} 0Z`;
    }
    if (shape === 'square') {
        return `M${start} ${start} H${end} V${end} H${start}Z`;
    }
    const left = inset + size / 4;
    const right = inset + size * 3 / 4;
    const halfHeight = size / 2 * hexagonHeightRatio;
    return `M${start} ${middle} L${left} ${middle - halfHeight} H${right} L${end} ${middle} L${right} ${middle + halfHeight} H${left}Z`;
};

export const getImageMarkerEdgeDistance = (x: number, y: number, radius: number, shape: ImageMarkerShape): number => {
    if (shape === 'circle') {
        return radius - Math.hypot(x, y);
    }
    if (shape === 'square') {
        return radius - Math.max(Math.abs(x), Math.abs(y));
    }
    return Math.min(
        radius * hexagonHeightRatio - Math.abs(y),
        (radius - Math.abs(x)) * hexagonHeightRatio - Math.abs(y) / 2,
    );
};

export const isInsideImageMarker = (x: number, y: number, radius: number, shape: ImageMarkerShape = 'circle'): boolean =>
    getImageMarkerEdgeDistance(x, y, radius, shape) >= 0;
export const FULL_SIZE_IMAGE_SIZE = 800;
export const MAP_THUMBNAIL_SIZE = 3 * THUMBNAIL_IMAGE_SIZE;
export const MAP_IMAGE_ANCHOR_SOURCE_SIDE = 4;
// A regular hexagon's side is half its tip-to-tip span.
export const MAP_IMAGE_ANCHOR_SIDE = themeSizes.spatialPoint.xs.default / 2;
export const MAP_IMAGE_ANCHOR_GAP = 4;
export const MAP_IMAGE_MARKER_OFFSET_Y = -(THUMBNAIL_IMAGE_SIZE / 2 + 2 + MAP_IMAGE_ANCHOR_GAP + MAP_IMAGE_ANCHOR_SIDE);
export const MAP_IMAGE_COUNT_BADGE_OFFSET: [number, number] = [20, -20];

export const getMapImageThumbnailOffsetY = (groupSize: number | undefined, scale = 1, offsetY = MAP_IMAGE_MARKER_OFFSET_Y, sizeScale = 1): number =>
    offsetY - (offsetY === 0 ? 0 : (sizeScale * (groupSize === 1 ? scale : 1) - 1) * THUMBNAIL_IMAGE_SIZE / 2);

export const getImageIconSize = (
    imageSize: number,
    desiredSize: number,
): number => {
    return 1 / (imageSize / desiredSize);
};

export const MAP_IMAGE_GROUP_RADIUS = THUMBNAIL_IMAGE_SIZE;
export const MAP_IMAGE_GROUP_SLOT_COUNT = 6;
export const MAP_IMAGE_MARKER_OUTLINE_WIDTH = 2;
export const MAP_IMAGE_GROUP_PAGE_SIZE = MAP_IMAGE_GROUP_SLOT_COUNT - 1;
export const MAP_IMAGE_GROUP_UNSELECTED_SCALE = 0.9;
export const MAP_IMAGE_GROUP_SELECTED_SCALE = 1.1;
export const MAP_IMAGE_GROUP_RING_RADIUS =
    (THUMBNAIL_IMAGE_SIZE + 8) /
    (2 * Math.sin(Math.PI / MAP_IMAGE_GROUP_SLOT_COUNT));
export const IMAGE_GROUP_MAX_ROUTE_DISTANCE_METERS = 100;
export const SLIDER_IMAGE_GROUP_RADIUS = 12;

export const formatImageMarkerCount = (count: number): string => count > 9 ? "9+" : String(count);

export const canGroupImageRouteDistances = (
    candidateDistanceMeters: number,
    memberDistanceMeters: number,
): boolean =>
    Math.abs(candidateDistanceMeters - memberDistanceMeters) <=
    IMAGE_GROUP_MAX_ROUTE_DISTANCE_METERS;

export interface ImageMarkerPosition<T> {
    item: T;
    x: number;
    y: number;
}

/** Groups against a fixed anchor, so chains of nearby images cannot swallow a whole route. */
export function groupImageMarkers<T>(
    positions: ImageMarkerPosition<T>[],
    radius: number,
    canGroup: (candidate: T, member: T) => boolean = () => true,
): ImageMarkerPosition<T>[][] {
    const groups: ImageMarkerPosition<T>[][] = [];
    for (const position of positions) {
        const group = groups.find(
            (members) =>
                Math.hypot(position.x - members[0].x, position.y - members[0].y) < radius &&
                members.every(({ item }) => canGroup(position.item, item)),
        );
        if (group) {
            group.push(position);
        } else {
            groups.push([position]);
        }
    }
    return groups;
}

export function getSliderImageMarkers<
    T extends { id: number; distanceFraction?: number },
>(
    images: T[],
    getPercent: (distanceFraction: number) => number,
    width: number,
    totalDistanceMeters: number,
    selectedImageId: number | null,
) {
    const positions = images.flatMap((image) =>
        image.distanceFraction === undefined
            ? []
            : [
                  {
                      item: image,
                      x: (getPercent(image.distanceFraction) * width) / 100,
                      y: 0,
                  },
              ],
    );
    return groupImageMarkers(
        positions,
        width > 0 ? SLIDER_IMAGE_GROUP_RADIUS : 0,
        (candidate, member) =>
            canGroupImageRouteDistances(candidate.distanceFraction! * totalDistanceMeters, member.distanceFraction! * totalDistanceMeters),
    ).map((group) => {
        const lead = group.find(({ item }) => item.id === selectedImageId) ?? group[0];
        return {
            image: lead.item,
            percent: getPercent(lead.item.distanceFraction!),
            imageIds: group.map(({ item }) => item.id),
        };
    });
}
