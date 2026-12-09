import type { ComponentProps } from 'react';
import { Hexagon } from '../../index';

export default (props: ComponentProps<typeof Hexagon>) => <Hexagon {...props} tabIndex={props.interactive ? 0 : undefined}>{props.children ?? 'H'}</Hexagon>;
