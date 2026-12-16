export type ColorName =
    | "page"
    | "ink"
    | "onInk"
    | "card"
    | "raised"
    | "sub"
    | "mute"
    | "line"
    | "track"
    | "accent"
    | "accentText"
    | "accentSoft"
    | "ok"
    | "okSoft"
    | "bad"
    | "badSoft";
export type Colors = Record<ColorName, string>;
export const light: Colors;
export const dark: Colors;
