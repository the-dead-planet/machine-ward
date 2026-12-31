import { themeSizes } from "../../design-system";
import { diamondDefaults } from "./tinkers";

interface DiamondLayer {
    part: "border" | "surface" | "separator";
    points: string;
    strokeWidth?: number;
}

const diamond = (radius: number) => `0,${-radius} ${radius},0 0,${radius} ${-radius},0`;

/**
 * Keep the anchor fixed when the point grows or gains a selection frame.
 */
export const getDiamondGeometry = (size = diamondDefaults.size, state = diamondDefaults.state) => {
    const widths = themeSizes.spatialPoint[size];
    const dimension = themeSizes.spatialPoint.lg.selected;
    const framed = state === "selected" || state === "dragging";
    const width = framed ? widths.selected : state === "hovered" ? widths.hovered : widths.default;
    const extent = width / 2;
    const viewBox = `${-extent} ${-extent} ${width} ${width}`;
    const layers: DiamondLayer[] = [];

    if (state === "insertion") {
        const points = diamond(extent - 1.5);
        layers.push({ part: "border", points, strokeWidth: 3 / Math.SQRT2 });
        layers.push({ part: "surface", points, strokeWidth: 1.5 / Math.SQRT2 });
    } else if (state === "disabled") {
        layers.push({ part: "border", points: diamond(extent) });
        layers.push({ part: "surface", points: diamond(extent - 1) });
    } else {
        layers.push({ part: "border", points: diamond(extent) });

        if (framed) {
            layers.push({ part: "surface", points: diamond(extent - 1) });
        }

        const inner = extent - (framed ? 3 : 1);

        layers.push({ part: "separator", points: diamond(inner) });
        layers.push({ part: "surface", points: diamond(inner - (state === "dragging" ? 0.5 : 1)) });
    }

    return { dimension, viewBox, scale: width / dimension, layers };
};
