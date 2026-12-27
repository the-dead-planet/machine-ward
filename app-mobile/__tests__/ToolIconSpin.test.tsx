import { ReactNode } from 'react';
import { render } from '@testing-library/react-native';
import { BehaviorSubject } from 'rxjs';
import type { ToolIconAnchorRef, ToolIconBadge } from '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/tools-station/model';
import type { MobileMap } from '@mobile-apparatus';
import type { SizeVariant } from '@ui';
import { ToolIconLeft } from '../src/machine/map-tools-grid/tool-icons/ToolIconLeft';
import { ToolIconRight } from '../src/machine/map-tools-grid/tool-icons/ToolIconRight';

jest.mock('@apparatus', () => ({
    toolIconValueSizes: jest.requireActual(
        '@the-dead-planet/machine-ward-apparatus-common/src/machine-ward/machine-layout/tinkers/tool-icons',
    ).toolIconValueSizes,
    useTranslation: () => 'Loading map...',
    useTranslate: () => () => 'Loading map...',
}));

jest.mock('@ui', () => ({
    ...jest.requireActual('@ui'),
    useTheme: () => ({ isDark: true }),
}));

jest.mock('@mobile-ui', () => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return {
        Button: ({ iconMotion, children }: { iconMotion?: string; children?: ReactNode }) => (
            <>
                <Text testID="tool-icon-motion">{iconMotion ?? 'static'}</Text>
                {children}
            </>
        ),
    };
});

jest.mock('@mobile-apparatus', () => ({
    T: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const subjects = {
    badge$: new BehaviorSubject<ToolIconBadge | undefined>(undefined),
    anchorRef$: new BehaviorSubject<ToolIconAnchorRef>({ current: null }),
    disabled$: new BehaviorSubject(false),
    active$: new BehaviorSubject(false),
    rotate$: new BehaviorSubject(0),
    pitch$: new BehaviorSubject(0),
};

test.each<{ placement: 'left' | 'right'; size: SizeVariant; fontSize: number }>([
    { placement: 'left', size: 'md', fontSize: 12 },
    { placement: 'left', size: 'lg', fontSize: 14 },
    { placement: 'right', size: 'md', fontSize: 12 },
    { placement: 'right', size: 'lg', fontSize: 14 },
])('keeps icon motion and sizes the value for a $size tool on the $placement', async ({ placement, size, fontSize }) => {
    const ToolIcon = placement === 'left' ? ToolIconLeft : ToolIconRight;
    const screen = await render(
        <ToolIcon
            id="map-loading"
            map={{} as MobileMap}
            size={size}
            icon="some-other-icon"
            iconMotion="spin"
            placement={placement}
            visibility="shown"
            order={0}
            tooltip={{ n: 'machine-ward', t: 'loading-map' }}
            value$={new BehaviorSubject<string | null>('42')}
            {...subjects}
        />,
    );

    expect(screen.getByTestId('tool-icon-motion')).toHaveTextContent('spin');
    expect(screen.getByText('42')).toHaveStyle({ fontSize });
});
