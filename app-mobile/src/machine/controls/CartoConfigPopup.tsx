import { FC, RefObject, useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import {
    Cartomancer,
    MapLayout,
    ToolIcon,
    ToolPopupProps,
    useTranslate,
} from "@apparatus";
import { MobileMap, useMobileMachineWard } from "@mobile-apparatus";
import { useSubjectState } from "@tinker-chest";
import {
    Dropdown,
    ColorInput,
    Checkbox,
    Grid,
    NumberInput,
    Popup,
    Tabstrip,
    Text,
    TextArea,
    TextInput,
} from "@mobile-ui";

const styles = StyleSheet.create({
    container: {
        rowGap: 10,
    },
    section: {
        gap: 10,
    },
});

export const CartoConfigPopup: FC<ToolPopupProps<MobileMap> & { toolIcon: ToolIcon<MobileMap> }> = ({ toolIcon, onClose }) => {
    const { cartomancer, namespace, translationKey } = useMobileMachineWard();
    const translate = useTranslate();
    const t = (key: string) => translate({ n: cartomancer.namespace, t: key });
    const [anchor] = useSubjectState(toolIcon.anchorRef$);
    const [tab, setTab] = useState("style");
    const { width, height } = useWindowDimensions();
    const styleLabel = t(cartomancer.translationKey.Style);
    const [selectedStyle, setSelectedStyle] = useSubjectState(
        cartomancer.selectedStyle$,
    );
    const [mapLayout, setMapLayout] = useSubjectState(cartomancer.mapLayout$);

    const handleMapStyleChange = (value: string): void => {
        const id = value as keyof typeof Cartomancer.styles;
        if (id in Cartomancer.styles) {
            setSelectedStyle({ id });
        }
    };

    const styleOptions = Object.entries(Cartomancer.styles).map(
        ([id, option]) => ({
            value: id,
            label: option.label,
        }),
    );

    const styleSelection = (
        <View>
            <Text>{styleLabel}</Text>
            <Dropdown
                value={selectedStyle.id}
                options={styleOptions}
                onChange={handleMapStyleChange}
            />
        </View>
    );

    const layoutControls = (
        <View style={styles.container}>
            <Checkbox
                checked={mapLayout.size.type === "full-screen"}
                onChange={() =>
                    setMapLayout((prev): MapLayout => ({
                        ...prev,
                        size: {
                            ...prev.size,
                            type:
                                prev.size.type === "full-screen"
                                    ? "manual"
                                    : "full-screen",
                        },
                    }))
                }
            >
                {t(cartomancer.translationKey.FullScreen)}
            </Checkbox>

            <Grid cols="equal-2" style={styles.section}>
                <NumberInput
                    value={mapLayout.size.width}
                    autoSelect
                    min={0}
                    onChange={(value: number) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            size: { ...prev.size, width: value },
                        }));
                    }}
                    disabled={mapLayout.size.type === "full-screen"}
                    label={t(cartomancer.translationKey.Width)}
                />
                <NumberInput
                    value={mapLayout.size.height}
                    autoSelect
                    min={0}
                    onChange={(value: number) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            size: { ...prev.size, height: value },
                        }));
                    }}
                    disabled={mapLayout.size.type === "full-screen"}
                    label={t(cartomancer.translationKey.Height)}
                />

                <NumberInput
                    value={mapLayout.borderWidth}
                    autoSelect
                    min={0}
                    onChange={(value: number) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            borderWidth: value,
                        }));
                    }}
                    label={t(cartomancer.translationKey.BorderWidth)}
                />

                <NumberInput
                    value={mapLayout.innerBorderWidth}
                    autoSelect
                    min={0}
                    onChange={(value: number) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            innerBorderWidth: value,
                        }));
                    }}
                    label={t(
                        cartomancer.translationKey.InnerBorderWidth,
                    )}
                />

                <ColorInput
                    value={mapLayout.borderColor || ""}
                    onChange={(value: string) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            borderColor: value,
                        }));
                    }}
                    label={t(cartomancer.translationKey.BorderColor)}
                />

                <ColorInput
                    value={mapLayout.innerBorderColor || ""}
                    onChange={(value: string) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            innerBorderColor: value,
                        }));
                    }}
                    label={t(
                        cartomancer.translationKey.InnerBorderColor,
                    )}
                />

                <TextArea
                    autoSelect
                    value={mapLayout.boxShadow}
                    onChange={(value) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            boxShadow: value,
                        }));
                    }}
                    label={t(cartomancer.translationKey.BoxShadow)}
                />

                <TextArea
                    autoSelect
                    value={mapLayout.innerBoxShadow}
                    onChange={(value) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            innerBoxShadow: value,
                        }));
                    }}
                    label={t(cartomancer.translationKey.InnerBoxShadow)}
                />

                <TextInput
                    autoSelect
                    value={mapLayout.borderRadius}
                    onChange={(value: string) => {
                        setMapLayout((prev): MapLayout => ({
                            ...prev,
                            borderRadius: value,
                        }));
                    }}
                    label={t(cartomancer.translationKey.Radius)}
                />
            </Grid>
        </View>
    );

    return (
        <Popup
            compactPlacement="top"
            visible
            anchor={anchor as RefObject<HTMLElement | null>}
            triggerAnchor="bottom-left"
            popupAnchor="bottom-right"
            popupStyle={{ width: Math.min(360, width - 16), maxHeight: height - 16 }}
            onClose={onClose}
        >
            <ScrollView keyboardShouldPersistTaps="handled">
                <Tabstrip
                    value={tab}
                    onChange={setTab}
                    options={[
                        { value: "style", label: styleLabel },
                        { value: "layout", label: t(cartomancer.translationKey.CartoLayout) },
                    ]}
                    overflowAccessibilityLabel={t(cartomancer.translationKey.CartoConfig)}
                    actions={{
                        primary: {
                            label: translate({ n: namespace, t: translationKey.Close }),
                            onPress: onClose,
                        },
                    }}
                >
                    {tab === "style" ? styleSelection : layoutControls}
                </Tabstrip>
            </ScrollView>
        </Popup>
    );
};
