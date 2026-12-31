import { type PdfMarksHandle, PdfMarksView } from "@modules/pdf-marks";
import React, { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import Pdf, { type PdfRef, type TableContent } from "react-native-pdf";

import type { TocItem } from "@/books/types";
import type { Mark, Passage } from "@/engine/marks";
import { findMarkColor } from "@/theme/reader";

/** Whether text can be selected and highlighted in PDFs on this phone. */
export const canMarkPdf = PdfMarksView !== null;

export interface PdfHandle {
    goTo: (page: number) => void;
    clearSelection: () => void;
    copySelection: () => void;
}

type PdfViewProps = {
    uri: string;
    page: number;
    paged: boolean;
    bg: string;
    ink: string;
    marks: Mark[];
    onSelect: (passages: Passage[]) => void;
    /** A highlight was touched. */
    onMark: (id: string) => void;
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
    { uri, page, paged, bg, ink, marks, onSelect, onMark, onLoad, onPage, onTap },
    ref
) {
    const pdf = useRef<PdfRef>(null);
    const layer = useRef<PdfMarksHandle>(null);
    useImperativeHandle(ref, () => ({
        goTo: (to) => pdf.current?.setPage(to),
        clearSelection: () => void layer.current?.clearSelection().catch(() => undefined),
        copySelection: () => void layer.current?.copySelection().catch(() => undefined),
    }));
    const painted = useMemo(
        () =>
            marks.map(({ id, chapter, start, end, color }) => ({
                id,
                page: chapter,
                start,
                end,
                color: findMarkColor(color).pdf,
            })),
        [marks]
    );
    const tap = async (_page: number, x: number, y: number) => {
        const touched = await layer.current?.markAt(x, y).catch(() => null);
        if (touched) onMark(touched);
        else onTap();
    };

    const view = (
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
            onPageSingleTap={tap}
            style={{ flex: 1, backgroundColor: bg }}
        />
    );
    if (!PdfMarksView) return view;
    return (
        <PdfMarksView
            ref={layer}
            uri={uri}
            style={{ flex: 1 }}
            marks={painted}
            onSelect={({ nativeEvent }) =>
                onSelect(nativeEvent.passages.map(({ page: chapter, ...passage }) => ({ chapter, ...passage })))
            }
        >
            {view}
        </PdfMarksView>
    );
});
