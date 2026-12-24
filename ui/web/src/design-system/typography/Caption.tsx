import { ComponentProps, FC } from "react";
import { CaptionProps, captionSizeSpecifications } from "@ui";
import { Text } from "./Text";

export const Caption: FC<Omit<ComponentProps<typeof Text>, "usage" | "as"> & CaptionProps> = ({ size, style, ...props }) => (
    <Text
        {...props}
        usage="caption"
        as="span"
        style={size ? {
            fontSize: captionSizeSpecifications[size].fontSize,
            lineHeight: `${captionSizeSpecifications[size].lineHeight}px`,
            ...style,
        } : style}
    />
);
