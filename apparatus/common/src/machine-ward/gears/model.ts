import { AttributionVault } from "../attribution-vault";
import { Cartomancer } from "../cartomancer";
import { ChronoLens } from "../chrono-lens";
import { Individuator } from "../individuator";
import { SignaliumBureau } from "../signalium-bureau";
import { StorageKeeper } from "../storage-keeper";
import { Keysmith } from "../keysmith";
import { ToolsStation } from "../tools-station";
import { Translatron, TranslationTable } from "../translatron";
import { BehaviorSubject } from "rxjs";
import type { CanvasInterfaceVisibility } from "../model";

export interface GearApparatus<TMap, TChronoLens extends ChronoLens> {
    individuator: Individuator;
    storageKeeper: StorageKeeper;
    signaliumBureau: SignaliumBureau;
    attributionVault: AttributionVault;
    chronoLens: TChronoLens;
    cartomancer: Cartomancer<TMap>;
    toolsStation: ToolsStation<TMap>;
    keysmith: Keysmith;
    translatron: Translatron;
    canvasInterfaceVisibility$: BehaviorSubject<CanvasInterfaceVisibility>;
}

export enum GearTranslationKey {
    GearName = 'gear-name',
    GearShortName = 'gear-short-name',
    GearDescription = 'gear-description',
};

export type GearTranslationTable = TranslationTable<GearTranslationKey>;
