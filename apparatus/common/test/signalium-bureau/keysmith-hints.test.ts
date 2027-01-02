import { expect } from "chai";
import { describe, it } from "mocha";
import { firstValueFrom } from "rxjs";
import { type ShortcutStatus } from "../../src/machine-ward/keysmith";
import { EditableLine, getActiveShortcutHints, Keysmith, type EditableLineDraft } from "../../src";
import { registerMapEditShortcuts } from "../../src/machine-ward/cartomancer/map-edit-shortcuts";

const shortcut = (overrides: Partial<ShortcutStatus> = {}): ShortcutStatus => ({
    id: "route-story.move-image-backward",
    label: { n: "route-story", t: "move-image-backward" },
    description: { n: "route-story", t: "move-image-step-description" },
    binding: { key: "ArrowLeft" },
    present: true,
    active: true,
    ...overrides,
});

describe("active shortcut hints", () => {
    it("shows the key and action for an active shortcut", () => {
        const hints = getActiveShortcutHints([shortcut()]);

        expect(Array.from(hints.entries())).to.deep.equal([[
            "route-story.move-image-backward",
            {
                text: { n: "route-story", t: "move-image-backward" },
                keys: ["←"],
            },
        ]]);
    });

    it("ignores shortcuts that cannot run", () => {
        expect(getActiveShortcutHints([shortcut({ active: false })]).size).to.equal(0);
    });

    it("shows a single platform-specific hint for Undo and Redo while keeping alternate bindings active", async () => {
        const preferences: Keysmith["primaryModifier"][] = ["control", "meta"];
        for (const modifier of preferences) {
            const keysmith = new Keysmith(modifier);
            const editor = new EditableLine<EditableLineDraft>(() => ({ points: [] }));
            editor.editTool$.next("draw");
            editor.append([0, 0]);
            const registration = registerMapEditShortcuts(keysmith, "test", "cartomancer", { n: "test", t: "editor" }, editor);
            const usesCommand = modifier === "meta";
            const historyHints = async (label: string) => Array.from(
                getActiveShortcutHints(await firstValueFrom(keysmith.shortcuts$), usesCommand ? "Cmd" : undefined).values(),
            ).filter(hint => hint.text.t === label).map(hint => hint.keys);

            try {
                expect(await historyHints("undo-edit")).to.deep.equal([[usesCommand ? "Cmd" : "Ctrl", "Z"]]);
                expect(keysmith.handleKey({ key: "z", control: usesCommand, meta: !usesCommand })).to.be.true;
                expect(await historyHints("redo-edit")).to.deep.equal([usesCommand ? ["Shift", "Cmd", "Z"] : ["Ctrl", "Y"]]);
                expect(keysmith.handleKey({ key: "z", control: true, shift: true })).to.be.true;
                expect(editor.draft$.value.points).to.deep.equal([[0, 0]]);
            } finally {
                registration.unsubscribe();
            }
        }
    });
});
