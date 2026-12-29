import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useSubjectState } from '@tinker-chest';
import { useMobileMachineWard } from '@mobile-apparatus';
import { Cartomancer, useMapLoadStatusTool, useMapStyle } from '@apparatus';

export const useMapLoading = () => {
    const { cartomancer } = useMobileMachineWard();
    const { style, error } = useMapStyle(fetch, Platform.OS === 'android' ? 'asset://fonts/' : 'asset://');
    const mapStyle = style ?? Cartomancer.styles.background.style;
    const [isInitialised, setIsInitialised] = useSubjectState(cartomancer.isInitialised$);
    const [isStyleLoaded, setIsStyleLoaded] = useSubjectState(cartomancer.isStyleLoaded$);
    const [styleError, setStyleError] = useState<Error | null>(null);

    useEffect(() => {
        cartomancer.isStyleLoaded$.next(false);
        setStyleError(null);
    }, [cartomancer, mapStyle]);

    const isReady = !!style && isInitialised && isStyleLoaded;

    useMapLoadStatusTool(isReady, error ?? styleError);

    return {
        mapStyle,
        isReady,
        onStyleLoaded: () => setIsStyleLoaded(true),
        onMapRendered: () => {
            setIsInitialised(true);
            setStyleError(null);
        },
        onMapFailed: () => setStyleError(new Error('Map loading failed')),
    };
};
