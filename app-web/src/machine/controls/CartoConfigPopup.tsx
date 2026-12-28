import type * as maplibregl from "maplibre-gl";
import { FC, RefObject, useState } from "react";
import { Checkbox, ColorInput, Dropdown, NumberInput, Popup, restoreFocus, Tabstrip, Text, TextArea, TextInput } from "@web-ui";
import { Cartomancer, MapLayout, ToolIcon, ToolPopupProps, useTranslate } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { useSubjectState } from "@tinker-chest";
import styles from './controls.module.css';

export const CartoConfigPopup: FC<ToolPopupProps<maplibregl.Map> & { toolIcon: ToolIcon<maplibregl.Map> }> = ({
    toolIcon,
    onClose,
}) => {
    const { cartomancer, namespace, translationKey } = useWebMachineWard();
    const translate = useTranslate();
    const t = (key: string) => translate({ n: cartomancer.namespace, t: key });
    const [anchor] = useSubjectState(toolIcon.anchorRef$);
    const [tab, setTab] = useState("style");
    const title = t(cartomancer.translationKey.CartoConfig);
    const styleLabel = t(cartomancer.translationKey.Style);
    const [selectedStyle, setSelectedStyle] = useSubjectState(cartomancer.selectedStyle$)
    const [mapLayout, setMapLayout] = useSubjectState(cartomancer.mapLayout$);

    const handleMapStyleChange = (value: string) => {
        const id = value as keyof typeof Cartomancer.styles;
        
        if (id in Cartomancer.styles) {
            setSelectedStyle({ id });
        }
    }

    const styleSelection = (
        <div className={styles['map-style-selection']}>
            <Text as="span" usage="caption" id="map-style-label">
                {styleLabel}
            </Text>
            <Dropdown
                value={selectedStyle.id}
                labelledBy="map-style-label"
                options={Object.entries(Cartomancer.styles).map(([id, option]) => ({ value: id, label: option.label }))}
                onChange={handleMapStyleChange}
            />
        </div>
    );

    const layoutControls = (
        <div className={styles["section"]}>
            <Checkbox
                id="map-size"
                checked={mapLayout.size.type === 'full-screen'}
                onChange={() => setMapLayout((prev): MapLayout => ({
                    ...prev, size: {
                        ...prev.size,
                        type: prev.size.type === 'full-screen'
                            ? 'manual'
                            : 'full-screen'
                    }
                }))}
            >
                {t(cartomancer.translationKey.FullScreen)}
            </Checkbox>
            <div />
            <NumberInput
                id="map-width"
                label={t(cartomancer.translationKey.Width)}
                disabled={mapLayout.size.type === 'full-screen'}
                autoSelect
                min={0}
                value={mapLayout.size.width}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({
                        ...prev,
                        size: {
                            ...prev.size,
                            width: value
                        }
                    }))
                }}
            />
            <NumberInput
                id="map-height"
                label={t(cartomancer.translationKey.Height)}
                disabled={mapLayout.size.type === 'full-screen'}
                autoSelect
                min={0}
                value={mapLayout.size.height}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({
                        ...prev,
                        size: {
                            ...prev.size,
                            height: value
                        }
                    }));
                }}
            />
            <NumberInput
                id="map-border-width"
                label={t(cartomancer.translationKey.BorderWidth)}
                autoSelect
                min={0}
                value={mapLayout.borderWidth}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, borderWidth: value }));
                }}
            />
            <NumberInput
                id="map-inner-border-width"
                label={t(cartomancer.translationKey.InnerBorderWidth)}
                autoSelect
                min={0}
                value={mapLayout.innerBorderWidth}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, innerBorderWidth: value }));
                }}
            />
            <ColorInput
                id="map-border-color"
                label={t(cartomancer.translationKey.BorderColor)}
                value={mapLayout.borderColor}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, borderColor: value }));
                }}
                className={styles["input-color"]}
            />
            <ColorInput
                id="map-inner-border-color"
                label={t(cartomancer.translationKey.InnerBorderColor)}
                value={mapLayout.innerBorderColor}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, innerBorderColor: value }));
                }}
                className={styles["input-color"]}
            />
            <TextArea
                id="map-border-box-shadow"
                name="map-border-box-shadow"
                label={t(cartomancer.translationKey.BoxShadow)}
                value={mapLayout.boxShadow}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, boxShadow: value }));
                }}
                autoSelect
                className={styles["textarea"]}
            />
            <TextArea
                id="map-border-inner-box-shadow"
                name="map-border-inner-box-shadow"
                label={t(cartomancer.translationKey.InnerBoxShadow)}
                value={mapLayout.innerBoxShadow}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, innerBoxShadow: value }));
                }}
                autoSelect
                className={styles["textarea"]}
            />
            <TextInput
                id="map-border-radius"
                label={t(cartomancer.translationKey.Radius)}
                autoSelect
                value={mapLayout.borderRadius}
                onChange={(value) => {
                    setMapLayout((prev): MapLayout => ({ ...prev, borderRadius: value }));
                }}
                className={styles["input-color"]}
            />
        </div>
    );

    return (
        <Popup
            compactPlacement="top"
            visible
            anchor={anchor as RefObject<HTMLElement | null>}
            triggerAnchor="bottom-right"
            popupAnchor="top-left"
            popupClassName={styles.popup}
            role="dialog"
            aria-label={title}
            initialFocus
            onClose={onClose}
        >
            <Tabstrip
                value={tab}
                onChange={setTab}
                options={[
                    { value: "style", label: styleLabel },
                    { value: "layout", label: t(cartomancer.translationKey.CartoLayout) },
                ]}
                overflowAccessibilityLabel={title}
                actions={{
                    primary: {
                        label: translate({ n: namespace, t: translationKey.Close }),
                        onPress: () => {
                            onClose();
                            restoreFocus(anchor.current as HTMLElement | null);
                        },
                    },
                }}
            >
                {tab === "style" ? styleSelection : layoutControls}
            </Tabstrip>
        </Popup>
    );
};
