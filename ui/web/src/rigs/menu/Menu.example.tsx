import type { ComponentProps } from 'react';
import { Menu, MenuItem } from '../../index';

export default function Example(args: ComponentProps<typeof Menu>) {
    return <Menu {...args}>
        <MenuItem key="open" type="button" closeOnPress>Open route</MenuItem>
        <MenuItem key="selected" type="button" selected>Selected route</MenuItem>
        <MenuItem key="disabled" type="button" disabled>Unavailable</MenuItem>
        <MenuItem key="internal" type="link" href="#route">Route link</MenuItem>
        <MenuItem key="external" type="link" href="/legal" target="_blank" rel="noreferrer">Legal in a new tab</MenuItem>
    </Menu>;
}
