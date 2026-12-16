import { Asset } from "expo-asset";

import { importBook } from "@/books/import";
import type { BookMeta } from "@/books/types";

/** The welcome book that ships with the app, so the first launch already has something to read. */
export async function importSample(): Promise<BookMeta | null> {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro bundles assets through require.
    const [asset] = await Asset.loadAsync(require("../../assets/books/bem-vindo.epub"));
    if (!asset?.localUri) return null;
    return importBook(asset.localUri, "bem-vindo.epub");
}
