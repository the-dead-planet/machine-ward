interface RoutePadding {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

export const getRouteFitPadding = (
    padding: RoutePadding, width: number, height: number, pitch: number, verticalFieldOfView: number,
): RoutePadding => {
    const nearEdge = height / 2 - padding.bottom;
    if (!pitch || nearEdge <= 0 || padding.top >= height / 2) {
        return padding;
    }

    // Reserve room for perspective magnification at the nearest edge of the tilted ground plane.
    const focalLength = height / (2 * Math.tan(verticalFieldOfView * Math.PI / 360));
    const scale = 1 / (1 + nearEdge * Math.sin(pitch * Math.PI / 180) / focalLength);
    const inset = (edge: number, extent: number) => edge + Math.max(0, extent / 2 - edge) * (1 - scale);
    
    return {
        top: inset(padding.top, height),
        right: inset(padding.right, width),
        bottom: inset(padding.bottom, height),
        left: inset(padding.left, width),
    };
};
