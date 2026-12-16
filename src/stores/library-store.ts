import { create } from "zustand";
import { persist } from "zustand/middleware";

import { deleteBook } from "@/books/files";
import type { BookMeta } from "@/books/types";
import { type Position, START } from "@/engine/position";
import { storage } from "@/stores/hydration";

export interface Book extends BookMeta {
    addedAt: number;
    openedAt?: number;
    finishedAt?: number;
    position: Position;
    /** 0–1 of the whole book. */
    progress: number;
    /** PDF page count, known once opened. */
    pages?: number;
    seconds: number;
    pagesRead: number;
}

interface LibraryState {
    books: Record<string, Book>;
    sampleAdded: boolean;
    add: (meta: BookMeta) => void;
    remove: (id: string) => void;
    open: (id: string) => void;
    move: (id: string, position: Position, progress: number) => void;
    setPages: (id: string, pages: number) => void;
    /** Time and pages spent in a book. */
    spend: (id: string, seconds: number, pages: number) => void;
    /** True the first time the book is finished. */
    finish: (id: string) => boolean;
    unfinish: (id: string) => void;
    sampleDone: () => void;
}

const patch = (state: LibraryState, id: string, change: Partial<Book>) =>
    state.books[id] ? { books: { ...state.books, [id]: { ...state.books[id], ...change } } } : {};

export const useLibraryStore = create<LibraryState>()(
    persist(
        (set, get) => ({
            books: {},
            sampleAdded: false,
            add: (meta) =>
                set(({ books }) => ({
                    books: {
                        ...books,
                        [meta.id]: {
                            ...meta,
                            addedAt: Date.now(),
                            position: START,
                            progress: 0,
                            seconds: 0,
                            pagesRead: 0,
                        },
                    },
                })),
            remove: (id) => {
                deleteBook(id);
                set(({ books }) => {
                    const { [id]: _gone, ...rest } = books;
                    return { books: rest };
                });
            },
            open: (id) => set((state) => patch(state, id, { openedAt: Date.now() })),
            move: (id, position, progress) => set((state) => patch(state, id, { position, progress })),
            setPages: (id, pages) => set((state) => patch(state, id, { pages })),
            spend: (id, seconds, pages) => {
                const book = get().books[id];
                if (book)
                    set((state) =>
                        patch(state, id, { seconds: book.seconds + seconds, pagesRead: book.pagesRead + pages })
                    );
            },
            finish: (id) => {
                const book = get().books[id];
                if (!book || book.finishedAt) return false;
                set((state) => patch(state, id, { finishedAt: Date.now(), progress: 1 }));
                return true;
            },
            unfinish: (id) => set((state) => patch(state, id, { finishedAt: undefined })),
            sampleDone: () => set({ sampleAdded: true }),
        }),
        { name: "jesse-library", storage: storage() }
    )
);

export const byRecent = (a: Book, b: Book) => (b.openedAt ?? b.addedAt) - (a.openedAt ?? a.addedAt);

/** Books started and not finished, most recent first. */
export const reading = (books: Record<string, Book>) =>
    Object.values(books)
        .filter((book) => book.openedAt && !book.finishedAt)
        .sort(byRecent);
