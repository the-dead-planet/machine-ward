import { ComponentProps, CSSProperties, FC, ReactNode } from "react";
import classNames from "classnames";
import {
    DEFAULT_COLOR,
    getSliderRatio,
    SLIDER_RANGE_EXTRA_THICKNESS,
    SliderProps,
    VERTICAL_SLIDER_TRACK_HEIGHT_IN_CONTROLS,
} from "@ui";
import styles from "./slider.module.css";
import { SliderRangeTrack } from "./SliderRangeTrack";

export interface SliderThumbProps {
    thumbLabel?: string;
    thumbBadge?: ReactNode;
}

type Props = Pick<
    SliderProps,
    "value" | "onChange" | "min" | "max" | "step" | "ariaLabel" | "ranges" | "color" | "orientation"
> &
    Omit<ComponentProps<"input">, "onChange" | "size"> & SliderThumbProps;

export const SliderTrack: FC<Props> = ({
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    ariaLabel,
    ranges,
    color = DEFAULT_COLOR,
    orientation,
    thumbLabel,
    thumbBadge,
    className,
    ...props
}) => (
    <div
        className={classNames(styles["slider-wrapper"], orientation === "vertical" && styles["vertical-track"])}
        style={
            {
                "--track-complete": `${getSliderRatio(value, min, max) * 100}%`,
                "--range-extra-thickness": `${SLIDER_RANGE_EXTRA_THICKNESS}px`,
                "--slider-track-height-in-controls": VERTICAL_SLIDER_TRACK_HEIGHT_IN_CONTROLS,
            } as CSSProperties
        }
    >
        <div className={styles.track} aria-hidden="true">
            <div className={styles.progress} />
            <div className={styles.thumb}>
                {thumbLabel && <span className={styles["thumb-label"]}>{thumbLabel}</span>}
                {thumbBadge}
            </div>
        </div>
        <div className={styles["range-tracks"]}>
            <SliderRangeTrack ranges={ranges} color={color} min={min} max={max} />
        </div>
        <input
            {...props}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(event) => onChange?.(Number(event.currentTarget.value))}
            aria-label={ariaLabel ?? "Slider"}
            aria-orientation={orientation === "vertical" ? orientation : props["aria-orientation"]}
            className={classNames(styles.slider, className)}
        />
    </div>
);
