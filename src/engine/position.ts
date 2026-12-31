/** Where the reader is in a book. EPUB: chapter + fraction of it. PDF: page (1-based). */
export interface Position {
    chapter: number;
    /** 0–1 inside the chapter, to restore the page when the layout changes. */
    fraction: number;
    page: number;
}

export const START: Position = { chapter: 0, fraction: 0, page: 1 };

/** Share of the whole book read, weighting each chapter by its size. */
export function bookProgress(sizes: number[], chapter: number, page: number, pages: number): number {
    const total = sizes.reduce((sum, size) => sum + size, 0) || 1;
    const before = sizes.slice(0, chapter).reduce((sum, size) => sum + size, 0);
    const inside = pages > 0 ? (page + 1) / pages : 0;
    return Math.min(1, (before + (sizes[chapter] ?? 0) * inside) / total);
}

/** The chapter and fraction at a share of the whole book (for the scrubber). */
export function locate(sizes: number[], share: number): { chapter: number; fraction: number } {
    const total = sizes.reduce((sum, size) => sum + size, 0) || 1;
    let at = Math.min(1, Math.max(0, share)) * total;
    for (let i = 0; i < sizes.length; i++) {
        if (at <= sizes[i] || i === sizes.length - 1)
            return { chapter: i, fraction: sizes[i] ? Math.min(1, at / sizes[i]) : 0 };
        at -= sizes[i];
    }
    return { chapter: 0, fraction: 0 };
}

/** The page of the whole book, once every chapter has been counted. Pages are 1-based; `page` inside the chapter isn't. */
export function bookPage(
    counts: Record<number, number> | undefined,
    chapters: number,
    chapter: number,
    page: number
): { page: number; total: number } | null {
    if (!counts || !chapters) return null;
    let before = 0;
    let total = 0;
    for (let i = 0; i < chapters; i++) {
        if (!counts[i]) return null;
        if (i < chapter) before += counts[i];
        total += counts[i];
    }
    return { page: Math.min(total, before + page + 1), total };
}
