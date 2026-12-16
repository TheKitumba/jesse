import { unzipSync } from "fflate";
import { File } from "expo-file-system";

import { opfPath, parseNav, parseNcx, parsePackage, tocItems } from "@/books/epub/parse";
import { clean } from "@/books/epub/xml";
import { deleteBook, freshBookDir, newBookId, writeBookFile } from "@/books/files";
import type { BookMeta } from "@/books/types";
import { titleFromFileName } from "@/engine/format";

export class ImportError extends Error {}

const text = (bytes: Uint8Array | undefined) => (bytes ? new TextDecoder("utf-8").decode(bytes) : "");

/** Copies a picked file into the app and reads what it can about it. EPUBs are unzipped once, here, so opening is instant. */
export async function importBook(uri: string, name: string): Promise<BookMeta> {
    const bytes = await new File(uri).bytes();
    const pdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
    const zip = bytes[0] === 0x50 && bytes[1] === 0x4b; // PK
    const id = newBookId();
    try {
        if (pdf) return importPdf(id, bytes, name);
        if (zip) return importEpub(id, bytes, name);
    } catch (error) {
        deleteBook(id);
        throw error instanceof ImportError ? error : new ImportError(`${name} não abriu: o ficheiro parece estragado.`);
    }
    throw new ImportError(`${name} não é um PDF nem um EPUB.`);
}

function importPdf(id: string, bytes: Uint8Array, name: string): BookMeta {
    freshBookDir(id);
    writeBookFile(id, "book.pdf", bytes);
    return { id, kind: "pdf", title: pdfTitle(bytes) ?? titleFromFileName(name), file: "book.pdf" };
}

/** The /Title of the PDF's info dictionary, when it is plain text. */
function pdfTitle(bytes: Uint8Array): string | undefined {
    const tail = new TextDecoder("latin1").decode(bytes.subarray(Math.max(0, bytes.length - 64_000)));
    const match = /\/Title\s*\(((?:\\.|[^\\)]){2,120})\)/.exec(tail);
    if (!match || /^(untitled|microsoft|document|\s*)$/i.test(match[1]) || /[\x00-\x08]/.test(match[1]))
        return undefined;
    return match[1].replace(/\\(.)/g, "$1").trim();
}

function importEpub(id: string, bytes: Uint8Array, name: string): BookMeta {
    const files = unzipSync(bytes);
    const opfAt = opfPath(text(files["META-INF/container.xml"]));
    const opf = opfAt ? text(files[opfAt]) : "";
    if (!opfAt || !opf) throw new ImportError(`${name} não tem o índice de um EPUB.`);
    const pkg = parsePackage(opf, opfAt);
    if (!pkg.spine.length) throw new ImportError(`${name} não tem capítulos.`);

    freshBookDir(id);
    for (const [path, data] of Object.entries(files)) {
        // Folders, and paths that would land outside the book's folder, are left out.
        if (path.endsWith("/") || path.split("/").includes("..") || path.startsWith("/")) continue;
        writeBookFile(id, path, data);
    }

    const spine = pkg.spine.filter((path) => files[path]).map((path) => ({ path, size: files[path].length }));
    const links = pkg.nav
        ? parseNav(text(files[pkg.nav]), pkg.nav)
        : pkg.ncx
          ? parseNcx(text(files[pkg.ncx]), pkg.ncx)
          : [];
    let toc = tocItems(links, spine);
    if (!toc.length)
        toc = spine.map((item, chapter) => ({ title: chapterTitle(files[item.path], chapter), chapter, depth: 0 }));

    return {
        id,
        kind: "epub",
        title: pkg.title || titleFromFileName(name),
        author: pkg.author,
        cover: pkg.cover && files[pkg.cover] ? pkg.cover : undefined,
        spine,
        toc,
        rtl: pkg.rtl,
    };
}

function chapterTitle(bytes: Uint8Array | undefined, index: number) {
    const html = text(bytes);
    const heading = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(html) ?? /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    return (heading && clean(heading[1])) || `Capítulo ${index + 1}`;
}
