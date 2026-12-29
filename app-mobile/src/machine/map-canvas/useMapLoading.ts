import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { useSubjectState } from '@tinker-chest';
import { useMobileMachineWard } from '@mobile-apparatus';
import { Cartomancer, useMapLoadStatusTool, useMapStyle } from '@apparatus';

export const useMapLoading = () => {
    const { cartomancer } = useMobileMachineWard();
    const { style, error, cacheLoadedStyle } = useMapStyle(fetch, Platform.OS === 'android' ? 'asset://fonts/' : 'asset://');
    const [isInitialised, setIsInitialised] = useSubjectState(cartomancer.isInitialised$);
    const [loadedStyle, setLoadedStyle] = useState<string>();
    const [styleError, setStyleError] = useState<Error | null>(null);

    // Native MapLibre compares serialized styles and won't reload identical JSON.
    const requestedStyle = useMemo(() => style && JSON.stringify(style), [style]);
    const mapStyle = requestedStyle ?? loadedStyle ?? JSON.stringify(Cartomancer.styles.background.style);
    const isStyleLoaded = !!requestedStyle && requestedStyle === loadedStyle;
    const isReady = isInitialised && isStyleLoaded;

    useEffect(() => {
        cartomancer.isStyleLoaded$.next(isStyleLoaded);
    }, [cartomancer, isStyleLoaded]);

    useEffect(() => {
        setStyleError(null);
    }, [requestedStyle]);

    useMapLoadStatusTool(isReady, error ?? styleError);

    return {
        mapStyle,
        isReady,
        onStyleLoaded: () => {
            setLoadedStyle(mapStyle);

            if (requestedStyle) {
                void cacheLoadedStyle();
            }
        },
        onMapRendered: () => {
            setIsInitialised(true);
            setStyleError(null);
        },
        onMapFailed: () => setStyleError(new Error('Map loading failed')),
    };
};
