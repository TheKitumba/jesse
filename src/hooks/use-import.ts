import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";

import { ImportError, importBook } from "@/books/import";
import { haptics } from "@/lib/haptics";
import { logger } from "@/lib/logger";
import { useLibraryStore } from "@/stores/library-store";

export interface ImportState {
    busy: boolean;
    done: number;
    total: number;
    errors: string[];
    added: string[];
}

const IDLE: ImportState = { busy: false, done: 0, total: 0, errors: [], added: [] };

/** Picks PDFs and EPUBs and puts them in the library. */
export function useImport() {
    const add = useLibraryStore((state) => state.add);
    const [state, setState] = useState<ImportState>(IDLE);

    const pick = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: ["application/pdf", "application/epub+zip", "application/octet-stream"],
            multiple: true,
            copyToCacheDirectory: true,
        });
        if (result.canceled || !result.assets.length) return;
        const assets = result.assets;
        setState({ ...IDLE, busy: true, total: assets.length });
        const errors: string[] = [];
        const added: string[] = [];
        for (const [i, asset] of assets.entries()) {
            try {
                const meta = await importBook(asset.uri, asset.name);
                add(meta);
                added.push(meta.id);
            } catch (error) {
                logger.warn(error);
                errors.push(error instanceof ImportError ? error.message : `${asset.name} não abriu.`);
            }
            setState((now) => ({ ...now, done: i + 1 }));
        }
        if (added.length) haptics.success();
        else haptics.error();
        setState({ busy: false, done: assets.length, total: assets.length, errors, added });
    };

    return { ...state, pick, clear: () => setState(IDLE) };
}
