import type { ComponentProps } from 'react';
import { Octagon } from '../../index';

export default function Example(args: ComponentProps<typeof Octagon>) {
    return <Octagon {...args} tabIndex={args.interactive ? 0 : undefined} />;
}
