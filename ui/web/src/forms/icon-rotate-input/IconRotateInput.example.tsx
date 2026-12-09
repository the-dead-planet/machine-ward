import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { IconRotateInput } from '../../index';

export default function EditableRotation(props: ComponentProps<typeof IconRotateInput>) {
    const [value, setValue] = useState(props.value);
    useEffect(() => setValue(props.value), [props.value]);
    return <IconRotateInput {...props} value={value} onChange={setValue} />;
}
