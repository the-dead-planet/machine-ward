import { ComponentProps, useRef } from 'react';
import { HudConnector, Panel } from '../../index';

export default (props: Omit<ComponentProps<typeof HudConnector>, 'children' | 'fromRef' | 'toRef'>) => {
    const fromRef = useRef(null);
    const toRef = useRef(null);
    return (
        <HudConnector
            {...props}
            fromRef={fromRef}
            toRef={toRef}
        >
            <Panel ref={fromRef}>From</Panel>
            <Panel ref={toRef}>To</Panel>
        </HudConnector>
    );
};
