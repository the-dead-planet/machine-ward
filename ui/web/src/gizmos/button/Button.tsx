import { Children, ComponentProps, CSSProperties, FC } from "react";
import classNames from "classnames";
import {
    ButtonProps,
    ButtonBadge,
    getButtonBadgeProps,
    buttonCaptionLayout,
    captionSizeSpecifications,
    DEFAULT_COLOR,
    DEFAULT_HEXAGON_SHAPE,
    DEFAULT_SIZE,
    DEFAULT_SURFACE_VARIANT,
    typographyUsageSpecifications,
    useTheme,
} from "@ui";
import { Icon } from "../../design-system/icons";
import { Caption, Span } from "../../design-system/typography";
import { HexagonSurface } from "../../hud/hexagon/HexagonSurface";
import hexagonStyles from "../../hud/hexagon/hexagon.module.css";
import { HudSurface } from "../../hud/HudSurface";
import { Badge } from "../badge";
import { Tooltip } from "../tooltip";
import styles from "./button.module.css";

interface Props {
    /** Icon to display before the children. */
    icon?: string;
    /**
     * Draw a diagonal line across the button in its current glyph color.
     */
    crossed?: boolean;
    /**
     * Short text, a count, or an icon at the bottom right of the button shape.
     */
    badge?: ButtonBadge<string>;
}

export const Button: FC<ComponentProps<"button"> & Props & ButtonProps> = ({
    color = DEFAULT_COLOR,
    fontType,
    caption,
    captionNowrap = false,
    captionProps,
    glyphsShade,
    highlightColor,
    highlightGlyphsShade,
    variant = DEFAULT_SURFACE_VARIANT,
    activeGlow = "none",
    size = DEFAULT_SIZE,
    corners = "square",
    highlighted = false,
    disabled,
    type = "button",
    icon,
    crossed = false,
    badge,
    iconRotateX = 0,
    iconRotateZ = 0,
    fitContent = false,
    iconSize: customIconSize,
    iconMotion,
    tooltip,
    tooltipPlacement,
    showTooltipConnection,
    "aria-label": ariaLabel,
    children,
    className,
    style,
    ...props
}) => {
    const theme = useTheme();
    const iconSize = customIconSize ?? theme.sizes.control[size].iconSize;
    const effects = theme.appearancePolicies[variant].effects;
    const labelChildren = Children.toArray(children).filter(
        (child) => child !== "",
    );
    const hasLabel = labelChildren.length > 0;
    const appearanceOverrides: CSSProperties = {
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
    const content = (
        <>
            {icon ? (
                <Icon
                    src={icon}
                    width={iconSize}
                    height={iconSize}
                    data-appearance-glyph
                    style={
                        {
                            "--rotate-x": `${iconRotateX}deg`,
                            "--rotate-z": `${iconRotateZ}deg`,
                        } as CSSProperties
                    }
                    className={classNames(styles.icon, {
                        [styles.rotate]: iconRotateX || iconRotateZ,
                        [styles.spin]: iconMotion === 'spin',
                    })}
                />
            ) : null}
            {hasLabel ? (
                <Span fontType={fontType} className={styles.label}>
                    {labelChildren}
                </Span>
            ) : null}
        </>
    );
    const accessibleLabel =
        ariaLabel ??
        (!hasLabel && typeof tooltip === "string" ? tooltip : undefined);
    const nativeProps: ComponentProps<"button"> = {
        ...props,
        type,
        disabled,
        "aria-label": accessibleLabel,
        className: classNames(styles.button, styles[`corners-${corners}`], {
            [hexagonStyles[DEFAULT_HEXAGON_SHAPE]]: corners === "hexagon",
            [hexagonStyles["depth-inset"]]:
                corners === "hexagon" && effects.depth === "inset",
            [styles["has-icon"]]: !!icon,
            [styles.crossed]: crossed,
            [styles["only-icon"]]: !!icon && !hasLabel,
            [styles["fit-content"]]: fitContent && corners === "square",
        }),
    };
    const shapeProps = caption
        ? { className: nativeProps.className }
        : nativeProps;
    const shapedButton = (
        <HudSurface
            as={caption ? "span" : "button"}
            {...shapeProps}
            disabled={disabled}
            size={size}
            variant={variant}
            color={color}
            highlightColor={highlightColor}
            highlighted={highlighted}
            activeGlow={activeGlow}
            data-depth={effects.depth}
            data-glyphs-glow={effects.glyphsGlow || undefined}
            interactive
            rectangle={corners !== "hexagon"}
            className={classNames(nativeProps.className, className)}
            style={{ ...style, ...appearanceOverrides }}
        >
            {corners === "hexagon" ? (
                <HexagonSurface effects={effects}>{content}</HexagonSurface>
            ) : (
                content
            )}
            {badge !== undefined && <Badge {...getButtonBadgeProps(badge)} size={size} className={styles.badge} />}
        </HudSurface>
    );
    const captionSize = captionProps?.size ?? size;
    const singleLineCaption = captionProps?.nowrap ?? captionNowrap;
    const captionHeight = captionSizeSpecifications[captionSize].lineHeight * (singleLineCaption ? 1 : 2);
    const captionedButton = caption ? (
        <HudSurface
            as="button"
            {...props}
            type={type}
            disabled={disabled}
            aria-label={accessibleLabel}
            variant={variant}
            color={color}
            highlightColor={highlightColor}
            highlighted={highlighted}
            interactive
            className={styles['captioned-button']}
            style={{
                ...appearanceOverrides,
                '--caption-min-height': `${captionHeight}px`,
                '--caption-width': `${buttonCaptionLayout.width}px`,
                '--caption-gap': `${buttonCaptionLayout.gap}px`,
                '--caption-offset': icon && !hasLabel ? `${buttonCaptionLayout.iconCaptionOffset[size]}px` : undefined,
            } as CSSProperties}
        >
            {shapedButton}
            <Caption
                uppercase
                align="center"
                fontType={fontType}
                fontWeight={typographyUsageSpecifications.caption.fontWeight}
                {...captionProps}
                size={captionSize}
                nowrap={singleLineCaption}
                className={classNames(styles.caption, {
                    [styles['caption-nowrap']]: singleLineCaption,
                })}
            >
                {caption}
            </Caption>
        </HudSurface>
    ) : shapedButton;
    const hasTooltip =
        tooltip !== null &&
        tooltip !== undefined &&
        tooltip !== false &&
        tooltip !== "";
    return hasTooltip ? (
        <Tooltip
            placement={tooltipPlacement}
            content={tooltip}
            color={highlightColor ?? color}
            variant={
                variant === "fill"
                    ? "fill"
                    : variant === "fill-translucent"
                      ? "fill-translucent"
                      : "fill-inverse"
            }
            showConnection={showTooltipConnection}
        >
            {captionedButton}
        </Tooltip>
    ) : (
        captionedButton
    );
};
