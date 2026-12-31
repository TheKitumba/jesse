import { create } from "zustand";
import { persist } from "zustand/middleware";

import { addMark, type Mark, type Passage } from "@/engine/marks";
import { storage } from "@/stores/hydration";

interface MarksState {
    /** Highlights by book, in reading order. */
    marks: Record<string, Mark[]>;
    add: (bookId: string, passages: Passage[], color: string) => void;
    paint: (bookId: string, id: string, color: string) => void;
    erase: (bookId: string, id: string) => void;
    /** Everything marked in a book that left the shelf. */
    forget: (bookId: string) => void;
}

const NONE: Mark[] = [];
export const marksOf = (state: MarksState, bookId: string) => state.marks[bookId] ?? NONE;

export const useMarksStore = create<MarksState>()(
    persist(
        (set) => {
            const change = (bookId: string, next: (marks: Mark[]) => Mark[]) =>
                set((state) => ({ marks: { ...state.marks, [bookId]: next(marksOf(state, bookId)) } }));
            return {
                marks: {},
                add: (bookId, passages, color) =>
                    change(bookId, (marks) => {
                        const at = Date.now();
                        const newId = () => `${at.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
                        return passages.reduce(
                            (all, passage) => addMark(all, { ...passage, id: newId(), color, at }),
                            marks
                        );
                    }),
                paint: (bookId, id, color) =>
                    change(bookId, (marks) => marks.map((mark) => (mark.id === id ? { ...mark, color } : mark))),
                erase: (bookId, id) => change(bookId, (marks) => marks.filter((mark) => mark.id !== id)),
                forget: (bookId) =>
                    set(({ marks }) => {
                        const { [bookId]: _gone, ...rest } = marks;
                        return { marks: rest };
                    }),
            };
        },
        { name: "jesse-marks", storage: storage() }
    )
);
