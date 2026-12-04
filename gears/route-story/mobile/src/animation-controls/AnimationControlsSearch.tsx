import { FC } from "react";
import { useMultipleTranslations } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import { TextInput } from "@mobile-ui";
import type { ColorVariant } from "@ui";
import { MobileRouteStoryProps } from "../model";

export const AnimationControlsSearch: FC<Pick<MobileRouteStoryProps, "animatrix"> & { color: ColorVariant }> = ({
    animatrix,
    color,
}) => {
    const [searchQuery, setSearchQuery] = useSubjectState(animatrix.searchQuery$);

    const [
        searchLabel,
    ] = useMultipleTranslations([
        { n: animatrix.namespace, t: animatrix.translationKey.Search },
    ]);

    return (
        <TextInput
            color={color}
            // id="animation-controls-search"
            variant="fill-inverse"
            value={searchQuery}
            onChange={setSearchQuery}
            // placeholder={searchLabel}
            aria-label={searchLabel}
            size="sm"
        // className={styles['search']}
        />
    );
};
