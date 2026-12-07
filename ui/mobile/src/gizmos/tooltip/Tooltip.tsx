import { FC } from "react";
import type { ViewInstance } from "react-native";
import { ErrorBoundary, TooltipProps } from "@ui";
import { TooltipContent } from "./TooltipContent";

export const Tooltip: FC<TooltipProps<ViewInstance>> = (props) => (
    <ErrorBoundary>
        <TooltipContent {...props} />
    </ErrorBoundary>
);
