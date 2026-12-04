import { useState } from "react";
import type { FileInputProps } from "./model";

export const useFileInputRename = ({ fileName, onRename }: Pick<FileInputProps<unknown>, "fileName" | "onRename">) => {
    const [draft, setDraft] = useState<string | null>(null);
    const cancel = () => setDraft(null);
    const save = (value: string) => {
        const name = value.trim();
        if (name && name !== fileName) {
            onRename?.(name);
        }
        cancel();
    };

    return { draft, setDraft, cancel, save, start: () => setDraft(fileName ?? "") };
};
