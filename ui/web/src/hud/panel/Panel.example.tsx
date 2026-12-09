import type { ComponentProps } from 'react';
import { Panel } from '../../index';

export default (props: ComponentProps<typeof Panel>) => <Panel {...props} tabIndex={props.interactive ? 0 : undefined}>{props.children ?? 'Preview'}</Panel>;
