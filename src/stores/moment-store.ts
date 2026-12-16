import { create } from "zustand";

/** Where a tapped cover was on screen, so the reader can open the book from there. */
export interface Opening {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Outcome {
    bookId: string;
    seconds: number;
    pages: number;
    leaves: number;
    goalReached: boolean;
    goalDone: boolean;
    streak: number;
    finishedBook: boolean;
    levelUp: string | null;
    badges: string[];
}

interface MomentState {
    opening: Opening | null;
    outcome: Outcome | null;
    setOpening: (opening: Opening | null) => void;
    setOutcome: (outcome: Outcome | null) => void;
}

/** What passes from one screen to the next and isn't worth keeping. */
export const useMomentStore = create<MomentState>()((set) => ({
    opening: null,
    outcome: null,
    setOpening: (opening) => set({ opening }),
    setOutcome: (outcome) => set({ outcome }),
}));
