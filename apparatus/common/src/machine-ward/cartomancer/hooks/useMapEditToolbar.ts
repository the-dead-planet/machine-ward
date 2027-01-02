import { useSubjectState } from "@tinker-chest";
import { Icons, type ButtonGroupOption, type ButtonProps } from "@ui";
import { useTranslate } from "../../translatron";
import { useMachineWard } from "../../useMachineWard";
import { CartomancerTranslationKey as Key, type MapEditTool, type MapEditToolbarControls } from "../model";

export const useMapEditToolbar = (editor: MapEditToolbarControls) => {
    const { cartomancer } = useMachineWard();
    const [tool] = useSubjectState(editor.editTool$);
    const [{ canUndo, canRedo }] = useSubjectState(editor.historyAvailability$);
    const translate = useTranslate();
    const labelFor = (key: Key) => translate({ n: cartomancer.namespace, t: key });
    const toolOptions: ButtonGroupOption<MapEditTool, typeof Icons.NounProject.DrawLine>[] = [
        { value: "select", icon: Icons.NounProject.SelectPoint, label: labelFor(Key.SelectPoint) },
        { value: "draw", icon: Icons.NounProject.DrawLine, label: labelFor(Key.DrawLine) },
    ];
    const actions: (Pick<ButtonProps, "variant" | "color" | "disabled"> & {
        key: Key;
        icon: typeof Icons.NounProject.DrawLine;
        invoke: () => void;
    })[] = [
        { key: Key.UndoEdit, icon: Icons.NounProject.Undo, invoke: editor.undo, variant: "fill-translucent", disabled: !canUndo },
        { key: Key.RedoEdit, icon: Icons.NounProject.Redo, invoke: editor.redo, variant: "fill-translucent", disabled: !canRedo },
        { key: Key.FinishEditing, icon: Icons.NounProject.Done, invoke: editor.close, variant: "ghost", color: "secured" },
    ];

    return {
        tool,
        toolLabel: labelFor(Key.MapEditTool),
        toolOptions: toolOptions.map(option => ({ ...option, tooltip: option.label })),
        selectTool: (value: MapEditTool) => editor.editTool$.next(value),
        actions: actions.map(action => ({ ...action, label: labelFor(action.key) })),
    };
};
