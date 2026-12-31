import type { ColorVariant, SizeVariant } from "../../design-system";

export type DiamondState = "default" | "hovered" | "selected" | "dragging" | "insertion" | "disabled";

export interface DiamondProps {
    size?: SizeVariant;
    color?: ColorVariant;
    state?: DiamondState;
}
