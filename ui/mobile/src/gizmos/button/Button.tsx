import { Children, ComponentType, FC, Ref, RefObject } from "react";
import {
    Pressable,
    PressableProps,
    View,
    StyleSheet,
    type ViewInstance,
} from "react-native";
import {
    ButtonProps,
    ButtonBadge,
    getButtonBadgeProps,
    buttonCaptionLayout,
    captionSizeSpecifications,
    DEFAULT_COLOR,
    DEFAULT_SIZE,
    DEFAULT_SURFACE_VARIANT,
    hexagonGeometry,
    typographyUsageSpecifications,
    useTheme,
} from "@ui";
import { Icon } from "../../design-system/icons";
import { SvgProps } from "react-native-svg";
import { HexagonSurface } from "../../hud/hexagon/HexagonSurface";
import { useHudInteraction } from "../../hud/useHudInteraction";
import { Tooltip } from "../tooltip";
import { Badge } from "../badge";
import { MutableViewStyle } from "../../model";
import { Caption, Text } from "../../design-system/typography";
import { ButtonIconMotion } from "./ButtonIconMotion";

const styles = StyleSheet.create({
    badge: {
        position: "absolute",
        right: 0,
        bottom: 0,
    },
    container: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
    },
    captionedContainer: {
        alignItems: "center",
        gap: buttonCaptionLayout.gap,
        width: buttonCaptionLayout.width,
        flexShrink: 0,
    },
    singleLineCaption: {
        maxWidth: "100%",
    },
});

export interface MobileButtonProps {
    forwardRef?: Ref<ViewInstance>;
    tooltipAnchorRef?: RefObject<ViewInstance | null>;
    icon?: ComponentType<SvgProps>;
    badge?: ButtonBadge<ComponentType<SvgProps>>;
    title?: string;
}

export const Button: FC<PressableProps & ButtonProps & MobileButtonProps> = ({
    forwardRef,
    color = DEFAULT_COLOR,
    fontType,
    caption,
    captionNowrap = false,
    captionProps,
    glyphsShade,
    highlightColor = color,
    highlightGlyphsShade,
    variant = DEFAULT_SURFACE_VARIANT,
    activeGlow = "none",
    size = DEFAULT_SIZE,
    corners = "square",
    highlighted = false,
    title,
    icon,
    badge,
    iconRotateX = 0,
    iconRotateZ = 0,
    fitContent = false,
    iconSize: customIconSize,
    iconMotion,
    children,
    style,
    disabled,
    tooltip,
    tooltipPlacement,
    tooltipAnchorRef,
    showTooltipConnection,
    onPress,
    onLongPress,
    onPressIn,
    onPressOut,
    onHoverIn,
    onHoverOut,
    onFocus,
    onBlur,
    accessibilityLabel,
    accessibilityRole,
    accessibilityState,
    ...props
}) => {
    const theme = useTheme();
    const captionSize = captionProps?.size ?? size;
    const singleLineCaption = captionProps?.nowrap ?? captionNowrap;
    const captionHeight = captionSizeSpecifications[captionSize].lineHeight * (singleLineCaption ? 1 : 2);
    const { state, interaction, focused } = useHudInteraction({
        disabled,
        highlighted,
        onPressIn,
        onPressOut,
        onHoverIn,
        onHoverOut,
        onFocus,
        onBlur,
    });
    const isInteractiveState =
        state === "active-pressed" || state === "hover-focus";
    const appearance = theme.resolveAppearance(
        variant,
        color,
        highlightColor,
        state,
    );
    const showGlow = activeGlow !== "none" && isInteractiveState;

    const showTextGlow = showGlow && appearance.effects.glyphsGlow;
    const label = children ?? title;
    const labelChildren = Children.toArray(label).filter(
        (child) => child !== "",
    );
    const controlSize = theme.sizes.control[size];
    const fitsContent = fitContent && corners === "square";

    const container: MutableViewStyle = {
        height: fitsContent ? undefined : controlSize.height,
        minWidth: icon && !fitsContent ? controlSize.height : undefined,
        paddingHorizontal:
            fitsContent ? 0 : labelChildren.length === 0
                ? controlSize.iconPaddingInline
                : controlSize.paddingInline,
        paddingVertical: fitsContent ? 0 : controlSize.paddingBlock,
        gap: controlSize.gap,
        backgroundColor: appearance.surface,
        borderColor: appearance.border.color,
        borderWidth: appearance.border.width,
        outlineStyle: "solid",
        outlineWidth: focused ? 2 : 0,
        outlineOffset: 3,
        outlineColor: appearance.effects.glowColor,
    };

    if (appearance.effects.depth === "inset") {
        container.boxShadow = `3px 3px 4px ${appearance.effects.inset.shadow} inset, -2px -2px 4px ${appearance.effects.inset.highlight} inset`;
    }

    if (corners === "circle") {
        container.borderRadius = (container.height as number) / 2;
        container.width = container.height;
        container.paddingHorizontal = 0;
    }

    if (showGlow && corners !== "hexagon") {
        const glowBoxShadow = `0px 0px 4px ${appearance.effects.glowColor}, 0px 0px 20px ${appearance.effects.glowColor}`;
        if (container.boxShadow) {
            container.boxShadow = `${container.boxShadow}, ${glowBoxShadow}`;
        } else {
            container.boxShadow = glowBoxShadow;
        }
    }

    if (corners === "hexagon") {
        container.backgroundColor = "transparent";
        container.borderWidth = 0;
        container.boxShadow = undefined;
        container.aspectRatio = hexagonGeometry["flat-top"].aspectRatio;
        container.width =
            controlSize.height * hexagonGeometry["flat-top"].aspectRatio;
        container.paddingHorizontal = 0;
        container.paddingVertical = 0;
    }

    const textColor = disabled
        ? appearance.glyphs
        : highlightGlyphsShade !== undefined && isInteractiveState
          ? theme.color(highlightColor, highlightGlyphsShade)
          : glyphsShade !== undefined && !isInteractiveState
            ? theme.color(color, glyphsShade)
            : appearance.glyphs;
    const fontSize = controlSize.fontSize;

    const textShadowStyle = showTextGlow
        ? {
              textShadowColor: appearance.effects.glowColor,
              textShadowRadius: 12,
              textShadowOffset: { width: 0, height: 0 },
          }
        : undefined;

    const iconSize = customIconSize ?? controlSize.iconSize;

    const iconElement = icon ? (
        <View
            style={
                iconRotateZ || iconRotateX
                    ? {
                          transform: [
                              { rotateZ: `${iconRotateZ}deg` },
                              { rotateX: `${iconRotateX}deg` },
                          ],
                      }
                    : undefined
            }
        >
            <ButtonIconMotion motion={iconMotion}>
                <Icon
                    icon={icon}
                    width={iconSize}
                    height={iconSize}
                    color={textColor}
                    filter={
                        showTextGlow
                            ? `drop-shadow(0px 0px 12px ${appearance.effects.glowColor})`
                            : undefined
                    }
                />
            </ButtonIconMotion>
        </View>
    ) : null;

    const textElement =
        labelChildren.length > 0 ? (
            <Text
                fontType={fontType}
                fontWeight={appearance.fontWeight}
                style={[
                    { color: textColor, fontSize, lineHeight: fontSize * 1.1 },
                    textShadowStyle,
                ]}
            >
                {labelChildren}
            </Text>
        ) : null;

    const content = (
        <>
            {iconElement}
            {textElement}
        </>
    );

    const shapedContent = (
        <>
            {corners === "hexagon" ? (
                <HexagonSurface appearance={appearance} showGlow={showGlow}>
                    {content}
                </HexagonSurface>
            ) : content}
            {badge !== undefined && <Badge {...getButtonBadgeProps(badge)} size={size} style={styles.badge} />}
        </>
    );

    const buttonElement = (
        <Pressable
            ref={forwardRef}
            {...props}
            {...interaction}
            disabled={disabled}
            accessibilityRole={accessibilityRole ?? "button"}
            accessibilityLabel={
                accessibilityLabel ??
                (!label
                    ? typeof tooltip === "string"
                        ? tooltip
                        : caption
                    : undefined)
            }
            accessibilityState={{
                ...accessibilityState,
                disabled,
                selected: highlighted || accessibilityState?.selected,
            }}
            onPress={onPress ?? undefined}
            onLongPress={onLongPress ?? undefined}
            style={(state) => [
                caption ? styles.captionedContainer : styles.container,
                caption ? undefined : container,
                typeof style === "function" ? style(state) : style,
            ]}
        >
            {caption ? (
                <>
                    <View style={[styles.container, container]}>
                        {shapedContent}
                    </View>
                    <Caption
                        uppercase
                        align="center"
                        fontType={fontType}
                        fontWeight={typographyUsageSpecifications.caption.fontWeight}
                        {...captionProps}
                        size={captionSize}
                        nowrap={singleLineCaption}
                        style={[
                            singleLineCaption && styles.singleLineCaption,
                            icon && labelChildren.length === 0 && {
                                transform: [{ translateY: buttonCaptionLayout.iconCaptionOffset[size] }],
                            },
                            { color: textColor, minHeight: captionHeight },
                        ]}
                    >
                        {caption}
                    </Caption>
                </>
            ) : (
                shapedContent
            )}
        </Pressable>
    );

    const hasTooltip =
        tooltip !== null &&
        tooltip !== undefined &&
        tooltip !== false &&
        tooltip !== "";
    return hasTooltip ? (
        <Tooltip
            placement={tooltipPlacement}
            anchorRef={tooltipAnchorRef}
            content={tooltip}
            color={highlightColor || color}
            variant={
                variant === "fill"
                    ? "fill"
                    : variant === "fill-translucent"
                      ? "fill-translucent"
                      : "fill-inverse"
            }
            showConnection={showTooltipConnection}
        >
            {buttonElement}
        </Tooltip>
    ) : (
        buttonElement
    );
};
