/** Leaves (the app's points) for each thing done. */
export const LEAVES = {
    perMinute: 2,
    perPage: 1,
    goal: 25,
    book: 150,
    mission: 15,
};

/** A page that took less than this was skipped, not read. */
export const MIN_PAGE_MS = 2500;

/** Reading stops counting after this long without a touch. */
export const IDLE_MS = 3 * 60_000;

export const NIGHT_HOUR = 23;
export const EARLY_HOUR = 7;
