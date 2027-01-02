import { act, renderHook } from "@testing-library/react-native";
import type { GestureResponderEvent } from "react-native";
import { BehaviorSubject } from "rxjs";
import { EditableLine, type MapEditPoint } from "@apparatus";
import type { MobileMap } from "../src/model";
import { useMapEditGestures } from "../src/machine-ward/useMapEditGestures";

const eventAt = (locationX: number, locationY: number) => ({
    nativeEvent: { locationX, locationY, touches: [{}] },
}) as unknown as GestureResponderEvent;

it("previews an edge split, discards a cancelled drag and commits a released drag once", async () => {
    const map = {
        map$: new BehaviorSubject({ project: async (point: MapEditPoint) => point, unproject: async (point: MapEditPoint) => point }),
        mapSize$: new BehaviorSubject({ width: 300, height: 300 }),
        cameraMoving$: new BehaviorSubject(false),
        onPressHandlers$: new BehaviorSubject(new Map()),
        onLongPressHandlers$: new BehaviorSubject(new Map()),
        onPanResponderShouldStartHandlers$: new BehaviorSubject(new Map()),
        onPanResponderStartHandlers$: new BehaviorSubject(new Map()),
        onPanResponderMoveHandlers$: new BehaviorSubject(new Map()),
        onPanResponderEndHandlers$: new BehaviorSubject(new Map()),
    } as unknown as MobileMap;
    const editor = new EditableLine((): { points: MapEditPoint[] } => ({ points: [[0, 0], [100, 0]] }));
    editor.editTool$.next("select");
    const preview = jest.fn();
    const hook = await renderHook(() => useMapEditGestures("test-editor", map, editor, "select", undefined, preview));
    const [claim] = map.onPanResponderShouldStartHandlers$.value.values();
    const [start] = map.onPanResponderStartHandlers$.value.values();
    const [move] = map.onPanResponderMoveHandlers$.value.values();
    const [end] = map.onPanResponderEndHandlers$.value.values();

    expect(claim(eventAt(50, 0))).toBe(true);
    await act(() => start(eventAt(50, 0)));
    expect(preview).toHaveBeenLastCalledWith({ target: { edge: 0 }, point: [50, 0], provisional: true });
    await act(() => move(eventAt(50, 20)));
    await act(() => end(eventAt(50, 20), true));
    expect(editor.draft$.value.points).toEqual([[0, 0], [100, 0]]);
    expect(editor.historyAvailability$.value.canUndo).toBe(false);

    expect(claim(eventAt(50, 0))).toBe(true);
    await act(() => start(eventAt(50, 0)));
    await act(() => move(eventAt(50, 20)));
    await act(() => end(eventAt(50, 30)));
    expect(editor.draft$.value.points).toEqual([[0, 0], [50, 30], [100, 0]]);
    expect(editor.selected$.value).toBeNull();
    editor.undo();
    expect(editor.draft$.value.points).toEqual([[0, 0], [100, 0]]);
    await act(async () => {
        map.cameraMoving$.next(false);
    });
    expect(claim(eventAt(100, 0))).toBe(true);
    map.cameraMoving$.next(true);
    await act(() => start(eventAt(100, 0)));
    await act(() => move(eventAt(90, 20)));
    await act(() => end(eventAt(90, 20)));
    expect(editor.draft$.value.points).toEqual([[0, 0], [90, 20]]);

    await act(async () => {
        map.cameraMoving$.next(false);
    });
    expect(claim(eventAt(90, 20))).toBe(true);
    await act(() => start(eventAt(90, 20)));
    await act(() => move(eventAt(70, 30)));
    await act(async () => {
        const release = end(eventAt(70, 30));
        editor.cancelGesture$.next();
        await release;
    });
    expect(editor.draft$.value.points).toEqual([[0, 0], [90, 20]]);
    await hook.unmount();
    expect(map.onPanResponderStartHandlers$.value.size).toBe(0);
});
