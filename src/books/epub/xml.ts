// Just enough XML for container.xml, the OPF, nav.xhtml and toc.ncx. No DOM: fast and the same on every platform.

export interface Tag {
    name: string;
    attrs: Record<string, string>;
    closing: boolean;
    selfClosing: boolean;
    /** Index right after the tag. */
    end: number;
}

const TAG = /<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
const ATTR = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text: string): string {
    return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, code: string) => {
        if (code[0] === "#") {
            const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
            return Number.isFinite(n) ? String.fromCodePoint(n) : whole;
        }
        return ENTITIES[code.toLowerCase()] ?? whole;
    });
}

/** Local name without the namespace prefix, lower case: "dc:Title" → "title". */
export const local = (name: string) => name.slice(name.indexOf(":") + 1).toLowerCase();

export function* tags(xml: string): Generator<Tag> {
    TAG.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = TAG.exec(xml))) {
        const attrs: Record<string, string> = {};
        ATTR.lastIndex = 0;
        let attr: RegExpExecArray | null;
        while ((attr = ATTR.exec(match[3]))) {
            attrs[local(attr[1])] = decodeEntities(attr[2] ?? attr[3] ?? attr[4] ?? "");
        }
        yield {
            name: local(match[2]),
            attrs,
            closing: match[1] === "/",
            selfClosing: match[4] === "/",
            end: TAG.lastIndex,
        };
    }
}

/** Text of the first element named `name` (namespace ignored), tags inside stripped. */
export function textOf(xml: string, name: string): string | undefined {
    const match = new RegExp(`<(?:[\\w.-]+:)?${name}\\b[^>]*>([\\s\\S]*?)</(?:[\\w.-]+:)?${name}>`, "i").exec(xml);
    return match ? clean(match[1]) : undefined;
}

export const clean = (text: string) =>
    decodeEntities(text.replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ")
        .trim();
