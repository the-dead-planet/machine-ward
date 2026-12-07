import { useState } from "react";

export const useNumberInputDraft = (onChange: (value: number) => void, commitOnBlur: boolean) => {
    const [draft, setDraft] = useState<string | null>(null);

    const change = (text: string) => {
        if (commitOnBlur) {
            setDraft(text);
        } else {
            const value = Number(text);
            if (!Number.isNaN(value)) {
                onChange(value);
            }
        }
    };

    const commit = () => {
        if (draft !== null) {
            const value = Number(draft.replace(',', '.'));
            setDraft(null);
            if (draft.trim() && Number.isFinite(value)) {
                onChange(value);
            }
        }
    };

    return { draft, change, commit };
};
