/** A stretch of the text of a chapter (EPUB) or a page (PDF). Counted in characters, so it holds whatever the letter size or the margins. */
export interface Passage {
    /** Spine index (EPUB) or 1-based page (PDF), as in the table of contents. */
    chapter: number;
    start: number;
    end: number;
    /** Exactly the characters from `start` to `end`. */
    text: string;
}

/** A passage the reader highlighted. */
export interface Mark extends Passage {
    id: string;
    color: string;
    at: number;
}

const inOrder = (a: Passage, b: Passage) => a.chapter - b.chapter || a.start - b.start;

/** Adds a mark. The ones it overlaps become part of it, in its colour. */
export function addMark(marks: Mark[], added: Mark): Mark[] {
    let whole = added;
    const apart: Mark[] = [];
    for (const mark of [...marks].sort(inOrder)) {
        if (mark.chapter !== whole.chapter || mark.end <= whole.start || mark.start >= whole.end) apart.push(mark);
        else whole = { ...whole, ...join(mark, whole) };
    }
    return [...apart, whole].sort(inOrder);
}

function join(a: Passage, b: Passage): Pick<Passage, "start" | "end" | "text"> {
    const [first, second] = a.start <= b.start ? [a, b] : [b, a];
    return {
        start: first.start,
        end: Math.max(first.end, second.end),
        text: first.text + second.text.slice(first.end - second.start),
    };
}
