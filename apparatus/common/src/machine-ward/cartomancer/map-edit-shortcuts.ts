import { map, of, Subscription } from "rxjs";
import type { Keysmith } from "../keysmith";
import type { TranslationId } from "../translatron";
import { CartomancerTranslationKey as Key, type MapEditDocument } from "./model";

export const registerMapEditShortcuts = (
    keysmith: Keysmith,
    id: string,
    namespace: string,
    owner: TranslationId,
    editor: MapEditDocument,
) => {
    const undo$ = editor.historyAvailability$.pipe(map(value => value.canUndo));
    const redo$ = editor.historyAvailability$.pipe(map(value => value.canRedo));
    const remove$ = editor.selected$.pipe(map(selected => selected !== null));
    const draw$ = editor.editTool$.pipe(map(tool => tool === "draw"));
    const showCommand = keysmith.primaryModifier === "meta";
    const escape = () => {
        editor.cancelGesture$.next();

        if (editor.selected$.value !== null) {
            editor.selected$.next(null);
        } else {
            editor.close();
        }
    };
    const shortcuts = [
        { binding: { key: 'z', control: true }, key: Key.UndoEdit, available: undo$, execute: editor.undo, showGuideHint: !showCommand },
        { binding: { key: 'z', meta: true }, key: Key.UndoEdit, available: undo$, execute: editor.undo, showGuideHint: showCommand },
        { binding: { key: 'y', control: true }, key: Key.RedoEdit, available: redo$, execute: editor.redo, showGuideHint: !showCommand },
        { binding: { key: 'z', meta: true, shift: true }, key: Key.RedoEdit, available: redo$, execute: editor.redo, showGuideHint: showCommand },
        { binding: { key: 'z', control: true, shift: true }, key: Key.RedoEdit, available: redo$, execute: editor.redo, showGuideHint: false },
        { binding: { key: 'Delete' }, key: Key.DeletePoint, available: remove$, execute: editor.removeSelected },
        { binding: { key: 'Backspace' }, key: Key.DeletePoint, available: remove$, execute: editor.removeSelected },
        { binding: { key: 'Escape' }, key: Key.FinishEditing, available: of(true), execute: escape },
        { binding: { key: 'Enter' }, key: Key.FinishEditing, available: draw$, execute: () => editor.editTool$.next("select") },
    ];
    const subscriptions = new Subscription();
    shortcuts.forEach(({ binding, key, available, execute, showGuideHint }, index) => {
        const label = { n: namespace, t: key };
        subscriptions.add(keysmith.register({
            id: `${id}.${key}.${index}`,
            owner,
            label,
            description: label,
            binding,
            showGuideHint,
            availability$: available,
            execute,
        }));
    });

    return subscriptions;
};
