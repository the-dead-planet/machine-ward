import { StrictMode, useEffect, useMemo } from "react";
import { BehaviorSubject } from "rxjs";
import { ErrorBoundary, MediaSubscriptionDefinition, Theme, ThemeContext, themeSpecifications } from "@ui";
import { AttributionVault, Cartomancer, ChronoLens, Engine, SignaliumBureau, ToolsStation, Translatron } from "..";
import { Individuator } from "./individuator";
import { StorageKeeper } from "./storage-keeper";
import { MachineWardContext } from "./MachineWardContext";
import { useSubjectState } from "@tinker-chest";
import { CanvasInterfaceVisibility, MachineTranslationKey, MachineWardComponents } from "./model";
import { Keysmith } from "./keysmith";

interface MachineWardProps<TMap, TChronoLens extends ChronoLens, TNavigationPath extends string> {
    isDev: boolean;
    namespace: string;
    title: string;
    description: string;
    media: MediaSubscriptionDefinition;
    supportsBackdropBlur: boolean;
    individuator: Individuator;
    storageKeeper: StorageKeeper;
    signaliumBureau: SignaliumBureau;
    attributionVault: AttributionVault;
    cartomancer: Cartomancer<TMap>;
    chronoLens: TChronoLens;
    toolsStation: ToolsStation<TMap>;
    keysmith: Keysmith;
    translatron: Translatron;
    engine: Engine<TMap, TChronoLens>
    components: MachineWardComponents<TNavigationPath>;
    isReady$: BehaviorSubject<boolean>;
    canvasInterfaceVisibility$: BehaviorSubject<CanvasInterfaceVisibility>;
    onMount: () => Promise<void>;
    onUnmount: () => void;
    onNavigate: (path: TNavigationPath) => void;
    onNavigateBack: () => void;
}

export function MachineWardApp<TMap, TChronoLens extends ChronoLens, TNavigationPath extends string>({
    isDev,
    namespace,
    title,
    description,
    media,
    supportsBackdropBlur,
    individuator,
    storageKeeper,
    attributionVault,
    cartomancer,
    chronoLens,
    toolsStation,
    keysmith,
    signaliumBureau,
    translatron,
    engine,
    components,
    isReady$,
    canvasInterfaceVisibility$,
    onMount,
    onUnmount,
    onNavigate,
    onNavigateBack,
}: MachineWardProps<TMap, TChronoLens, TNavigationPath>) {
    const [settings] = useSubjectState(individuator.settings$);
    const [isReady] = useSubjectState(isReady$);

    useEffect(() => {
        void onMount();

        return () => {
            onUnmount();
        };
    }, []);

    const theme = useMemo(
        () => new Theme(
            themeSpecifications[settings.themeName][settings.themeMode],
            media,
            supportsBackdropBlur,
        ),
        [settings.themeName, settings.themeMode, media, supportsBackdropBlur],
    );

    useEffect(() => {
        return theme.destroy;
    }, [theme])

    return (
        <StrictMode>
            <ThemeContext.Provider value={theme}>
                <ErrorBoundary fallbackComponent={components.errorFallbackComponent}>
                    <MachineWardContext.Provider value={{
                        isDev,
                        namespace,
                        translationKey: MachineTranslationKey,
                        individuator,
                        storageKeeper,
                        attributionVault,
                        cartomancer: cartomancer as Cartomancer<unknown>,
                        chronoLens,
                        toolsStation: toolsStation as ToolsStation<unknown>,
                        keysmith,
                        signaliumBureau,
                        translatron,
                        engine: engine as unknown as Engine<unknown, ChronoLens>,
                        canvasInterfaceVisibility$,
                    }}>
                        <components.layoutComponent>
                            {components.loadingComponent && !isReady ? (
                                <components.loadingComponent />
                            ) : (
                                <>
                                    <components.topBarComponent title={title} description={description} onNavigate={onNavigate} onNavigateBack={onNavigateBack} />
                                    <components.machineComponent onNavigate={onNavigate} onNavigateBack={onNavigateBack} />
                                </>
                            )}
                        </components.layoutComponent>
                    </MachineWardContext.Provider>
                </ErrorBoundary>
            </ThemeContext.Provider>
        </StrictMode>
    );
}
