import { FC } from "react";
import { CaptionProps, captionSizeSpecifications } from "@ui";
import { Text, TextProps } from "./Text";

export const Caption: FC<Omit<TextProps, "usage"> & CaptionProps> = ({ size, style, ...props }) => (
    <Text {...props} usage="caption" style={[size && captionSizeSpecifications[size], style]} />
);
