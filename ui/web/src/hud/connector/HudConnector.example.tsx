import { useRef } from 'react';
import { HudConnector, Panel } from '../../index';

export default () => {
    const fromRef = useRef(null);
    const toRef = useRef(null);
    return (
        <HudConnector fromRef={fromRef} toRef={toRef}>
            <Panel ref={fromRef}>From</Panel>
            <Panel ref={toRef}>To</Panel>
        </HudConnector>
    );
};
