import { useCallback, useEffect, useMemo, useState } from 'react';
import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';
import { useSubjectState } from '@tinker-chest';
import { useMachineWard } from '../../useMachineWard';
import { Cartomancer } from '../cartomancer';
import { glitchmitter } from '../../../glitchmitter';

type FetchStyle = (url: string, options: { signal: AbortSignal }) => Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
}>;

const isMapStyle = (value: unknown): value is StyleSpecification =>
    typeof value === 'object' && value !== null
    && 'version' in value && value.version === 8
    && 'sources' in value && typeof value.sources === 'object' && value.sources !== null && !Array.isArray(value.sources)
    && 'layers' in value && Array.isArray(value.layers)
    && value.layers.every(layer => typeof layer?.id === 'string' && typeof layer.type === 'string');

const loadStyle = async (fetchStyle: FetchStyle, url: string, signal: AbortSignal): Promise<StyleSpecification> => {
    const response = await fetchStyle(url, { signal });

    if (!response.ok) {
        throw new Error(`Map style request failed (${response.status}): ${url}`);
    }

    const style = await response.json();

    if (!isMapStyle(style)) {
        throw new Error(`Invalid map style: ${url}`);
    }

    return style;
};

export const useMapStyle = (fetchStyle: FetchStyle, fontDirectory: string) => {
    const { cartomancer, individuator, storageKeeper } = useMachineWard();
    const [{ id }] = useSubjectState(cartomancer.selectedStyle$);
    const [{ language }] = useSubjectState(individuator.settings$);
    const { style: source, transformStyle } = Cartomancer.styles[id];
    const [remote, setRemote] = useState<{ url: string; style?: StyleSpecification; cached?: boolean; error?: Error }>();

    useEffect(() => {
        setRemote(undefined);

        if (typeof source !== 'string') {
            return;
        }

        const controller = new AbortController();

        loadStyle(fetchStyle, source, controller.signal).then((style) => {
            if (!controller.signal.aborted) {
                setRemote({ url: source, style });
            }
        }).catch(async (error: unknown) => {
            if (controller.signal.aborted) {
                return;
            }

            try {
                const saved = await storageKeeper.storage.getItem(`cartomancer:style:${source}`);
                const cached: unknown = saved && JSON.parse(saved);

                if (!controller.signal.aborted && isMapStyle(cached)) {
                    setRemote({ url: source, style: cached, cached: true });

                    return;
                }
            } catch (cacheError) {
                glitchmitter.transmit('Could not read the cached map style', cacheError);
            }

            if (!controller.signal.aborted) {
                setRemote({ url: source, error: error instanceof Error ? error : new Error(String(error)) });
            }
        });

        return () => controller.abort();
    }, [fetchStyle, source, storageKeeper]);

    const currentRemote = remote?.url === source ? remote : undefined;
    const resolved = typeof source === 'string' ? currentRemote?.style : source;

    const result = useMemo(() => {
        if (!resolved || !transformStyle) {
            return { style: resolved, error: currentRemote?.error };
        }

        try {
            return { style: transformStyle(resolved, language, fontDirectory) };
        } catch (error) {
            return { error: error instanceof Error ? error : new Error(String(error)) };
        }
    }, [resolved, currentRemote?.error, transformStyle, language, fontDirectory]);

    // Only cache styles the renderer accepted, before language and platform overrides.
    const cacheLoadedStyle = useCallback(async () => {
        if (!currentRemote?.style || currentRemote.cached) {
            return;
        }

        try {
            await storageKeeper.storage.setItem(`cartomancer:style:${currentRemote.url}`, JSON.stringify(currentRemote.style));
        } catch (error) {
            glitchmitter.transmit('Could not cache the map style', error);
        }
    }, [currentRemote, storageKeeper]);

    return { ...result, cacheLoadedStyle };
};
