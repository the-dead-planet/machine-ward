import type { FC } from "react";
import { Button, RadioButtonGroup } from "@web-ui";
import { type MapEditToolbarControls, useMapEditToolbar } from "@apparatus";
import styles from "./map-editing.module.css";

interface Props {
    editor: MapEditToolbarControls;
}

export const MapEditToolbar: FC<Props> = ({ editor }) => {
    const { tool, toolLabel, toolOptions, selectTool, actions } = useMapEditToolbar(editor);

    if (tool === null) {
        return null;
    }

    return (
        <div className={styles.toolbar}>
            <RadioButtonGroup
                ariaLabel={toolLabel}
                value={tool}
                options={toolOptions}
                onChange={selectTool}
                size="md"
                color="secondary"
                variant="fill-inverse"
                iconOnly
                tooltipPlacement="bottom"
            />
            {actions.map(({ key, icon, label, variant, color, disabled, invoke }) => (
                <Button
                    key={key}
                    size="md"
                    icon={icon}
                    color={color}
                    variant={variant}
                    aria-label={label}
                    tooltip={label}
                    tooltipPlacement="bottom"
                    disabled={disabled}
                    onClick={invoke}
                />
            ))}
        </div>
    );
};
