import { Directory, File, Paths } from "expo-file-system";

/**
 * Books live in Documents/books/<id>. Only paths relative to that folder are saved: on iOS the app's folder
 * changes name with each update, so absolute URIs go stale.
 */
const root = () => new Directory(Paths.document, "books");

export const bookDir = (id: string) => new Directory(root(), id);

/** file:// URI of a path inside a book, each segment encoded. */
export function bookUri(id: string, path = ""): string {
    const base = bookDir(id).uri.replace(/\/?$/, "/");
    return base + path.split("/").map(encodeURIComponent).join("/");
}

export function writeBookFile(id: string, path: string, bytes: Uint8Array) {
    const file = new File(bookDir(id), path);
    file.create({ intermediates: true, overwrite: true });
    file.writeSync(bytes);
}

export function deleteBook(id: string) {
    const dir = bookDir(id);
    if (dir.exists) dir.delete();
}

export function freshBookDir(id: string) {
    const dir = bookDir(id);
    if (dir.exists) dir.delete();
    dir.create({ intermediates: true });
    return dir;
}

export const newBookId = () => `b-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
