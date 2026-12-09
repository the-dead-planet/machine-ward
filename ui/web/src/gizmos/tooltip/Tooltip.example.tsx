import type { ComponentProps } from 'react';
import { Tooltip, Button } from '../../index';

export default (props: ComponentProps<typeof Tooltip>) => <Tooltip {...props}><Button>Hover, focus or long press</Button></Tooltip>;
