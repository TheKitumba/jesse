import type { SpineItem, TocItem } from "@/books/types";
import { clean, tags, textOf } from "@/books/epub/xml";

/** A path in the zip, from `href` relative to the file at `from`. Leaves out what climbs out of the book. */
export function resolvePath(from: string, href: string): string {
    const clean = safeDecode(href.split("#")[0].split("?")[0]);
    const parts = clean.startsWith("/") ? [] : from.split("/").slice(0, -1);
    for (const part of clean.split("/")) {
        if (!part || part === ".") continue;
        if (part === "..") parts.pop();
        else parts.push(part);
    }
    return parts.join("/");
}

function safeDecode(text: string) {
    try {
        return decodeURIComponent(text);
    } catch {
        return text;
    }
}

export function opfPath(containerXml: string): string | undefined {
    for (const tag of tags(containerXml))
        if (tag.name === "rootfile" && tag.attrs["full-path"]) return tag.attrs["full-path"];
    return undefined;
}

interface ManifestItem {
    id: string;
    path: string;
    type: string;
    properties: string;
}

export interface Package {
    title?: string;
    author?: string;
    cover?: string;
    rtl: boolean;
    spine: string[];
    nav?: string;
    ncx?: string;
}

export function parsePackage(opf: string, opfAt: string): Package {
    const manifest = new Map<string, ManifestItem>();
    const spineIds: string[] = [];
    let coverId: string | undefined;
    let ncxId: string | undefined;
    let rtl = false;
    for (const tag of tags(opf)) {
        if (tag.closing) continue;
        const { attrs } = tag;
        if (tag.name === "item" && attrs.id && attrs.href) {
            manifest.set(attrs.id, {
                id: attrs.id,
                path: resolvePath(opfAt, attrs.href),
                type: (attrs["media-type"] ?? "").toLowerCase(),
                properties: attrs.properties ?? "",
            });
        } else if (tag.name === "itemref" && attrs.idref && attrs.linear !== "no") {
            spineIds.push(attrs.idref);
        } else if (tag.name === "spine") {
            ncxId = attrs.toc;
            rtl = attrs["page-progression-direction"] === "rtl";
        } else if (tag.name === "meta" && attrs.name === "cover" && attrs.content) {
            coverId = attrs.content;
        }
    }
    const items = [...manifest.values()];
    const images = items.filter((item) => item.type.startsWith("image/"));
    const cover =
        items.find((item) => item.properties.split(/\s+/).includes("cover-image")) ??
        (coverId ? manifest.get(coverId) : undefined) ??
        images.find((item) => /cover/i.test(item.id) || /cover/i.test(item.path));
    return {
        title: textOf(opf, "title"),
        author: textOf(opf, "creator"),
        cover: cover?.type.startsWith("image/") ? cover.path : undefined,
        rtl,
        spine: spineIds.map((id) => manifest.get(id)?.path).filter((path): path is string => !!path),
        nav: items.find((item) => item.properties.split(/\s+/).includes("nav"))?.path,
        ncx: (ncxId ? manifest.get(ncxId)?.path : undefined) ?? items.find((item) => item.type.includes("ncx"))?.path,
    };
}

interface Link {
    title: string;
    path: string;
    anchor?: string;
    depth: number;
}

/** Links of the table of contents in an EPUB 3 nav document. */
export function parseNav(xhtml: string, navAt: string): Link[] {
    const start = xhtml.search(/<nav\b[^>]*(?:epub:)?type\s*=\s*["'][^"']*\btoc\b/i);
    const body = start >= 0 ? xhtml.slice(start) : xhtml;
    const links: Link[] = [];
    let depth = 0;
    let open: { href: string; from: number } | null = null;
    for (const tag of tags(body)) {
        if (tag.name === "nav" && tag.closing) break;
        if (tag.name === "ol" || tag.name === "ul") depth += tag.closing ? -1 : 1;
        if (tag.name === "a" && !tag.closing && tag.attrs.href) open = { href: tag.attrs.href, from: tag.end };
        if (tag.name === "a" && tag.closing && open) {
            const title = clean(body.slice(open.from, tag.end - 4));
            if (title) links.push(link(title, navAt, open.href, Math.max(0, depth - 1)));
            open = null;
        }
    }
    return links;
}

/** Links of the table of contents in an EPUB 2 NCX. */
export function parseNcx(xml: string, ncxAt: string): Link[] {
    const links: Link[] = [];
    let depth = -1;
    let title = "";
    let inMap = false;
    let label: number | null = null;
    for (const tag of tags(xml)) {
        if (tag.name === "navmap") inMap = !tag.closing;
        if (!inMap) continue;
        if (tag.name === "navpoint" && !tag.selfClosing) depth += tag.closing ? -1 : 1;
        if (tag.name === "text") {
            if (!tag.closing) label = tag.end;
            else if (label !== null) {
                title = clean(xml.slice(label, tag.end - 7));
                label = null;
            }
        }
        if (tag.name === "content" && tag.attrs.src && title) {
            links.push(link(title, ncxAt, tag.attrs.src, Math.max(0, depth)));
            title = "";
        }
    }
    return links;
}

function link(title: string, from: string, href: string, depth: number): Link {
    const hash = href.indexOf("#");
    return { title, path: resolvePath(from, href), anchor: hash >= 0 ? href.slice(hash + 1) : undefined, depth };
}

export function tocItems(links: Link[], spine: SpineItem[]): TocItem[] {
    const index = new Map(spine.map((item, i) => [item.path, i]));
    return links
        .filter((item) => index.has(item.path))
        .map(({ title, path, anchor, depth }) => ({
            title,
            chapter: index.get(path)!,
            anchor,
            depth: Math.min(depth, 3),
        }));
}
