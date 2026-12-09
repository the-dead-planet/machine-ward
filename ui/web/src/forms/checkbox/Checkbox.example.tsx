import type { ComponentProps } from 'react';
import { Checkbox } from '../../index';

// Replace a props expression to override its Storybook control.
export default (props: ComponentProps<typeof Checkbox>) => (
    <Checkbox
        {...props}
        checked={props.checked}
        onChange={props.onChange}
        children={props.children}
        color={props.color}
        variant={props.variant}
        size={props.size}
        corners={props.corners}
        glyphsShade={props.glyphsShade}
        highlightColor={props.highlightColor}
        highlightGlyphsShade={props.highlightGlyphsShade}
        highlighted={props.highlighted}
        disabled={props.disabled}
        labelledBy={props.labelledBy}
        aria-label={props['aria-label']}
    />
);
