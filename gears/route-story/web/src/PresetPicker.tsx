import { FC } from "react";
import { useTranslate } from "@apparatus";
import { ColorVariant } from "@ui";
import { Dropdown } from "@web-ui";
import { Preset, routeStoryPresetIds, routeStoryPresets } from "@the-dead-planet/machine-ward-gears-route-story-common";
import { WebRouteStoryProps } from "./model";
import styles from "./preset-picker.module.css";

export const PresetPicker: FC<Pick<WebRouteStoryProps, "gearId" | "translationKey"> & {
    preset?: Preset;
    disabled: boolean;
    color: ColorVariant;
    applyPreset: (preset: Preset) => void;
}> = ({
    gearId, translationKey, preset, disabled, color, applyPreset,
}) => {
    const translate = useTranslate();

    return (
        <Dropdown<Preset | undefined>
            className={styles.picker}
            ariaLabel={translate({ n: gearId, t: translationKey.PlaybackPreset })}
            value={preset}
            disabled={disabled}
            color={color}
            popoverClassName={styles.options}
            placeholder={translate({ n: gearId, t: translationKey.CustomPreset })}
            options={routeStoryPresetIds.map((value) => ({ value, label: translate({ n: gearId, t: routeStoryPresets[value].label }) }))}
            onChange={(value) => {
                if (value) {
                    applyPreset(value);
                }
            }}
        />
    );
};
