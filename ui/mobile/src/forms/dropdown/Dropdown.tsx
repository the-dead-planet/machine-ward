import { ComponentType, ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import {
    DEFAULT_COLOR,
    DEFAULT_FILL_VARIANT,
    DEFAULT_SIZE,
    DropdownProps,
    useInterfaceVisibility,
} from "@ui";
import { SvgProps } from "react-native-svg";
import { MenuList } from "../../rigs/menu/MenuList";
import { DropdownControl } from "./DropdownControl";
import { useDropdown } from "./useDropdown";

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
    },
    fitTrigger: {
        alignSelf: "flex-start",
    },
    triggerSizing: {
        height: 0,
        opacity: 0,
        overflow: "hidden",
    },
});

interface MobileOption<T> {
    value: T;
    label: string;
    prepend?: ReactNode;
    selectedPrepend?: ReactNode;
    icon?: ComponentType<SvgProps>;
}

export function Dropdown<T>({
    color = DEFAULT_COLOR,
    glyphsShade,
    highlightColor,
    highlightGlyphsShade,
    size = DEFAULT_SIZE,
    variant = DEFAULT_FILL_VARIANT,
    value,
    options,
    onChange,
    placeholder = "Select...",
    iconOnly = false,
    tooltip,
    disabled = false,
    highlighted = false,
    fitOptions = false,
    fitTriggerToOptions = false,
    accessibilityLabel,
}: Omit<DropdownProps<T>, "options"> & {
    options: MobileOption<T>[];
    fitOptions?: boolean;
    accessibilityLabel?: string;
}) {
    const interfaceVisible = useInterfaceVisibility();
    const {
        visible: isOpen,
        triggerRef,
        overlayRef,
        toggle,
        close,
        onLayout,
        onTriggerLayout,
        menuPosition,
    } = useDropdown(disabled);
    const selectedOption = options.find((option) => option.value === value);
    const controlProps = {
        color,
        highlightColor,
        glyphsShade,
        highlightGlyphsShade,
        size,
        variant,
    };
    const effectiveVisible = isOpen && interfaceVisible;

    return (
        <View style={fitTriggerToOptions ? styles.fitTrigger : undefined}>
            {fitTriggerToOptions && (
                <View style={styles.triggerSizing} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    {options.map((option) => (
                        <DropdownControl
                            {...controlProps}
                            key={String(option.value)}
                            trigger
                            fitContent
                            disabled={disabled}
                            label={option.label}
                            hideLabel={iconOnly}
                            icon={option.icon}
                            prepend={option.selectedPrepend ?? option.prepend}
                            onPress={undefined}
                        />
                    ))}
                </View>
            )}
            <View
                ref={triggerRef}
                collapsable={false}
                onLayout={onTriggerLayout}
            >
                <DropdownControl
                    {...controlProps}
                    trigger
                    accessibilityLabel={accessibilityLabel}
                    expanded={isOpen}
                    disabled={disabled}
                    highlighted={highlighted || isOpen}
                    label={selectedOption?.label ?? placeholder}
                    hideLabel={iconOnly}
                    fitContent={fitTriggerToOptions}
                    tooltip={tooltip}
                    icon={selectedOption?.icon}
                    prepend={
                        selectedOption?.selectedPrepend ??
                        selectedOption?.prepend
                    }
                    onPress={toggle}
                />
            </View>
            <Modal
                visible={effectiveVisible}
                transparent
                animationType="fade"
                onRequestClose={close}
            >
                <Pressable
                    ref={overlayRef}
                    accessible={false}
                    style={styles.backdrop}
                    onPress={close}
                >
                    <MenuList
                        color={color}
                        size={size}
                        accessibilityViewIsModal
                        onLayout={onLayout}
                        style={fitOptions ? { ...menuPosition, minWidth: menuPosition.width, width: undefined } : menuPosition}
                    >
                        {options.map((option) => (
                            <DropdownControl
                                {...controlProps}
                                key={String(option.value)}
                                highlighted={option.value === value}
                                label={option.label}
                                hideLabel={iconOnly}
                                accessibilityLabel={iconOnly ? option.label : undefined}
                                icon={option.icon}
                                prepend={option.prepend}
                                onPress={() => {
                                    onChange?.(option.value);
                                    close();
                                }}
                            />
                        ))}
                    </MenuList>
                </Pressable>
            </Modal>
        </View>
    );
}
