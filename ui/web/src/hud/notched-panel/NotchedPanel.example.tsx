import type { ComponentProps } from 'react';
import { NotchedPanel } from '../../index';

export default (props: ComponentProps<typeof NotchedPanel>) => <NotchedPanel {...props} tabIndex={props.interactive ? 0 : undefined} header={props.header ?? 'Navigation'}>{props.children ?? 'Preview'}</NotchedPanel>;
