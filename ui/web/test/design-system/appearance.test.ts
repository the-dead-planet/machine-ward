import { expect } from 'chai';
import { describe, it } from 'mocha';
import { createRequire } from 'node:module';
import { ComponentProps, createElement, ReactElement } from 'react';
import { renderToStaticMarkup as renderMarkup } from 'react-dom/server';
import {
    ColorVariant,
    buttonCorners,
    hexagonGeometry,
    getOctagonalGeometry,
    surfaceVariantOptions,
    ColorBoxProps,
    FillVariant,
    DEFAULT_SIZE,
    SizeVariant,
    MenuContext,
    Orientation,
    Theme,
    ThemeContext,
    ThemeMode,
    ThemeName,
    sizeOptions,
    themeSpecifications,
} from '@ui';
import { createAppearanceRules } from '../../src/design-system/theme/useThemeVariables';

const require = createRequire(__filename);
const previousCssLoader = require.extensions['.css'];
require.extensions['.css'] = (module) => {
    module.exports = {
        __esModule: true,
        default: new Proxy(
            {},
            {
                get: (_target, name) => name,
            },
        ),
    };
};
const { Hexagon } =
    require('../../src/hud/hexagon/Hexagon') as typeof import('../../src/hud/hexagon/Hexagon');
const { Panel } = require('../../src/hud/panel/Panel') as typeof import('../../src/hud/panel/Panel');
const { HexagonalPanel } = require('../../src/hud/hexagonal-panel/HexagonalPanel') as typeof import('../../src/hud/hexagonal-panel/HexagonalPanel');
const { OctagonalPanel } = require('../../src/hud/octagonal-panel/OctagonalPanel') as typeof import('../../src/hud/octagonal-panel/OctagonalPanel');
const { Octagon } = require('../../src/hud/octagon/Octagon') as typeof import('../../src/hud/octagon/Octagon');
const { NotchedPanel } = require('../../src/hud/notched-panel/NotchedPanel') as typeof import('../../src/hud/notched-panel/NotchedPanel');
const { HudDecoration } = require('../../src/hud/decoration/HudDecoration') as typeof import('../../src/hud/decoration/HudDecoration');
const { ThemeSelect } =
    require('../../src/assemblies/theme-select/ThemeSelect') as typeof import('../../src/assemblies/theme-select/ThemeSelect');
const { Divider } =
    require('../../src/chassis/divider/Divider') as typeof import('../../src/chassis/divider/Divider');
const { Button } = require('../../src/gizmos/button/Button') as typeof import('../../src/gizmos/button/Button');
const { Chip } = require('../../src/gizmos/chip/Chip') as typeof import('../../src/gizmos/chip/Chip');
const { OctagonalSurface } = require('../../src/hud/octagonal-panel/OctagonalSurface') as typeof import('../../src/hud/octagonal-panel/OctagonalSurface');
const { ResizeHandle } = require('../../src/gizmos/resize-handle/ResizeHandle') as typeof import('../../src/gizmos/resize-handle/ResizeHandle');
const { ColorBox } = require('../../src/gizmos/color-box/ColorBox') as typeof import('../../src/gizmos/color-box/ColorBox');
const { Menu } = require('../../src/rigs/menu/Menu') as typeof import('../../src/rigs/menu/Menu');
const { MenuList } = require('../../src/rigs/menu/MenuList') as typeof import('../../src/rigs/menu/MenuList');
const { MenuItem } = require('../../src/rigs/menu/MenuItem') as typeof import('../../src/rigs/menu/MenuItem');
const { Tabstrip } = require('../../src/rigs/tabstrip/Tabstrip') as typeof import('../../src/rigs/tabstrip/Tabstrip');
const { VariantGallery } = require('../../src/storybook/VariantGallery') as typeof import('../../src/storybook/VariantGallery');
const { FileInput } = require('../../src/forms/file-input/FileInput') as typeof import('../../src/forms/file-input/FileInput');
const { Checkbox } = require('../../src/forms/checkbox/Checkbox') as typeof import('../../src/forms/checkbox/Checkbox');
const { Dropdown } = require('../../src/forms/dropdown/Dropdown') as typeof import('../../src/forms/dropdown/Dropdown');
const { Icon } = require('../../src/design-system/icons') as typeof import('../../src/design-system/icons');
const { NumberInput } = require('../../src/forms/number-input/NumberInput') as typeof import('../../src/forms/number-input/NumberInput');
const { TextInput } = require('../../src/forms/text-input/TextInput') as typeof import('../../src/forms/text-input/TextInput');
const { TextArea } = require('../../src/forms/text-area/TextArea') as typeof import('../../src/forms/text-area/TextArea');
const { Radio } = require('../../src/forms/radio/Radio') as typeof import('../../src/forms/radio/Radio');
const { Slider } = require('../../src/forms/slider/Slider') as typeof import('../../src/forms/slider/Slider');
const { ColorInput } = require('../../src/forms/color-input/ColorInput') as typeof import('../../src/forms/color-input/ColorInput');
const { ColorButton } = require('../../src/forms/color-button/ColorButton') as typeof import('../../src/forms/color-button/ColorButton');
const { ColorRamp } = require('../../src/forms/color-ramp/ColorRamp') as typeof import('../../src/forms/color-ramp/ColorRamp');
const { Tile } = require('../../src/assemblies/tile/Tile') as typeof import('../../src/assemblies/tile/Tile');
const { Fieldset } = require('../../src/forms/fieldset/Fieldset') as typeof import('../../src/forms/fieldset/Fieldset');
const { ClockInput, ClockSliceInput, ClockDurationInput } = require('../../src/forms/clock-input') as typeof import('../../src/forms/clock-input');
const { Text } = require('../../src/design-system/typography') as typeof import('../../src/design-system/typography');
if (previousCssLoader) {
    require.extensions['.css'] = previousCssLoader;
} else {
    delete require.extensions['.css'];
}

const media = {
    initial: () => ({
        orientation: Orientation.Landscape,
        windowWidth: 1280,
        windowHeight: 720,
    }),
    subscribe: () => ({
        unsubscribe: () => undefined,
    }),
};

const renderingTheme = new Theme(themeSpecifications[ThemeName.Default].light, media);
const renderingColors: ColorVariant[] = ['primary', 'hazard'];
const forwardingVariants: FillVariant[] = ['fill', 'fill-translucent'];
const renderToStaticMarkup = (children: ReactElement): string => renderMarkup(
    createElement(ThemeContext.Provider, {
        value: renderingTheme,
        children,
    }),
);

describe('Composed appearance rendering', () => {
    after(() => renderingTheme.destroy());

    it('gives tiles one panel surface, raised depth and semantic content', () => {
        const markup = renderToStaticMarkup(createElement(Tile, {
            name: 'Navigation',
            description: 'Map controls',
            panelProps: {
                color: 'glitch',
                variant: 'fill',
                disabled: true,
            },
        }));
        expect(markup).to.include('data-appearance-color="glitch"');
        expect(markup).to.include('data-appearance-variant="fill"');
        expect(markup).to.include('elevation-raised');
        expect(markup).to.include('<article');
        expect(markup).to.include('<h3');
        expect(markup).to.include('Map controls');
        expect(markup.match(/data-disabled="true"/g)).to.have.length(1);
    });

    it('gives color controls palette-aware overrides and associated disabled field labels', () => {
        for (const color of ['primary', 'glitch'] as const) {
            for (const variant of forwardingVariants) {
                const markup = renderToStaticMarkup(createElement(ColorInput, {
                    label: 'Color',
                    value: '#336699',
                    color,
                    variant,
                    highlightColor: 'hazard',
                    glyphsShade: 600,
                    highlightGlyphsShade: 200,
                    highlighted: true,
                    disabled: true,
                    onChange: () => {},
                }));
                const inputId = markup.match(/<input[^>]*\sid="([^"]+)"/)?.[1];
                expect(inputId).to.be.a('string');
                expect(markup).to.include(`for="${inputId}"`);
                expect(markup).to.include(`data-appearance-color="${color}"`);
                expect(markup).to.include(`data-appearance-variant="${variant}"`);
                expect(markup).to.include('--appearance-default-glyphs-override:' + renderingTheme.color(color, 600));
                expect(markup).to.include('--appearance-active-pressed-glyphs-override:' + renderingTheme.color('hazard', 200));
                expect(markup).to.include('data-disabled="true"');
                expect(markup).to.include('data-highlighted="true"');
                expect(markup).to.match(/<input[^>]*disabled=""/);
                expect(markup).to.match(/<label[^>]*aria-disabled="true"/);
            }
        }
    });

    it('keeps color controls readable as swatches and keyboard-accessible ramp values', () => {
        const swatch = renderToStaticMarkup(createElement(ColorButton, {
            value: '#336699',
            label: 'Route',
            selected: true,
            disabled: true,
        }));
        expect(swatch).to.include('aria-pressed="true"');
        expect(swatch).to.include('--color-button-value:#336699');
        expect(swatch).to.include('aria-label="Route:');
        const ramp = renderToStaticMarkup(createElement(ColorRamp, {
            value: '#336699',
            disabled: true,
            onChange: () => {},
        }));
        expect(ramp).to.include('aria-valuenow=');
        expect(ramp).to.include('aria-valuetext=');
        expect(ramp).to.include('aria-disabled="true"');
        expect(ramp).to.include('tabindex="-1"');
        expect(ramp.match(/type="range"[^>]*disabled=""/g)).to.have.length(2);
    });

    it('omits empty Button labels while preserving numeric zero', () => {
        for (const corners of buttonCorners) {
            for (const children of [undefined, null, false, '', [], [false, '']]) {
                const markup = renderToStaticMarkup(createElement(Button, {
                    corners,
                    children,
                    icon: 'beaker.svg',
                    tooltip: 'Action',
                }));
                expect(markup).to.include('only-icon');
                expect(markup).not.to.match(/<span[^>]*class="[^"]*\blabel\b/);
                expect(markup).to.include('aria-label="Action"');
            }
            const markup = renderToStaticMarkup(createElement(Button, {
                corners,
                children: 0,
                icon: 'beaker.svg',
            }));
            expect(markup).not.to.include('only-icon');
            expect(markup).to.match(/<span[^>]*class="[^"]*label[^"]*"[^>]*>0<\/span>/);
        }
    });

    it('gives sliders shared appearance and a readable associated native range label', () => {
        for (const color of renderingColors) {
            for (const variant of forwardingVariants) {
                const markup = renderToStaticMarkup(createElement(Slider, {
                    value: 150,
                    label: 'Position',
                    color,
                    variant,
                    highlightColor: 'hazard',
                    activeGlow: 'glow',
                    glyphsShade: 700,
                    highlightGlyphsShade: 200,
                    highlighted: true,
                    disabled: true,
                }));
                expect(markup).to.include(`data-appearance-color="${color}"`);
                expect(markup).to.include(`data-appearance-variant="${variant}"`);
                expect(markup).to.include('data-appearance-highlight="hazard"');
                expect(markup).to.include('data-glow="glow"');
                expect(markup).to.include('data-appearance-mode="light"');
                expect(markup).to.include('data-disabled="true"');
                expect(markup).to.include('data-highlighted="true"');
                expect(markup).to.match(/<label[^>]*data-appearance-variant="default"/);
                expect(markup).to.match(/<label[^>]*class="[^"]*font-default/);
                expect(markup).to.match(/<label[^>]*aria-disabled="true"/);
                expect(markup).to.include('--track-complete:100%');
                expect(markup).to.include('type="range"');
                expect(markup).to.include('disabled=""');
                const inputId = markup.match(/<input[^>]*id="([^"]+)"/)?.[1];
                expect(inputId).to.be.a('string');
                expect(markup).to.include(`for="${inputId}"`);
                expect(markup).to.include('--appearance-default-glyphs-override:');
                expect(markup).to.include('--appearance-active-pressed-glyphs-override:');
            }
        }
    });

    it('lets controls select their own size inside a differently sized container', () => {
        for (const size of sizeOptions) {
            const controls = [
                createElement(NumberInput, { size, value: 1, label: 'Quantity', onChange: () => undefined }),
                createElement(TextInput, { size, value: 'Text', label: 'Name', onChange: () => undefined }),
                createElement(TextArea, { size, value: 'Text', label: 'Notes', onChange: () => undefined }),
                createElement(MenuItem, { size, type: 'button', children: 'Action' }),
                createElement(Icon, { size, src: 'beaker.svg' }),
                createElement(Hexagon, { size }),
                createElement(Octagon, { size }),
                createElement(HudDecoration, { size, children: 'Decoration' }),
                createElement(Chip, { size, children: 'Chip' }),
                createElement(Checkbox, { size, checked: false, onChange: () => undefined }),
                createElement(Radio, { size, checked: false, onChange: () => undefined }),
                createElement(ClockInput, { size, value: 30 }),
                createElement(ClockSliceInput, { size, value: 30 }),
                createElement(ClockDurationInput, { size, value: 30 }),
                createElement(Slider, { size, value: 30 }),
                createElement(Tabstrip, { size, options: [], value: '', onChange: () => undefined, overflowAccessibilityLabel: 'More tabs', children: 'Content' }),
                ...buttonCorners.map((corners) => createElement(Button, { size, corners, icon: 'beaker.svg', 'aria-label': 'Action' })),
            ];
            for (const control of controls) {
                const containerSize = size === 'lg' ? 'xs' : 'lg';
                const markup = renderToStaticMarkup(createElement('div', { 'data-size': containerSize }, control));
                const selectedSizes = [...markup.matchAll(/data-size="([^"]+)"/g)].map((match) => match[1]);
                expect(selectedSizes.slice(0, 2)).to.deep.equal([containerSize, size]);
            }
        }
    });

    it('selects shared control metrics through data-size for the complete size scale', () => {
        expect(Object.keys(renderingTheme.sizes)).to.deep.equal(['control']);
        const rules = createAppearanceRules(renderingTheme);
        for (const size of sizeOptions) {
            const rule = rules.split('\n').find((value) => value.startsWith(`[data-size="${size}"]`));
            expect(rule).to.include(`--size-control-height:var(--size-control-${size}-height)`);
            expect(rule).to.include(`--size-control-padding-block:var(--size-control-${size}-padding-block)`);
            expect(rule).to.include(`--size-control-padding-inline:var(--size-control-${size}-padding-inline)`);
            expect(rule).to.include(`--size-control-gap:var(--size-control-${size}-gap)`);
            expect(rule).to.include(`--size-control-font-size:var(--size-control-${size}-font-size)`);
            expect(rule).to.include(`--size-control-icon-size:var(--size-control-${size}-icon-size)`);
            expect(rule).to.include(`--size-control-thumb-size:var(--size-control-${size}-thumb-size)`);
            expect(rule).to.include(`--size-control-track-thickness:var(--size-control-${size}-track-thickness)`);
        }
    });

    it('shares fixed inverse list surfaces while preserving menu and listbox semantics', () => {
        for (const color of renderingColors) {
            for (const size of sizeOptions) {
                for (const as of ['div', 'ul'] as const) {
                    const role = as === 'ul' ? 'listbox' : 'menu';
                    const markup = renderToStaticMarkup(createElement(MenuList, {
                        as,
                        role,
                        color,
                        size,
                        'aria-label': 'Materials',
                        style: { width: 200 },
                        children: 'Material',
                    }));
                    expect(markup).to.include(`<${as}`);
                    expect(markup).to.include(`role="${role}"`);
                    expect(markup).to.include('data-appearance-variant="fill-inverse"');
                    expect(markup).to.include(`data-appearance-color="${color}"`);
                    expect(markup).to.include('menu-list');
                    expect(markup).to.include(`data-size="${size}"`);
                    expect(markup).to.include('aria-label="Materials"');
                    expect(markup).to.include('width:200px');
                    expect(markup).not.to.include('data-interactive=');
                }
            }
        }
    });

    it('renders dropdown trigger appearance and glyph overrides once for every color and fill variant', () => {
        for (const color of renderingColors) {
            for (const variant of forwardingVariants) {
                const markup = renderToStaticMarkup(createElement(Dropdown<string>, {
                    value: 'selected',
                    options: [{ value: 'selected', label: 'Selected option' }],
                    color,
                    variant,
                    highlightColor: 'hazard',
                    glyphsShade: 700,
                    highlightGlyphsShade: 200,
                    highlighted: true,
                    disabled: true,
                    size: 'lg',
                    ariaLabel: 'Material',
                }));
                const theme = renderingTheme;
                expect(markup).to.include(`data-appearance-color="${color}"`);
                expect(markup).to.include(`data-appearance-variant="${variant}"`);
                expect(markup).to.include('data-appearance-mode="light"');
                expect(markup).to.include('data-appearance-highlight="hazard"');
                expect(markup).to.include('data-disabled="true"');
                expect(markup).to.include('data-highlighted="true"');
                expect(markup).to.include('disabled=""');
                expect(markup).to.include('aria-haspopup="listbox"');
                expect(markup).to.include('aria-expanded="false"');
                expect(markup).to.include('data-size="lg"');
                expect(markup).to.include(`--appearance-default-glyphs-override:${theme.color(color, 700)}`);
                expect(markup).to.include(`--appearance-hover-focus-glyphs-override:${theme.color('hazard', 200)}`);
                expect(markup).to.include(`--appearance-active-pressed-glyphs-override:${theme.color('hazard', 200)}`);
                expect([...markup.matchAll(/data-disabled=/g)]).to.have.length(1);
            }
        }
    });

    it('renders clocks with shared appearance ownership for every color and fill variant', () => {
        for (const color of renderingColors) {
            for (const variant of forwardingVariants) {
                for (const Component of [ClockInput, ClockSliceInput, ClockDurationInput]) {
                    const markup = renderToStaticMarkup(createElement(Component, {
                        value: 30,
                        color,
                        variant,
                        highlightColor: 'intel',
                        glyphsShade: 700,
                        highlightGlyphsShade: 200,
                        highlighted: true,
                        disabled: true,
                    }));
                    expect(markup).to.include(`data-appearance-color="${color}"`);
                    expect(markup).to.include(`data-appearance-variant="${variant}"`);
                    expect(markup).to.include('data-appearance-mode="light"');
                    expect(markup).to.include('data-appearance-highlight="intel"');
                    expect(markup).to.include('data-highlighted="true"');
                    expect(markup).to.include('data-disabled="true"');
                    expect(markup).to.include('disabled=""');
                    expect(markup).to.include(`--appearance-default-glyphs-override:${renderingTheme.color(color, 700)}`);
                    expect(markup).to.include(`--appearance-active-pressed-glyphs-override:${renderingTheme.color('intel', 200)}`);
                    expect([...markup.matchAll(/data-disabled=/g)]).to.have.length(1);
                }
            }
        }
    });

    it('keeps a labelled keyboard input for duration without optional number fields', () => {
        const markup = renderToStaticMarkup(createElement(ClockDurationInput, {
            id: 'duration',
            value: 75000,
            min: 1000,
        }));
        expect(markup).to.include('type="number" id="duration" min="1000"');
        expect(markup).to.include('aria-valuetext="1 min 15 s"');
        expect(markup).to.include('aria-label="Duration (milliseconds)"');
        expect(markup).not.to.include('max=');
    });

    it('draws shared octagonal borders, translucent masks, and inset shading', () => {
        for (const variant of surfaceVariantOptions) {
            const appearance = renderingTheme.resolveAppearance(variant, 'hazard');
            const markup = renderToStaticMarkup(createElement(OctagonalSurface, {
                width: 80,
                height: 24,
                size: 'sm',
                appearance,
            }));
            expect(markup).to.include(`points="${getOctagonalGeometry(80, 24, 'sm', appearance.border.width / 2).points}"`);
            expect(markup).to.include('viewBox="0 0 80 24"');
            expect(markup).to.include('preserveAspectRatio="none"');
            expect(markup).to.include('aria-hidden="true"');
            expect(markup).to.include('vector-effect="non-scaling-stroke"');
            expect(markup.includes('mask-image:')).to.equal(appearance.effects.backdropBlur > 0);
            expect(markup.includes('class="inset-shadow"')).to.equal(appearance.effects.depth === 'inset');
            if (appearance.effects.depth === 'inset') {
                expect(markup).to.include(`points="${getOctagonalGeometry(80, 24).points}"`);
                expect(markup).to.include('filter="url(');
                expect(markup).to.include('<feGaussianBlur in="SourceAlpha" stdDeviation="2"');
            }
        }
    });

    it('renders regular Octagon geometry with a single interaction owner', () => {
        const markup = renderToStaticMarkup(createElement(Octagon, {
            color: 'glitch',
            highlightColor: 'intel',
            variant: 'outline',
            size: 'sm',
            strokeWidth: 2,
            onClick: () => undefined,
            highlighted: true,
            disabled: true,
            children: 'O',
        }));
        expect(markup).to.include(`points="${getOctagonalGeometry(24, 24, 'sm', 1, true).points}"`);
        expect(markup).to.include('preserveAspectRatio="xMidYMid meet"');
        expect(markup).to.include('role="button"');
        expect(markup).to.include('tabindex="-1"');
        expect(markup).to.include('data-disabled="true"');
        expect([...markup.matchAll(/data-interactive="true"/g)]).to.have.length(1);
        expect(markup).to.include('--appearance-border-width-scale:2');
    });

    it('keeps OctagonalPanel passive and inherits the provider theme through its content', () => {
        const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
            value: renderingTheme.forMode('dark'),
            children: createElement(OctagonalPanel, {
                color: 'hazard',
                highlighted: true,
                disabled: true,
                children: createElement(Text, { children: 'Preview' }),
            }),
        }));
        expect([...markup.matchAll(/data-appearance-mode="dark"/g)]).to.have.length(2);
        expect(markup).to.include('data-appearance-variant="ghost"');
        expect(markup).to.include('data-disabled="true"');
        expect(markup).not.to.include('role="button"');
        expect(markup).not.to.include('data-interactive="true"');
    });

    it('keeps Fieldset semantic, associates its toggle and hides collapsed content for every surface and color', () => {
        for (const color of renderingColors) {
            for (const variant of surfaceVariantOptions) {
                const markup = renderToStaticMarkup(createElement(Fieldset, {
                    label: 'Telemetry',
                    color,
                    variant,
                    highlightColor: 'intel',
                    highlighted: true,
                    disabled: true,
                    expanded: false,
                    children: createElement('input', { 'aria-label': 'Reading' }),
                }));
                expect(markup).to.include('<fieldset');
                expect(markup).to.include('<legend');
                expect(markup).to.include(`data-appearance-color="${color}"`);
                expect(markup).to.include(`data-appearance-variant="${variant}"`);
                expect(markup).to.match(/<fieldset[^>]*disabled=""/);
                expect(markup).to.match(/<button[^>]*disabled=""/);
                expect(markup).to.include('aria-expanded="false"');
                const contentId = /aria-controls="([^"]+)"/.exec(markup)?.[1];
                expect(contentId).to.be.a('string');
                expect(markup).to.include(`id="${contentId}" aria-hidden="true" inert=""`);
                expect(markup).to.match(/<button[^>]*aria-label="Telemetry"/);
                expect(markup).to.include('aria-label="Reading"');
            }
        }
        const markup = renderToStaticMarkup(createElement(Fieldset, {
            label: 'Always visible',
            expandable: false,
            expanded: false,
            children: 'Content',
        }));
        expect(markup).to.include('data-appearance-variant="ghost"');
        expect(markup).not.to.include('<button');
        expect(markup).not.to.include('inert=""');
    });

    it('shows a Radio selection marker matching its corners only while checked', () => {
        for (const corners of buttonCorners) {
            for (const checked of [false, true]) {
                const markup = renderToStaticMarkup(createElement(Radio, {
                    corners,
                    checked,
                    onChange: () => undefined,
                }));
                const marker = markup.match(/<span class="marker">([\s\S]*?)<\/span>/)?.[1];
                if (!checked) {
                    expect(marker).to.equal(undefined);
                } else if (corners === 'hexagon') {
                    expect(marker).to.include(`viewBox="${hexagonGeometry['flat-top'].viewBox}"`);
                    expect(marker).to.include(`points="${hexagonGeometry['flat-top'].points}"`);
                } else {
                    expect(marker).to.equal('');
                    expect(markup).to.include(corners === 'square' ? 'class="box"' : `corners-${corners}`);
                }
            }
        }
    });

    it('reuses a passive HUD hexagon for shaped choices while keeping one native input', () => {
        for (const Control of [Checkbox, Radio]) {
            for (const corners of buttonCorners) {
                const markup = renderToStaticMarkup(createElement(Control, {
                    corners,
                    color: 'glitch',
                    highlightColor: 'intel',
                    checked: true,
                    highlighted: true,
                    disabled: true,
                    onChange: () => undefined,
                    children: 'Choice',
                }));
                expect([...markup.matchAll(/<input\b/g)]).to.have.length(1);
                expect([...markup.matchAll(/data-appearance-variant=/g)]).to.have.length(2);
                expect(markup).to.include(corners === 'square' ? 'class="box"' : `corners-${corners}`);
                expect(markup).to.include('checked=""');
                expect(markup).to.include('disabled=""');
                expect(markup).not.to.include('data-interactive="true"');
                expect(markup).not.to.include('<div');
                expect(markup).not.to.include('corners=');
                if (corners === 'hexagon') {
                    expect(markup).to.include(`points="${hexagonGeometry['flat-top'].points}"`);
                    expect(markup).to.include('polygon-base');
                } else {
                    expect(markup).not.to.include('<polygon');
                }
            }
        }
    });

    it('inherits the provider mode in form choices and nested typography', () => {
        const modes: ThemeMode[] = ['light', 'dark'];
        for (const Control of [Checkbox, Radio]) {
            for (const mode of modes) {
                const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
                    value: renderingTheme.forMode(mode),
                    children: createElement(Control, {
                        checked: true,
                        onChange: () => undefined,
                        children: createElement(Text, { children: 'Nested label' }),
                    }),
                }));
                expect([...markup.matchAll(/data-appearance-mode="([^"]+)"/g)].map((match) => match[1]))
                    .to.deep.equal([mode, mode]);
            }
        }
    });

    it('keeps selection separate from appearance and labels the native form control', () => {
        for (const Control of [Checkbox, Radio]) {
            for (const color of renderingColors) {
                for (const variant of forwardingVariants) {
                    const markup = renderToStaticMarkup(createElement(Control, {
                        color,
                        variant,
                        checked: false,
                        highlighted: true,
                        disabled: true,
                        glyphsShade: 500,
                        highlightColor: 'intel',
                        highlightGlyphsShade: 200,
                        labelledBy: 'external-label',
                        onChange: () => undefined,
                        children: 'Choice',
                    }));
                    expect(markup).to.include('data-appearance-variant="default"');
                    expect(markup).to.include(`data-appearance-variant="${variant}"`);
                    expect(markup).to.include(`data-appearance-color="${color}"`);
                    expect(markup).to.include('data-appearance-highlight="intel"');
                    expect(markup).to.include('data-highlighted="true"');
                    expect(markup).to.include('data-disabled="true"');
                    expect(markup).to.match(/<input\b[^>]*disabled=""[^>]*aria-labelledby="external-label"/);
                    expect(markup).not.to.include('checked=""');
                    expect(markup).not.to.include('<svg');
                    expect(markup).not.to.include('class="marker"');
                    expect(markup).to.include(`--appearance-default-glyphs-override:var(--color-${color}-500)`);
                    expect(markup).to.include('--appearance-active-pressed-glyphs-override:var(--color-intel-200)');
                }
            }
        }
    });

    it('lets FileInput callers choose independent button and filename appearances', () => {
        const props: ComponentProps<typeof FileInput> = {
            accept: '*',
            color: 'primary',
            fileName: 'route.gpx',
            fileLabel: 'Upload',
            purgeLabel: 'Purge',
            cancelLabel: 'Cancel',
            noNameLabel: 'No file',
            purgeText: 'Purge route?',
            onUpload: () => undefined,
            onPurge: () => undefined,
        };
        const defaultMarkup = renderToStaticMarkup(createElement(FileInput, props));
        const ghostMarkup = renderToStaticMarkup(createElement(FileInput, {
            ...props,
            fileNameProps: {
                variant: 'ghost',
            },
            fileUploadButtonProps: {
                variant: 'fill',
                color: 'intel',
            },
            purgeButtonProps: {
                variant: 'outline',
                color: 'secured',
            },
        }));
        expect(defaultMarkup.match(/<span\b[^>]*>route\.gpx<\/span>/)?.[0])
            .to.include('data-appearance-variant="default"');
        const filename = ghostMarkup.match(/<span\b[^>]*>route\.gpx<\/span>/)?.[0];
        expect(filename).to.include('data-appearance-variant="ghost"');
        expect(filename).to.include('data-appearance-mode="light"');
        const defaultButtons = defaultMarkup.match(/<button\b[^>]*>/g) ?? [];
        expect(defaultButtons).to.have.length(2);
        for (const button of defaultButtons) {
            expect(button).to.include('data-appearance-variant="ghost"');
        }
        const buttons = ghostMarkup.match(/<button\b[^>]*>/g) ?? [];
        expect(buttons[0]).to.include('data-appearance-variant="fill"');
        expect(buttons[0]).to.include('data-appearance-color="intel"');
        expect(buttons[1]).to.include('data-appearance-variant="outline"');
        expect(buttons[1]).to.include('data-appearance-color="secured"');
        expect(ghostMarkup).not.to.include('fileNameProps=');
        expect(ghostMarkup).not.to.include('fileUploadButtonProps=');
        expect(ghostMarkup).not.to.include('purgeButtonProps=');
    });

    it('delegates FileInput appearance to its buttons and keeps an empty purge action disabled', () => {
        const markup = renderToStaticMarkup(createElement(FileInput, {
            accept: '*',
            fileName: null,
            fileLabel: 'Upload',
            purgeLabel: 'Purge',
            cancelLabel: 'Cancel',
            noNameLabel: 'No file',
            purgeText: 'Purge file?',
            color: 'hazard',
            highlightColor: 'intel',
            variant: 'outline',
            highlighted: true,
            disabled: true,
            fileUploadButtonProps: { disabled: false },
            purgeButtonProps: { disabled: false },
            size: 'lg',
            onUpload: () => undefined,
            onPurge: () => undefined,
        }));
        const buttons = markup.match(/<button\b[^>]*>/g) ?? [];
        expect(buttons).to.have.length(2);
        for (const button of buttons) {
            expect(button).to.include('disabled=""');
            expect(button).to.include('data-appearance-variant="outline"');
            expect(button).to.include('data-appearance-color="hazard"');
            expect(button).to.include('data-appearance-highlight="intel"');
            expect(button).to.include('data-size="lg"');
        }
        expect(markup.match(/<input\b[^>]*>/)?.[0]).to.include('disabled=""');
        expect(markup).not.to.include('highlightColor=');
        expect(markup).not.to.include('onIsLoadingChange=');
    });

    it('renders one controlled gallery size, defaulting to DEFAULT_SIZE', () => {
        for (const size of [undefined, ...sizeOptions]) {
            const renderedSizes: SizeVariant[] = [];
            renderToStaticMarkup(createElement(VariantGallery, {
                size,
                colors: ['primary', 'secondary'],
                variants: ['fill', 'fill-inverse'],
                render: (options: { size: SizeVariant }) => {
                    renderedSizes.push(options.size);
                    return null;
                },
            }));
            expect(renderedSizes).to.deep.equal(Array(4).fill(size ?? DEFAULT_SIZE));
        }
    });

    it('renders optional tabstrip actions with inherited sizes and shared variants', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        for (const size of sizeOptions) {
            const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
                value: theme,
                children: createElement(Tabstrip, {
                    options: [],
                    value: 'route',
                    onChange: () => undefined,
                    overflowAccessibilityLabel: 'More tabs',
                    variant: 'fill-inverse',
                    size,
                    actions: {
                        primary: {
                            label: 'Close tabs',
                            onPress: () => undefined,
                        },
                        secondary: {
                            label: 'Reset tabs',
                            onPress: () => undefined,
                        },
                    },
                    children: 'Tab content',
                }),
            }));
            const footer = markup.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)?.[1];
            expect(markup).to.include(`data-size="${size}"`);
            expect(footer?.match(/data-size="([^"]+)"/g)).to.deep.equal([`data-size="${size}"`, `data-size="${size}"`]);
            expect(footer).to.include('data-appearance-variant="fill"');
            expect(footer).to.include('data-appearance-variant="fill-inverse"');
            expect(footer?.match(/<button\b/g)).to.have.length(2);
        }
        theme.destroy();
    });

    it('keeps button and chip labels and icons free of automatic shadows', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        const renderWithTheme = (children: ReactElement) => renderToStaticMarkup(
            createElement(ThemeContext.Provider, {
                value: theme,
                children,
            }),
        );
        for (const variant of forwardingVariants) {
            const markups = [
                renderWithTheme(createElement(Button, {
                    variant,
                    children: 'Button label',
                })),
                renderWithTheme(createElement(Chip, {
                    variant,
                    children: 'Chip label',
                })),
            ];
            for (const markup of markups) {
                expect(markup).not.to.match(/class="[^"]*\bshadow\b/);
            }
            const iconButton = renderWithTheme(createElement(Button, {
                variant,
                icon: 'gear.svg',
                'aria-label': 'Icon button',
            }));
            expect(iconButton).not.to.include('icon-shadow');
        }
        const disabled = renderWithTheme(createElement(Button, {
            variant: 'fill-translucent',
            disabled: true,
            icon: 'gear.svg',
            children: 'Disabled label',
        }));
        expect(disabled).not.to.match(/class="[^"]*\bshadow\b/);
        theme.destroy();
    });

    it('inherits menu item size and highlight policy without retaining disabled link navigation', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        for (const color of renderingColors) {
            for (const size of sizeOptions) {
                const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
                    value: theme,
                    children: createElement(MenuContext.Provider, {
                        value: { color, highlightColor: 'hazard', size, onClose: () => undefined },
                        children: createElement(MenuItem, {
                            key: 'link',
                            type: 'link',
                            href: '/route',
                            highlighted: true,
                            disabled: true,
                            glyphsShade: 500,
                            highlightGlyphsShade: 200,
                            children: 'Route',
                        }),
                    }),
                }));
                expect(markup).to.include(`data-size="${size}"`);
                expect(markup).to.include(`data-appearance-color="${color}"`);
                expect(markup).to.include('data-appearance-highlight="hazard"');
                expect(markup).to.include('data-appearance-variant="menu-item"');
                expect(markup).to.include('data-disabled="true"');
                expect(markup).to.include('aria-disabled="true"');
                expect(markup).to.include('tabindex="-1"');
                expect(markup).not.to.include('href=');
                expect(markup).to.include(`--appearance-default-glyphs-override:${theme.color(color, 500)}`);
                expect(markup).to.include(`--appearance-active-pressed-glyphs-override:${theme.color('hazard', 200)}`);
                expect([...markup.matchAll(/data-interactive="true"/g)]).to.have.length(1);
            }
        }
        theme.destroy();
    });

    it('renders selected menu rows with checked semantics and highlight-palette overrides', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].dark, media);
        const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
            value: theme,
            children: createElement(MenuItem, {
                type: 'button',
                color: 'glitch',
                highlightColor: 'intel',
                highlightGlyphsShade: 100,
                selected: true,
                children: 'Selected route',
            }),
        }));
        expect(markup).to.include('data-appearance-variant="menu-item"');
        expect(markup).to.include('data-highlighted="true"');
        expect(markup).to.include('data-appearance-color="glitch"');
        expect(markup).to.include('data-appearance-highlight="intel"');
        expect(markup).to.include('role="menuitemradio"');
        expect(markup).to.include('aria-checked="true"');
        expect(markup).to.include(`--appearance-active-pressed-glyphs-override:${theme.color('intel', 100)}`);
        expect([...markup.matchAll(/data-interactive="true"/g)]).to.have.length(1);
        theme.destroy();
    });

    it('marks link menu items without giving their icons a separate appearance owner', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        const renderItem = (item: ComponentProps<typeof MenuItem>) => renderToStaticMarkup(createElement(ThemeContext.Provider, {
            value: theme,
            children: createElement(MenuItem, item),
        }));
        const internal = renderItem({ type: 'link', href: '#route', children: 'Route' });
        const external = renderItem({ type: 'link', href: '/legal', target: '_blank', children: 'Legal' });
        const action = renderItem({ type: 'button', children: 'Settings' });
        expect(internal).to.include('data-link-type="internal"');
        expect(external).to.include('data-link-type="external"');
        expect(action).not.to.include('data-link-type');
        expect(internal).to.include('aria-hidden="true"');
        expect(external).to.include('aria-hidden="true"');
        for (const markup of [internal, external, action]) {
            expect([...markup.matchAll(/data-appearance-variant=/g)]).to.have.length(1);
        }
        theme.destroy();
    });

    it('lets menu size override the legacy icon size and keeps the trigger accessible', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
            value: theme,
            children: createElement(Menu, {
                size: 'lg',
                iconSize: 'xs',
                triggerAccessibilityLabel: 'Route actions',
                disabled: true,
                triggerActive: true,
            }),
        }));
        expect(markup).to.include('only-icon');
        expect(markup).to.include('data-size="lg"');
        expect(markup).not.to.include('data-size="xs"');
        expect(markup).to.include('aria-label="Route actions"');
        expect(markup).to.include('aria-haspopup="menu"');
        expect(markup).to.include('aria-expanded="false"');
        expect(markup).to.include('disabled=""');
        theme.destroy();
    });

    it('gives the trigger-specific color priority over the shared menu highlight', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
            value: theme,
            children: createElement(Menu, {
                color: 'neutral',
                highlightColor: 'primary',
                iconActiveColor: 'secondary',
                triggerAccessibilityLabel: 'Open menu',
            }),
        }));
        expect(markup).to.include('data-appearance-highlight="secondary"');
        expect(markup).not.to.include('data-appearance-highlight="primary"');
        theme.destroy();
    });

    it('renders named, default and custom ColorBox sizes as pixel dimensions', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].light, media);
        const cases: { size: ColorBoxProps['size']; sideLength: number }[] = [
            { size: 'xs', sideLength: 18 },
            { size: 'sm', sideLength: 24 },
            { size: 'md', sideLength: 32 },
            { size: 'lg', sideLength: 40 },
            { size: undefined, sideLength: 24 },
            { size: 40, sideLength: 40 },
        ];
        for (const { size, sideLength } of cases) {
            const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
                value: theme,
                children: createElement(ColorBox, {
                    color: Theme.palette.copper,
                    size,
                }),
            }));
            expect(markup).to.include(`--color-box-size:${sideLength}px`);
        }
        theme.destroy();
    });

    it('gives every button shape one inherited theme owner and resolves status glyph overrides', () => {
        const theme = new Theme(themeSpecifications[ThemeName.Default].dark, media);
        for (const color of renderingColors) {
            for (const corners of ['square', 'circle', 'hexagon'] as const) {
                const markup = renderToStaticMarkup(createElement(ThemeContext.Provider, {
                    value: theme,
                    children: createElement(Button, {
                        color,
                        highlightColor: 'intel',
                        glyphsShade: 500,
                        highlightGlyphsShade: 200,
                        corners,
                        highlighted: true,
                        disabled: true,
                        tooltip: 'Launch',
                    }),
                }));
                expect([...markup.matchAll(/data-interactive="true"/g)]).to.have.length(1);
                expect([...markup.matchAll(/<button/g)]).to.have.length(1);
                expect(markup).to.include('aria-label="Launch"');
                expect(markup).to.include('disabled=""');
                expect(markup).to.include('data-appearance-mode="dark"');
                expect(markup).not.to.include('data-appearance-mode="light"');
                expect(markup).to.include(`--appearance-default-glyphs-override:${theme.color(color, 500)}`);
                expect(markup).to.include(`--appearance-active-pressed-glyphs-override:${theme.color('intel', 200)}`);
            }
        }
        theme.destroy();
    });

    it('resets chip defaults and keeps resize grip appearance on its parent for all colors', () => {
        const chip = renderToStaticMarkup(createElement(Chip, { children: 'Telemetry' }));
        expect(chip).to.include('data-appearance-variant="ghost"');
        expect(chip).to.include('data-appearance-color="neutral"');
        for (const color of renderingColors) {
            const handle = renderToStaticMarkup(createElement(ResizeHandle, {
                direction: 'horizontal',
                color,
                disabled: true,
                tooltip: 'Resize panel',
                onDrag: () => undefined,
            }));
            expect(handle).to.include(`data-appearance-highlight="${color}"`);
            expect(handle).to.include('data-appearance-variant="outline"');
            expect([...handle.matchAll(/data-appearance-variant="fill-inverse"/g)]).to.have.length(2);
            expect(handle).to.include('aria-disabled="true"');
            expect(handle).not.to.include('tabindex="0"');
            expect(handle).not.to.include('--grip-color');
        }
    });

    it('applies resize fill variants only to passive decorative grips', () => {
        for (const variant of forwardingVariants) {
            for (const color of renderingColors) {
                const markup = renderToStaticMarkup(createElement(ResizeHandle, {
                    direction: 'horizontal',
                    color,
                    highlightColor: 'secondary',
                    variant,
                    tooltip: 'Resize panel',
                    onDrag: () => undefined,
                }));
                expect([...markup.matchAll(/data-appearance-variant="outline"/g)]).to.have.length(1);
                expect([...markup.matchAll(new RegExp(`data-appearance-variant="${variant}"`, 'g'))]).to.have.length(2);
                expect([...markup.matchAll(/tabindex="0"/g)]).to.have.length(1);
                expect([...markup.matchAll(/aria-hidden="true"/g)]).to.have.length(2);
                expect(markup).not.to.include('role="button"');
            }
        }
    });

    it('resets HUD appearance for every color and removes disabled keyboard activation', () => {
        for (const color of renderingColors) {
            const props = {
                color,
                highlightColor: 'hazard' as const,
                onClick: () => undefined,
                highlighted: true,
                disabled: true,
                children: 'Telemetry',
            };
            for (const Surface of [Panel, HexagonalPanel, NotchedPanel]) {
                const markup = renderToStaticMarkup(createElement<typeof props>(Surface, props));
                expect(markup).to.include('data-appearance-variant="fill-inverse"');
                expect(markup).to.include(`data-appearance-color="${color}"`);
                expect(markup).to.include('data-appearance-highlight="hazard"');
                expect(markup).to.include('role="button"');
                expect(markup).to.include('tabindex="-1"');
                expect(markup).to.include('aria-disabled="true"');
                expect(markup).to.include('data-disabled="true"');
                expect(markup).not.to.include('color-hazard');
            }
            const decoration = renderToStaticMarkup(createElement(HudDecoration, { color, children: 'Telemetry' }));
            expect(decoration).to.include(`data-appearance-color="${color}"`);
            expect(decoration).to.include('aria-hidden="true"');
        }
    });

    it('keeps the policy border optional and consumes one layer policy for stacked panels', () => {
        const markup = renderToStaticMarkup(createElement(Panel, {
            onClick: () => undefined,
            elevationLayer: 'dialog',
            borderWidth: 0,
        }));
        expect(markup).to.include('tabindex="0"');
        expect(markup).to.include('layer-dialog');
        expect(markup).not.to.include('elevation-none');
        expect(markup).to.include('--appearance-border-width-scale:0');
    });
    it('keeps divider margins independent of stylesheet order and resets inherited appearance', () => {
        for (const color of renderingColors) {
            const markup = renderToStaticMarkup(createElement(Divider, {
                orientation: 'vertical',
                color,
                m: 'xl',
                mh: 'lg',
                mv: 'md',
                mt: 'xs',
                ml: 'sm',
            }));

            expect(markup).to.include('aria-orientation="vertical"');
            expect(markup).to.include('data-appearance-variant="default"');
            expect(markup).to.include(`data-appearance-color="${color}"`);
            expect(markup).to.include('class="divider vertical margin-top-xs margin-right-lg margin-bottom-md margin-left-sm"');
        }
    });

    it('paints the glow behind the hexagon surface and border without an opaque source stroke', () => {
        const theme = new Theme(
            themeSpecifications[ThemeName.Default].dark,
            media,
        );
        const markup = renderToStaticMarkup(
            createElement(ThemeContext.Provider, {
                value: theme,
                children: createElement(Hexagon, {
                    variant: 'fill-inverse',
                    activeGlow: 'glow',
                    highlighted: true,
                }),
            }),
        );
        const glowIndex = markup.indexOf('class="polygon-glow glow"');
        expect(glowIndex).to.be.greaterThan(-1);
        expect(glowIndex).to.be.lessThan(
            markup.indexOf('class="polygon-base paint"'),
        );
        expect(markup).not.to.include('<feMergeNode in="SourceGraphic"');
        theme.destroy();
    });

    it('renders four palette and four status swatches with a divider between them in each mode', () => {
        const modes: ThemeMode[] = ['light', 'dark'];
        for (const mode of modes) {
            const theme = new Theme(
                themeSpecifications[ThemeName.Default][mode],
                media,
            );
            const markup = renderToStaticMarkup(
                createElement(ThemeContext.Provider, {
                    value: theme,
                    children: createElement(ThemeSelect, {
                        mode,
                        value: ThemeName.Default,
                        onChange: () => undefined,
                    }),
                }),
            );
            const swatches = [...markup.matchAll(/class="color-box"/g)];
            const dividerIndex = markup.indexOf('class="divider vertical"');
            expect(swatches).to.have.length(8);
            expect(dividerIndex).to.be.greaterThan(swatches[3].index);
            expect(dividerIndex).to.be.lessThan(swatches[4].index);
            theme.destroy();
        }
    });
});
