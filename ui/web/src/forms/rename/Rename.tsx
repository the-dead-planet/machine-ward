import { FC, useRef } from "react";
import { flushSync } from "react-dom";
import classNames from "classnames";
import { DEFAULT_COLOR, DEFAULT_SIZE, DEFAULT_SURFACE_VARIANT, Icons, RenameProps, useRename } from "@ui";
import { Text } from "../../design-system/typography";
import { Button } from "../../gizmos/button";
import { TextInput } from "../text-input";
import styles from "./rename.module.css";

export const Rename: FC<RenameProps & { className?: string }> = ({
    name,
    noNameLabel,
    nameProps,
    inputProps,
    renameLabel = "Rename",
    tooltipPlacement,
    onRename,
    color = DEFAULT_COLOR,
    variant = DEFAULT_SURFACE_VARIANT,
    size = DEFAULT_SIZE,
    disabled,
    highlightColor,
    glyphsShade,
    highlightGlyphsShade,
    highlighted,
    className,
}) => {
    const rename = useRename({ name, onRename });
    const renameButtonRef = useRef<HTMLButtonElement>(null);
    const editing = onRename && rename.draft !== null;

    return (
        <div className={classNames(styles.container, !editing && styles['display-padding'], className)} data-size={size}>
            {onRename && rename.draft !== null ? (
                <TextInput
                    autoFocus
                    aria-label={renameLabel}
                    className={styles['rename-input']}
                    size={size}
                    color={color}
                    {...inputProps}
                    value={rename.draft}
                    onChange={rename.setDraft}
                    onBlur={rename.cancel}
                    onKeyDown={(event) => {
                        if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape")) {
                            return;
                        }
                        event.preventDefault();
                        event.stopPropagation();
                        const nextName = event.currentTarget.value;
                        flushSync(() => {
                            if (event.key === "Enter") {
                                rename.save(nextName);
                            } else {
                                rename.cancel();
                            }
                        });
                        renameButtonRef.current?.focus();
                    }}
                />
            ) : (
                <>
                    <Text
                        usage="label"
                        color={color}
                        highlightColor={highlightColor}
                        shade={glyphsShade}
                        highlightShade={highlightGlyphsShade}
                        highlighted={highlighted}
                        {...nameProps}
                        disabled={disabled || nameProps?.disabled}
                        title={name ?? undefined}
                        className={styles.name}
                    >
                        {name || noNameLabel}
                    </Text>
                    {onRename && (
                        <Button
                            {...{ color, variant, size, highlightColor, glyphsShade, highlightGlyphsShade, highlighted, disabled }}
                            ref={renameButtonRef}
                            icon={Icons.NounProject.Rename}
                            corners="circle"
                            aria-label={renameLabel}
                            tooltip={renameLabel}
                            tooltipPlacement={tooltipPlacement}
                            onClick={rename.start}
                        />
                    )}
                </>
            )}
        </div>
    );
};
