import { useState } from "react";
import type { RenameProps } from "./model";

export const useRename = ({ name, onRename }: Pick<RenameProps, "name" | "onRename">) => {
    const [draft, setDraft] = useState<string | null>(null);
    const cancel = () => setDraft(null);
    const save = (value: string) => {
        const nextName = value.trim();
        if (nextName && nextName !== name) {
            onRename?.(nextName);
        }
        cancel();
    };

    return { draft, setDraft, cancel, save, start: () => setDraft(name ?? "") };
};
