export type BookKind = "pdf" | "epub";

export interface SpineItem {
    /** Path inside the book's folder, decoded. */
    path: string;
    /** Bytes: weights the chapter in the book's progress. */
    size: number;
}

export interface TocItem {
    title: string;
    chapter: number;
    /** Element id inside the chapter. */
    anchor?: string;
    depth: number;
}

/** What importing a file learns about it. */
export interface BookMeta {
    id: string;
    kind: BookKind;
    title: string;
    author?: string;
    /** Path of the main file (PDF) or of the cover image (EPUB), inside the book's folder. */
    file?: string;
    cover?: string;
    spine?: SpineItem[];
    toc?: TocItem[];
    /** Writing direction of the book. */
    rtl?: boolean;
}
