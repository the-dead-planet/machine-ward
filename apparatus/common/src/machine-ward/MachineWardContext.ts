import { createContext, } from "react";
import { BehaviorSubject } from "rxjs";
import { StorageKeeper } from "./storage-keeper";
import { Individuator } from "./individuator";
import { Keysmith } from "./keysmith";
import { AttributionVault, Cartomancer, ChronoLens, Engine, MachineTranslationKey, SignaliumBureau, ToolsStation, Translatron } from "..";
import { CanvasInterfaceVisibility } from "./model";

export interface MachineWardContextValue<TMap = unknown, TChronoLens extends ChronoLens = ChronoLens> {
    isDev: boolean;
    namespace: string;
    translationKey: typeof MachineTranslationKey;
    individuator: Individuator;
    storageKeeper: StorageKeeper;
    attributionVault: AttributionVault;
    cartomancer: Cartomancer<TMap>;
    chronoLens: TChronoLens;
    toolsStation: ToolsStation<TMap>;
    keysmith: Keysmith;
    signaliumBureau: SignaliumBureau;
    translatron: Translatron;
    engine: Engine<TMap, TChronoLens>
    canvasInterfaceVisibility$: BehaviorSubject<CanvasInterfaceVisibility>;
}

export const MachineWardContext = createContext<MachineWardContextValue | null>(null);
