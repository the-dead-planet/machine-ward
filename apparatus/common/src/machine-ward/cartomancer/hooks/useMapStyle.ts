import { useEffect, useMemo, useState } from 'react';
import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';
import { useSubjectState } from '@tinker-chest';
import { useMachineWard } from '../../useMachineWard';
import { Cartomancer } from '../cartomancer';

type FetchStyle = (url: string, options: { signal: AbortSignal }) => Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
}>;

const isMapStyle = (value: unknown): value is StyleSpecification =>
    typeof value === 'object' && value !== null
    && 'version' in value && value.version === 8
    && 'sources' in value && typeof value.sources === 'object' && value.sources !== null
    && 'layers' in value && Array.isArray(value.layers);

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
    const { cartomancer, individuator } = useMachineWard();
    const [{ id }] = useSubjectState(cartomancer.selectedStyle$);
    const [{ language }] = useSubjectState(individuator.settings$);
    const { style: source, transformStyle } = Cartomancer.styles[id];
    const [remote, setRemote] = useState<{ url: string; style?: StyleSpecification; error?: Error }>();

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
        }).catch((error: unknown) => {
            if (!controller.signal.aborted) {
                setRemote({ url: source, error: error instanceof Error ? error : new Error(String(error)) });
            }
        });

        return () => controller.abort();
    }, [fetchStyle, source]);

    const currentRemote = remote?.url === source ? remote : undefined;
    const resolved = typeof source === 'string' ? currentRemote?.style : source;

    const style = useMemo(() => {
        if (!resolved || !transformStyle) {
            return resolved;
        }

        return transformStyle(resolved, language, fontDirectory);
    }, [resolved, transformStyle, language, fontDirectory]);

    return { style, error: currentRemote?.error };
};
