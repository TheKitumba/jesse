import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import Pdf, { type PdfRef, type TableContent } from "react-native-pdf";

import type { TocItem } from "@/books/types";

export interface PdfHandle {
    goTo: (page: number) => void;
}

type PdfViewProps = {
    uri: string;
    page: number;
    paged: boolean;
    bg: string;
    ink: string;
    onLoad: (pages: number, toc: TocItem[]) => void;
    onPage: (page: number, pages: number) => void;
    onTap: () => void;
};

function flatten(items: TableContent[] = [], depth = 0): TocItem[] {
    return items.flatMap((item) => [
        { title: item.title, chapter: item.pageIdx + 1, depth: Math.min(depth, 3) },
        ...flatten(item.children, depth + 1),
    ]);
}

/** A PDF drawn by the system (PDFKit on iOS, Pdfium on Android): fast, sharp at any zoom. */
export const PdfView = forwardRef<PdfHandle, PdfViewProps>(function PdfView(
    { uri, page, paged, bg, ink, onLoad, onPage, onTap },
    ref
) {
    const pdf = useRef<PdfRef>(null);
    useImperativeHandle(ref, () => ({ goTo: (to) => pdf.current?.setPage(to) }));
    return (
        <Pdf
            key={paged ? "paged" : "scroll"}
            ref={pdf}
            source={{ uri }}
            page={page}
            horizontal={paged}
            enablePaging={paged}
            fitPolicy={paged ? 2 : 0}
            spacing={paged ? 0 : 8}
            minScale={1}
            maxScale={5}
            enableAntialiasing
            enableAnnotationRendering
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            renderActivityIndicator={() => (
                <View>
                    <ActivityIndicator color={ink} />
                </View>
            )}
            onLoadComplete={(pages, _path, _size, toc) => onLoad(pages, flatten(toc))}
            onPageChanged={onPage}
            onPageSingleTap={onTap}
            style={{ flex: 1, backgroundColor: bg }}
        />
    );
});
