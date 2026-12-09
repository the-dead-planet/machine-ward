import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Tabstrip } from '../../index';

export default function Example(args: ComponentProps<typeof Tabstrip>) {
    const [value, setValue] = useState(args.value);
    return <Tabstrip {...args} value={value} onChange={setValue} />;
}
