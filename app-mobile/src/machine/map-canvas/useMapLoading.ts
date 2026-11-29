import { useEffect, useState } from 'react';
import { useSubjectState } from '@tinker-chest';
import { useMobileMachineWard } from '@mobile-apparatus';
import { useMapLoadStatusTool } from '@apparatus';

export const useMapLoading = () => {
    const { cartomancer } = useMobileMachineWard();
    const [selectedStyle] = useSubjectState(cartomancer.selectedStyle$);
    const [isInitialised, setIsInitialised] = useSubjectState(cartomancer.isInitialised$);
    const [isStyleLoaded, setIsStyleLoaded] = useSubjectState(cartomancer.isStyleLoaded$);
    const [styleError, setStyleError] = useState<Error | null>(null);

    useEffect(() => {
        cartomancer.isStyleLoaded$.next(false);
        setStyleError(null);
    }, [cartomancer, selectedStyle.id]);

    const isReady = isInitialised && isStyleLoaded;

    useMapLoadStatusTool(isReady, styleError);

    return {
        selectedStyle,
        isReady,
        onStyleLoaded: () => setIsStyleLoaded(true),
        onMapRendered: () => {
            setIsInitialised(true);
            setStyleError(null);
        },
        onMapFailed: () => setStyleError(new Error('Map loading failed')),
    };
};
