import { ComponentProps, CSSProperties } from "react";
import classNames from "classnames";
import {
    DEFAULT_COLOR,
    DEFAULT_FILL_VARIANT,
    DEFAULT_SIZE,
    DropdownProps,
    Icons,
    useTheme,
} from "@ui";
import { Icon } from "../../design-system/icons";
import { Tooltip } from "../../gizmos/tooltip";
import { HudSurface } from "../../hud/HudSurface";
import { DropdownList } from "./DropdownList";
import { useDropdown } from "./useDropdown";
import styles from "./dropdown.module.css";

interface Props {
    ariaLabel?: string;
    labelledBy?: string;
    popoverClassName?: string;
}

export function Dropdown<T = string>({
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
    ariaLabel,
    labelledBy,
    popoverClassName,
    className,
    style,
    ...props
}: DropdownProps<T> & Props & Omit<ComponentProps<"div">, "onChange">) {
    const theme = useTheme();
    const {
        isOpen,
        listId,
        triggerRef,
        listRef,
        positionStyle,
        close,
        onTriggerKeyDown,
        toggle,
    } = useDropdown(disabled);
    const selectedOption = options.find((option) => option.value === value);
    const iconSize = theme.sizes.control[size].iconSize;
    const appearanceOverrides = {
        ...(glyphsShade === undefined
            ? undefined
            : {
                  "--appearance-default-glyphs-override": theme.color(
                      color,
                      glyphsShade,
                  ),
              }),
        ...(highlightGlyphsShade === undefined
            ? undefined
            : {
                  "--appearance-hover-focus-glyphs-override": theme.color(
                      highlightColor ?? color,
                      highlightGlyphsShade,
                  ),
                  "--appearance-active-pressed-glyphs-override": theme.color(
                      highlightColor ?? color,
                      highlightGlyphsShade,
                  ),
              }),
    } as CSSProperties;

    const trigger = (
            <HudSurface
                as="button"
                id={`${listId}-trigger`}
                ref={triggerRef}
                type="button"
                className={styles.trigger}
                size={size}
                variant={variant}
                color={color}
                highlightColor={highlightColor}
                highlighted={highlighted || isOpen}
                disabled={disabled}
                interactive
                rectangle
                style={appearanceOverrides}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={isOpen ? listId : undefined}
                aria-label={iconOnly ? [ariaLabel, selectedOption?.label ?? placeholder].filter(Boolean).join(': ') : ariaLabel}
                aria-labelledby={labelledBy}
                onClick={toggle}
                onKeyDown={onTriggerKeyDown}
            >
                {selectedOption?.selectedPrepend ?? selectedOption?.prepend}
                {selectedOption?.icon ? (
                    <Icon
                        src={selectedOption.icon}
                        width={iconSize}
                        height={iconSize}
                        className={styles.icon}
                    />
                ) : null}
                {!iconOnly && <span className={styles.label}>
                    {selectedOption?.label ?? placeholder}
                </span>}
                <Icon
                    src={Icons.NounProject.ChevronDownDoubleSquareFill}
                    width={iconSize}
                    height={iconSize}
                    className={classNames(styles.icon, styles.arrow, {
                        [styles["arrow-open"]]: isOpen,
                    })}
                />
            </HudSurface>
    );

    return (
        <div
            {...props}
            className={classNames(styles["dropdown-select"], className)}
            style={style}
        >
            {tooltip ? <Tooltip content={isOpen ? undefined : tooltip} color={color} placement="top">{trigger}</Tooltip> : trigger}
            {isOpen ? (
                <DropdownList
                    id={listId}
                    triggerRef={triggerRef}
                    listRef={listRef}
                    positionStyle={positionStyle}
                    onClose={close}
                    className={popoverClassName}
                    iconSize={iconSize}
                    color={color}
                    highlightColor={highlightColor}
                    appearanceOverrides={appearanceOverrides}
                    size={size}
                    value={value}
                    options={options}
                    iconOnly={iconOnly}
                    onChange={onChange}
                />
            ) : null}
        </div>
    );
}
