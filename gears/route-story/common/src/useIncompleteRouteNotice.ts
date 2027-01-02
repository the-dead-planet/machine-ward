import { useEffect } from "react";
import type { BehaviorSubject } from "rxjs";
import { type MarkerImage, useMachineWard, useTranslate } from "@apparatus";
import { useSubjectState } from "@tinker-chest";
import type { ManualRoute } from "./manual-route";
import { RouteStoryTranslationKey as Key } from "./model";

export const useIncompleteRouteNotice = <TImageData>(
    gearId: string,
    editor: ManualRoute,
    images$: BehaviorSubject<MarkerImage<TImageData>[]>,
    openEditor: () => void,
) => {
    const { signaliumBureau } = useMachineWard();
    const [tool] = useSubjectState(editor.editTool$);
    const [{ points }] = useSubjectState(editor.draft$);
    const [images] = useSubjectState(images$);
    const translate = useTranslate();
    const incomplete = tool === null && points.length === 1;
    const message = translate({ n: gearId, t: Key.IncompleteRoute });
    const actionLabel = translate({ n: gearId, t: Key.EditRoute });
    const imageMessage = images.some(image => image.data) ? translate({ n: gearId, t: Key.IncompleteRouteImages }) : "";
    const text = imageMessage ? `${message} ${imageMessage}` : message;

    useEffect(() => {
        if (!incomplete) {
            return;
        }

        const id = `${gearId}.incomplete-route`;
        signaliumBureau.addNotice({ id, type: "hazard", text, action: { label: actionLabel, onPress: openEditor } }, { keepAlive: true });
        return () => signaliumBureau.removeNotice(id);
    }, [actionLabel, gearId, incomplete, openEditor, signaliumBureau, text]);
};
