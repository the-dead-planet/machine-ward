import { getKeyBindingLabels, ShortcutStatus } from "../keysmith";
import { SignaliumHint } from "./model";

export const getActiveShortcutHints = (shortcuts: readonly ShortcutStatus[], metaLabel?: string): ReadonlyMap<string, SignaliumHint> =>
    new Map(shortcuts
        .filter((shortcut) => shortcut.active && shortcut.showGuideHint !== false)
        .map((shortcut): [string, SignaliumHint] => [
            shortcut.id,
            {
                text: shortcut.label,
                keys: getKeyBindingLabels(shortcut.binding, metaLabel),
            },
        ]));
