import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Dropdown } from '../../index';

export default function Example(args: ComponentProps<typeof Dropdown>) {
    const [value, setValue] = useState(args.value);
    return <Dropdown {...args} ariaLabel="Select material" value={value} onChange={setValue} />;
}
