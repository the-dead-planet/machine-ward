import type { FC } from "react";
import { ReadoutProps, resolveReadoutTypography } from "@ui";
import { Text, TextProps } from "./Text";

type Props = Omit<TextProps, "usage"> & ReadoutProps;

export const Readout: FC<Props> = ({
    numeric,
    fontType,
    tabular,
    ...props
}) => (
    <Text
        {...props}
        {...resolveReadoutTypography({ numeric, fontType, tabular })}
        usage="readout"
    />
);
