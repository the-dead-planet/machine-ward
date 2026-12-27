import { ComponentType, RefObject } from "react";
import { BehaviorSubject } from "rxjs";
import { TranslationId } from "../translatron";
import type { ButtonBadge, IconMotion, Icons } from "@ui";

export type ToolPanelPlacement = 'right' | 'left' | 'bottom';
export type ToolIconPlacement = 'right' | 'left';
export type ToolIconVisibility = 'shown' | 'hidden';
export type ToolIconTooltip = TranslationId | ((value: string | null, icon?: string) => TranslationId);
export type ReservedToolbar = 'topBar' | 'notices' | 'bottomPanel';

export interface ToolPanelProps<TMap> {
    map: TMap;
    placement: ToolPanelPlacement;
}

export interface ToolPanel<TMap> {
    icon: string;
    placement$: BehaviorSubject<ToolPanelPlacement>;
    title: TranslationId;
    headerComponent?: ComponentType<ToolPanelProps<TMap>>;
    contentComponent: ComponentType<ToolPanelProps<TMap>>;
}

export interface ObservedToolPanel<TMap> {
    id: string;
    icon: string;
    title: TranslationId;
    placement: ToolPanelPlacement;
    headerComponent?: ComponentType<ToolPanelProps<TMap>>;
    contentComponent: ComponentType<ToolPanelProps<TMap>>;
}

export interface ToolIconBadge {
    content: ButtonBadge<(typeof Icons.NounProject)[keyof typeof Icons.NounProject]>;
    tooltip?: TranslationId;
}

export interface ToolIcon<TMap> {
    badge$: BehaviorSubject<ToolIconBadge | undefined>;
    anchorRef$: BehaviorSubject<ToolIconAnchorRef>;
    icon$: BehaviorSubject<string | undefined>;
    value$: BehaviorSubject<string | null>;
    placement$: BehaviorSubject<ToolIconPlacement>;
    disabled$: BehaviorSubject<boolean>;
    tooltip: ToolIconTooltip;
    onClick?: (map: TMap) => void;
    active$: BehaviorSubject<boolean>;
    visibility$: BehaviorSubject<ToolIconVisibility>;
    iconMotion$: BehaviorSubject<IconMotion | undefined>;
    order: number;
    rotate$: BehaviorSubject<number>;
    pitch$: BehaviorSubject<number>;
}

export interface ObservedToolIcon<TMap> {
    badge$: BehaviorSubject<ToolIconBadge | undefined>;
    id: string;
    anchorRef$: BehaviorSubject<ToolIconAnchorRef>;
    icon?: string;
    tooltip: ToolIconTooltip;
    placement: ToolIconPlacement;
    value$: BehaviorSubject<string | null>;
    disabled$: BehaviorSubject<boolean>;
    active$: BehaviorSubject<boolean>;
    visibility: ToolIconVisibility;
    iconMotion?: IconMotion;
    order: number;
    rotate$: BehaviorSubject<number>;
    pitch$: BehaviorSubject<number>;
    onClick?: (map: TMap) => void;
}

export interface ToolPopup<TMap> {
    icon?: string;
    title: TranslationId;
    contentComponent: ComponentType<ToolPopupProps<TMap>>;
    onClose: () => void;
}

export interface ToolPopupProps<TMap> {
    map?: TMap;
    onClose: () => void;
}

export interface ToolbarTuningPopupProps<TMap> extends ToolPopupProps<TMap> {
    anchor: ToolIconAnchorRef;
}

export interface ToolbarTuningContribution<TMap> {
    id: string;
    side: ToolIconPlacement;
    title: TranslationId;
    contentComponent: ComponentType<ToolbarTuningPopupProps<TMap>>;
    order?: number;
}

export interface TopToolsProps<TMap> {
    map: TMap;
}

export interface ToolbarSizeRef {
    current: {
        clientHeight: number;
        clientWidth: number;
    } | null;
}

/**
 * The tool icon button element. Both web (HTMLElement) and mobile (RN HostInstance)
 * expose `getBoundingClientRect(): DOMRect`, so consumers can position anchored popovers
 * without platform casts.
 */
export interface ToolIconAnchor {
    getBoundingClientRect(): {
        height: number;
        width: number;
        left: number;
        right: number;
        top: number;
        bottom: number;
        x: number;
        y: number;
    };
}

export type ToolIconAnchorRef = RefObject<ToolIconAnchor | null>;
