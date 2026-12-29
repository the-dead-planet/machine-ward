import { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';
import { ThemeMode } from '@ui';
import { AttributionEntry } from "../../attribution-vault";
import type { Language } from "../../translatron/model";

export interface MapStyle {
    label: string;
    mode: ThemeMode;
    style: string | StyleSpecification;
    transformStyle?: (style: StyleSpecification, language: Language, fontDirectory: string) => StyleSpecification;
    attribution?: AttributionEntry | AttributionEntry[];
}
