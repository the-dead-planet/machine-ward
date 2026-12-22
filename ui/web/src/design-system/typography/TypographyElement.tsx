import { ComponentPropsWithoutRef, createElement, CSSProperties, ElementType, ReactElement } from "react";
import classNames from "classnames";
import { FontType, resolveTypographyFontWeight, resolveTypographySpacing, useTheme, TypographyProps, DEFAULT_COLOR, DEFAULT_VARIANT } from "@ui";
import styles from './typography.module.css';

type TypographyElementProps<Element extends ElementType> = TypographyProps & {
    as: Element;
    baseClassName: string;
} & Omit<ComponentPropsWithoutRef<Element>, keyof TypographyProps | 'as'>;

export const TypographyElement = <Element extends ElementType>({
    as: Component,
    baseClassName,
    variant,
    color = DEFAULT_COLOR,
    highlightColor = color,
    highlighted,
    shade,
    highlightShade,
    fontType,
    fontWeight,
    align,
    nowrap,
    bold,
    disabled,
    uppercase,
    shadow,
    tabular,
    m,
    mv,
    mh,
    mt,
    mr,
    mb,
    ml,
    p,
    pv,
    ph,
    pt,
    pr,
    pb,
    pl,
    className,
    style,
    ...props
}: TypographyElementProps<Element>): ReactElement => {
    const theme = useTheme();
    const spacing = resolveTypographySpacing({ m, mv, mh, mt, mr, mb, ml, p, pv, ph, pt, pr, pb, pl });
    const colorVariable = color === undefined ? '--appearance-color' : `--color-${color}`;
    const highlightVariable = highlightColor === undefined ? '--appearance-highlight' : `--color-${highlightColor}`;

    return createElement(Component, {
        ...props,
        'data-appearance-variant': variant ?? (color === undefined ? undefined : DEFAULT_VARIANT),
        'data-appearance-mode': theme.mode,
        'data-appearance-color': color,
        'data-appearance-highlight': highlightColor,
        'data-highlighted': highlighted || undefined,
        'aria-disabled': disabled || undefined,
        className: classNames(
            baseClassName,
            styles[`font-${fontType ?? FontType.Default}`],
            align && styles[`align-${align}`],
            nowrap && styles.nowrap,
            (fontWeight !== undefined || bold) && styles[`weight-${resolveTypographyFontWeight(fontWeight, bold)}`],
            disabled && styles.disabled,
            uppercase && styles.uppercase,
            shadow && styles.shadow,
            tabular && styles.tabular,
            spacing.marginLeft !== undefined && styles[`margin-left-${spacing.marginLeft}`],
            spacing.marginRight !== undefined && styles[`margin-right-${spacing.marginRight}`],
            spacing.marginTop !== undefined && styles[`margin-top-${spacing.marginTop}`],
            spacing.marginBottom !== undefined && styles[`margin-bottom-${spacing.marginBottom}`],
            spacing.paddingLeft !== undefined && styles[`padding-left-${spacing.paddingLeft}`],
            spacing.paddingRight !== undefined && styles[`padding-right-${spacing.paddingRight}`],
            spacing.paddingTop !== undefined && styles[`padding-top-${spacing.paddingTop}`],
            spacing.paddingBottom !== undefined && styles[`padding-bottom-${spacing.paddingBottom}`],
            className,
        ),
        style: {
            ...style,
            '--appearance-default-glyphs-override': shade === undefined ? undefined : `var(${colorVariable}-${shade})`,
            '--appearance-hover-focus-glyphs-override': highlightShade === undefined ? undefined : `var(${highlightVariable}-${highlightShade})`,
            '--appearance-active-pressed-glyphs-override': highlightShade === undefined ? undefined : `var(${highlightVariable}-${highlightShade})`,
        } as CSSProperties,
    });
};
