import { useCallback } from "react";

import { bookUri } from "@/books/files";

/** file:// URIs of a book's files, for components that can't reach the files layer. */
export function useBookUri(id: string) {
    return useCallback((path = "") => bookUri(id, path), [id]);
}
