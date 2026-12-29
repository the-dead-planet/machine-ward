import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';
import { Translatron } from '../../../translatron/translatron';
import type { Language } from '../../../translatron/model';

const readsName = (expression: unknown): boolean => Array.isArray(expression)
    && ((expression[0] === 'get' && expression[1] === 'name') || expression.some(readsName));

export const transformStyle = (style: StyleSpecification, language: Language, fontDirectory: string): StyleSpecification => {
    const [code] = Translatron.languages[language].locale.split('-');

    // Keep OpenFreeMap's stack names so other scripts still use its glyph service.
    const spaceGrotesk = (weight: 'Regular' | 'Bold') => [{
        url: `${fontDirectory}SpaceGrotesk-${weight}.ttf`,
        'unicode-range': ['U+0020-007E', 'U+00A0-017F'],
    }];

    return {
        ...style,
        'font-faces': {
            ...style['font-faces'],
            'Noto Sans Regular': spaceGrotesk('Regular'),
            'Noto Sans Bold': spaceGrotesk('Bold'),
        },
        layers: style.layers.map((layer) => {
            if (layer.type !== 'symbol' || layer.source !== 'openmaptiles') {
                return layer;
            }

            const field = layer.layout?.['text-field'];

            // Leave route shields and other non-name labels intact.
            if (!readsName(field)) {
                return layer;
            }

            return {
                ...layer,
                layout: {
                    ...layer.layout,
                    'text-field': ['coalesce', ['get', `name:${code}`], ['get', 'name']],
                },
            };
        }),
    };
};
