import { expect } from 'chai';
import { it } from 'mocha';
import { act, createElement } from 'react';
import { createRoot } from 'test-renderer';
import { VisibilityContext, useInterfaceVisibility } from '../../src/chassis/interface-visibility';

it('combines local visibility with inherited visibility, defaulting to visible', async () => {
    const environment = Object.getOwnPropertyDescriptor(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
    Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
        value: true,
        configurable: true,
    });
    const root = createRoot();
    let result: ReturnType<typeof useInterfaceVisibility> | undefined;
    const Probe = ({ visible }: { visible?: boolean }) => {
        result = useInterfaceVisibility(visible);
        return null;
    };
    const cases: Array<['visible' | 'hidden', boolean | undefined, boolean]> = [
        ['visible', undefined, true],
        ['visible', false, false],
        ['visible', true, true],
        ['hidden', undefined, false],
        ['hidden', false, false],
        ['hidden', true, false],
    ];

    try {
        await act(async () => root.render(createElement(Probe)));
        expect(result).to.deep.equal({
            interfaceVisible: true,
            effectiveInterfaceVisible: true,
        });
        for (const [visibility, visible, expected] of cases) {
            await act(async () => root.render(
                createElement(VisibilityContext.Provider, { value: visibility }, createElement(Probe, { visible })),
            ));
            expect(result, `${visibility} ancestor, ${String(visible)} local visibility`).to.deep.equal({
                interfaceVisible: visibility === 'visible',
                effectiveInterfaceVisible: expected,
            });
        }
    } finally {
        await act(async () => root.unmount());
        if (environment) {
            Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', environment);
        } else {
            Reflect.deleteProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
        }
    }
});
