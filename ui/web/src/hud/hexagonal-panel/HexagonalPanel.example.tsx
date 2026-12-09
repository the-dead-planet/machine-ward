import type { ComponentProps } from 'react';
import { HexagonalPanel } from '../../index';

export default function Example(args: ComponentProps<typeof HexagonalPanel>) {
    return <HexagonalPanel {...args} tabIndex={args.interactive ? 0 : undefined} />;
}
