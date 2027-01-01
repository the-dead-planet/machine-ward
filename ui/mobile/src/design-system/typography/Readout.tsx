import { ReadoutProps, resolveReadoutTypography } from "@ui";
import { Text, TextProps } from "./Text";

type Props = Omit<TextProps, "usage"> & ReadoutProps;

export const Readout = ({ numeric, fontType, tabular, ...props }: Props) => (
    <Text
        {...props}
        {...resolveReadoutTypography({ numeric, fontType, tabular })}
        usage="readout"
    />
);
