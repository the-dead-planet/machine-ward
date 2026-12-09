import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { NumberInput } from '../../index';

export default function EditableNumberInput(props: ComponentProps<typeof NumberInput>) {
    const [value, setValue] = useState(props.value);

    useEffect(() => setValue(props.value), [props.value]);

    return <NumberInput {...props} value={value} onChange={setValue} />;
}
