import { useEffect, useRef } from 'react';
import { Icons } from '@ui';
import { Cartomancer } from '../../cartomancer';
import type { SignaliumNotice } from '../../signalium-bureau';
import { useTranslate } from '../../translatron/hooks/useTranslate';
import { useMachineWard } from '../../useMachineWard';
import { mapLoadStatusToolIconId } from '../tinkers/tool-icons';

const updatingNoticeId = 'map-style-updating';

export const useMapLoadStatusTool = (isReady: boolean, error: Error | null) => {
    const { toolsStation, signaliumBureau, namespace, translationKey: { LoadingMap, MapLoadingFailed, MapStyleUpdating } } = useMachineWard();
    const glitchIcon = Icons.NounProject.Glitch as unknown as string;
    const translate = useTranslate();
    const updatingMessage = translate({ n: namespace, t: MapStyleUpdating });
    const failureMessage = translate({ n: namespace, t: MapLoadingFailed });
    const status = error ? 'failed' : isReady ? 'ready' : 'loading';
    const currentNotice = useRef<SignaliumNotice | null>(null);

    useEffect(() => {
        if (error) {
            currentNotice.current = { id: Cartomancer.cartomancerFailedNoticeId, type: 'glitch', error, text: failureMessage };
        } else {
            currentNotice.current = isReady ? null : { id: updatingNoticeId, type: 'intel', text: updatingMessage };
        }
    }, [error, isReady, failureMessage, updatingMessage]);

    useEffect(() => {
        toolsStation.addToolIcon(mapLoadStatusToolIconId, {
            placement: 'right',
            order: 5,
            visibility: 'hidden',
            tooltip: (_value, icon) => ({ n: namespace, t: icon === glitchIcon ? MapLoadingFailed : LoadingMap }),
            onClick: () => {
                if (currentNotice.current) {
                    signaliumBureau.addNotice(currentNotice.current);
                }
            },
        });
        return () => toolsStation.removeToolIcon(mapLoadStatusToolIconId);
    }, [toolsStation, signaliumBureau, namespace, LoadingMap, MapLoadingFailed, glitchIcon]);

    useEffect(() => {
        const tool = toolsStation.toolIcons$.value.get(mapLoadStatusToolIconId);
        tool?.icon$.next(status === 'failed' ? glitchIcon : Icons.NounProject.Loading as unknown as string);
        tool?.iconMotion$.next(status === 'loading' ? 'spin' : undefined);
        tool?.visibility$.next(status === 'ready' ? 'hidden' : 'shown');
    }, [toolsStation, signaliumBureau, namespace, LoadingMap, MapLoadingFailed, glitchIcon, status]);

    useEffect(() => {
        if (status !== 'loading') {
            return;
        }
        return () => {
            signaliumBureau.removeNotice(updatingNoticeId);
        }

    }, [status, signaliumBureau]);

    useEffect(() => {
        if (!error) {
            return;
        }
        const id = Cartomancer.cartomancerFailedNoticeId;
        signaliumBureau.addNotice({ id, type: 'glitch', error, text: failureMessage });

        return () => {
            signaliumBureau.removeNotice(id);
        }

    }, [error, failureMessage, signaliumBureau]);
};
