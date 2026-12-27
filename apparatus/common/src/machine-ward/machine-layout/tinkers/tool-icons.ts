import { SizeVariant, Theme, themeSizes } from "@ui";

export const toolIconValueSizes: Record<SizeVariant, SizeVariant> = {
    xs: 'xs',
    sm: 'xs',
    md: 'sm',
    lg: 'md',
};

export const isCompactToolLayout = (windowWidth: number) => windowWidth < Theme.breakpointThresholds.xs;

export const getSideToolIconLayout = (placement: 'left' | 'right', windowWidth: number) => {
    const compact = isCompactToolLayout(windowWidth);
    const regularSize = placement === 'left' ? 'lg' : 'md';
    const size: SizeVariant = compact ? 'md' : regularSize;
    const regularHeight = themeSizes.control[regularSize].height;
    const height = themeSizes.control[size].height;

    return { size, height, regularHeight, scale: height / regularHeight };
};

export const getToolbarTuningGeometry = (
    hexagonHeight: number,
    rowGap: number,
    secondIconInset: number,
    columnOffset: number,
    borderWidth: number,
) => {
    const rootThree = Math.sqrt(3);
    const width = hexagonHeight / (2 * rootThree);
    const height = hexagonHeight / 4;
    const diagonalGap = (rootThree * columnOffset + secondIconInset) / 2 - hexagonHeight;
    // Hexagon strokes straddle the outline; the button border sits inside it.
    const gap = Math.max(0, Math.min(rowGap, diagonalGap) - borderWidth / 2);
    const farEdge = secondIconInset - gap;

    return {
        width,
        height,
        inset: farEdge - height / 2,
        // Keep the slanted edge one perpendicular gap from the first hexagon.
        offset: (hexagonHeight / 2 - farEdge - 2 * gap) / rootThree - width / 4,
    };
};
