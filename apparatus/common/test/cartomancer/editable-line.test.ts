import { expect } from "chai";
import { EditableLine, formatMapEditPoint, hitEditableLine, type EditableLineDraft } from "../../src/index.js";

describe("Editable line", () => {
    it("displays latitude before longitude with six decimal places", () => {
        expect(formatMapEditPoint([-9.1354328, 38.72])).to.equal("38.720000, -9.135433");
    });

    it("splits, moves, deletes and restores points while editing", () => {
        const editor = new EditableLine<EditableLineDraft>(() => ({ points: [] }));
        editor.append([0, 0]);
        expect(editor.draft$.value.points).to.deep.equal([]);
        editor.editTool$.next("draw");
        editor.append([0, 0]);
        expect(editor.selected$.value).to.be.null;
        editor.selected$.next(0);
        editor.append([100, 0]);
        expect(editor.selected$.value).to.be.null;
        const hit = hitEditableLine(editor.draft$.value.points, [50, 8], 12);
        expect(hit).to.deep.equal({ target: { edge: 0 }, position: [50, 0] });
        editor.place(hit!.target, [50, 8]);
        editor.place({ point: 1 }, [50, 12]);
        expect(editor.selected$.value).to.be.null;
        editor.selected$.next(1);
        editor.removeSelected();
        expect(editor.draft$.value.points).to.deep.equal([[0, 0], [100, 0]]);
        editor.undo();
        expect(editor.draft$.value.points[1]).to.deep.equal([50, 12]);
        editor.undo();
        expect(editor.draft$.value.points[1]).to.deep.equal([50, 8]);
        editor.undo();
        expect(editor.draft$.value.points).to.have.length(2);
        editor.redo();
        expect(editor.draft$.value.points[1]).to.deep.equal([50, 8]);
    });

    it("keeps history when reopening the same draft and clears it when the draft is reset", () => {
        const editor = new EditableLine<EditableLineDraft>(() => ({ points: [] }));
        editor.editTool$.next("draw");
        editor.append([0, 0]);
        editor.append([2, 0]);
        editor.place({ edge: 0 }, [1, 1]);
        editor.close();
        editor.undo();
        expect(editor.draft$.value.points).to.deep.equal([[0, 0], [1, 1], [2, 0]]);

        editor.editTool$.next("select");
        editor.undo();
        expect(editor.draft$.value.points).to.deep.equal([[0, 0], [2, 0]]);
        editor.redo();
        expect(editor.draft$.value.points).to.deep.equal([[0, 0], [1, 1], [2, 0]]);

        editor.reset();
        editor.editTool$.next("draw");
        editor.undo();
        editor.redo();
        expect(editor.draft$.value.points).to.deep.equal([]);
        expect(editor.historyAvailability$.value).to.deep.equal({ canUndo: false, canRedo: false });
    });
});
