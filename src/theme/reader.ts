/** Page colours of the reader. They follow the book, not the app's light / dark setting. */
export interface PageTheme {
    id: string;
    name: string;
    bg: string;
    ink: string;
    sub: string;
    link: string;
    dark: boolean;
    /** Leaves to unlock; 0 is free. */
    cost: number;
}

export const PAGE_THEMES: PageTheme[] = [
    {
        id: "papel",
        name: "Papel",
        bg: "#FFFFFF",
        ink: "#1C1C1E",
        sub: "#8E8E93",
        link: "#B4480F",
        dark: false,
        cost: 0,
    },
    {
        id: "sepia",
        name: "Sépia",
        bg: "#F8F1E3",
        ink: "#3B2F22",
        sub: "#9A8670",
        link: "#A0522D",
        dark: false,
        cost: 0,
    },
    { id: "noite", name: "Noite", bg: "#141416", ink: "#DCDCDC", sub: "#85858A", link: "#F7A477", dark: true, cost: 0 },
    {
        id: "calmo",
        name: "Calmo",
        bg: "#4A4A4E",
        ink: "#EEEEEE",
        sub: "#B9B9BD",
        link: "#FFC79E",
        dark: true,
        cost: 150,
    },
    {
        id: "pergaminho",
        name: "Pergaminho",
        bg: "#EEE0C2",
        ink: "#2E2418",
        sub: "#8A7656",
        link: "#8B3A0F",
        dark: false,
        cost: 300,
    },
    {
        id: "floresta",
        name: "Floresta",
        bg: "#1D2A22",
        ink: "#D6E4D3",
        sub: "#8BA08D",
        link: "#9FD8A8",
        dark: true,
        cost: 600,
    },
    {
        id: "oceano",
        name: "Oceano",
        bg: "#0F1E2E",
        ink: "#D4E3F0",
        sub: "#7F98AE",
        link: "#8CC8FF",
        dark: true,
        cost: 1000,
    },
    {
        id: "breu",
        name: "Breu",
        bg: "#000000",
        ink: "#BDBDBD",
        sub: "#6E6E73",
        link: "#F08549",
        dark: true,
        cost: 1500,
    },
];

export const findTheme = (id: string) => PAGE_THEMES.find((theme) => theme.id === id) ?? PAGE_THEMES[0];

export interface PageFont {
    id: string;
    name: string;
    /** CSS font-family; null keeps the book's own. */
    css: string | null;
    /** Family used to preview it in the app. */
    preview: string | undefined;
}

export const PAGE_FONTS: PageFont[] = [
    { id: "livro", name: "Do livro", css: null, preview: undefined },
    {
        id: "serifa",
        name: "Serifa",
        css: "Charter, 'Iowan Old Style', Georgia, 'Noto Serif', serif",
        preview: "Georgia",
    },
    {
        id: "classica",
        name: "Clássica",
        css: "'Iowan Old Style', Palatino, 'Palatino Linotype', 'Book Antiqua', serif",
        preview: "Palatino",
    },
    {
        id: "sem-serifa",
        name: "Sem serifa",
        css: "-apple-system, system-ui, Roboto, 'Helvetica Neue', sans-serif",
        preview: undefined,
    },
];

export const findFont = (id: string) => PAGE_FONTS.find((font) => font.id === id) ?? PAGE_FONTS[1];

export const FONT_SIZES = [14, 16, 18, 20, 22, 25, 28, 32, 36];
export const LINE_HEIGHTS = [
    { value: 1.35, name: "Junto" },
    { value: 1.55, name: "Normal" },
    { value: 1.8, name: "Largo" },
];
export const MARGINS = [
    { value: 18, name: "Estreitas" },
    { value: 30, name: "Normais" },
    { value: 46, name: "Largas" },
];

export interface MarkColor {
    id: string;
    name: string;
    /** On buttons and lists. */
    solid: string;
    /** Behind the text: see-through, so the ink stays readable on any page colour. */
    light: string;
    dark: string;
    /** On PDFs, which multiply it with the page. */
    pdf: string;
}

export const MARK_COLORS: MarkColor[] = [
    {
        id: "amarelo",
        name: "Amarelo",
        solid: "#FFD60A",
        light: "rgba(255,214,10,0.45)",
        dark: "rgba(255,214,10,0.34)",
        pdf: "#FFE76B",
    },
    {
        id: "verde",
        name: "Verde",
        solid: "#5CD67B",
        light: "rgba(92,214,123,0.42)",
        dark: "rgba(92,214,123,0.34)",
        pdf: "#A6EBB6",
    },
    {
        id: "azul",
        name: "Azul",
        solid: "#5AB8FF",
        light: "rgba(90,184,255,0.40)",
        dark: "rgba(90,184,255,0.36)",
        pdf: "#A8D8FF",
    },
    {
        id: "rosa",
        name: "Rosa",
        solid: "#FF7EB0",
        light: "rgba(255,126,176,0.40)",
        dark: "rgba(255,126,176,0.36)",
        pdf: "#FFB8D4",
    },
];

export const findMarkColor = (id: string) => MARK_COLORS.find((color) => color.id === id) ?? MARK_COLORS[0];
