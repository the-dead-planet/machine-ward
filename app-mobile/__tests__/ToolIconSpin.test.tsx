import { ReactNode } from 'react';
import { render } from '@testing-library/react-native';
import { BehaviorSubject } from 'rxjs';
import type { ToolIconAnchorRef } from '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/tools-station/model';
import type { MobileMap } from '@mobile-apparatus';
import { ToolIconRight } from '../src/machine/map-tools-grid/tool-icons/ToolIconRight';

jest.mock('@apparatus', () => ({
    useTranslation: () => 'Loading map...',
}));

jest.mock('@ui', () => ({
    useTheme: () => ({ isDark: true }),
}));

jest.mock('@mobile-ui', () => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return {
        Button: ({ iconMotion }: { iconMotion?: string }) => (
            <Text testID="tool-icon-motion">{iconMotion ?? 'static'}</Text>
        ),
    };
});

jest.mock('@mobile-apparatus', () => ({
    T: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const subjects = {
    anchorRef$: new BehaviorSubject<ToolIconAnchorRef>({ current: null }),
    value$: new BehaviorSubject<string | null>(null),
    disabled$: new BehaviorSubject(false),
    active$: new BehaviorSubject(false),
    rotate$: new BehaviorSubject(0),
    pitch$: new BehaviorSubject(0),
};

test('forwards motion independently of the glyph', async () => {
    const screen = await render(
        <ToolIconRight
            id="map-loading"
            map={{} as MobileMap}
            size="sm"
            icon="some-other-icon"
            iconMotion="spin"
            placement="right"
            visibility="shown"
            order={0}
            tooltip={{ n: 'machine-ward', t: 'loading-map' }}
            {...subjects}
        />,
    );

    expect(screen.getByTestId('tool-icon-motion')).toHaveTextContent('spin');
});
