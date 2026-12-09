import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Dialog, Button } from '../../index';

export default function Example(args: ComponentProps<typeof Dialog>) {
    const [open, setOpen] = useState(false);
    return <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        {open && <Dialog {...args} onClose={() => setOpen(false)} />}
    </>;
}
