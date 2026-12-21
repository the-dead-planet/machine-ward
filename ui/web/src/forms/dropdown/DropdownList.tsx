import { CSSProperties, RefObject } from "react";
import { createPortal } from "react-dom";
import { DropdownProps, DEFAULT_COLOR, DEFAULT_SIZE, useInterfaceVisibility } from "@ui";
import classNames from "classnames";
import { Icon } from "../../design-system/icons";
import { HudSurface } from "../../hud/HudSurface";
import { MenuList } from "../../rigs/menu/MenuList";
import { useDropdownList } from "./useDropdownList";
import styles from "./dropdown.module.css";

interface Props {
    className?: string;
    id: string;
    iconSize: number;
    onClose: () => void;
    triggerRef: RefObject<HTMLButtonElement | null>;
    appearanceOverrides: CSSProperties;
    listRef: RefObject<HTMLUListElement | null>;
    positionStyle: CSSProperties;
}

export function DropdownList<T = string>({
    className,
    onClose,
    id,
    triggerRef,
    listRef,
    positionStyle,
    color = DEFAULT_COLOR,
    appearanceOverrides,
    iconSize,
    value,
    options,
    iconOnly,
    onChange,
    size = DEFAULT_SIZE,
    highlightColor,
}: Props &
    Pick<
        DropdownProps<T>,
        "value" | "options" | "color" | "highlightColor" | "size" | "onChange" | "iconOnly"
    >) {
    const interfaceVisible = useInterfaceVisibility();
    const { select, onKeyDown, setActiveIndex } = useDropdownList({
        value,
        options,
        onChange,
        listRef,
        visible: interfaceVisible && positionStyle.visibility === "visible",
        onClose,
    });

    return createPortal(
        <MenuList
            as="ul"
            color={color}
            size={size}
            id={id}
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            className={classNames({
                [styles.hidden]: !interfaceVisible,
            }, className)}
            style={positionStyle}
            data-popup-trigger-id={triggerRef.current?.id || undefined}
            onKeyDown={onKeyDown}
            aria-labelledby={triggerRef.current?.id}
        >
            {options.map((option, index) => (
                <HudSurface
                    as="li"
                    variant="menu-item"
                    color={color}
                    highlightColor={highlightColor}
                    highlighted={option.value === value}
                    interactive
                    rectangle
                    style={appearanceOverrides}
                    key={String(option.value)}
                    role="option"
                    tabIndex={-1}
                    aria-selected={option.value === value}
                    aria-label={iconOnly && typeof option.label === "string" ? option.label : undefined}
                    className={styles.option}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => {
                        select(index);
                    }}
                >
                    {option.prepend}
                    {option.icon ? (
                        <Icon
                            src={option.icon}
                            width={iconSize}
                            height={iconSize}
                            className={styles["icon"]}
                        />
                    ) : null}
                    {!iconOnly && <span>{option.label}</span>}
                </HudSurface>
            ))}
        </MenuList>,
        document.body,
    );
}
