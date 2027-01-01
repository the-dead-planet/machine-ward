import type { ComponentProps, FC } from "react";
import { ReadoutProps, resolveReadoutTypography } from "@ui";
import { Text } from "./Text";

type Props = Omit<ComponentProps<typeof Text>, "usage"> & ReadoutProps;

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
