import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { StepControls, Span } from '../../index';

export default function EditableSteps(props: ComponentProps<typeof StepControls>) {
    const [value, setValue] = useState(props.value);
    useEffect(() => setValue(props.value), [props.value]);
    return (
        <StepControls {...props} value={value} onChange={setValue}>
            <Span tabular>{value}</Span>
        </StepControls>
    );
}
