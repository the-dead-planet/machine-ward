import type { ComponentProps } from "react";
import { ReadoutProps, resolveReadoutTypography } from "@ui";
import { Text } from "./Text";

type Props = Omit<ComponentProps<typeof Text>, "usage"> & ReadoutProps;

export const Readout = ({ numeric, fontType, tabular, ...props }: Props) => (
    <Text
        {...props}
        {...resolveReadoutTypography({ numeric, fontType, tabular })}
        usage="readout"
    />
);
