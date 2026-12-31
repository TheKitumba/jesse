package com.github.barteksc.pdfviewer;

import android.graphics.RectF;
import android.util.SizeF;

/** Where pages are on screen. The viewer keeps that to its own package, hence this one. */
public final class PageGeometry {
    private PageGeometry() {}

    public static boolean ready(PDFView view) {
        return view.pdfFile != null && !view.isRecycled();
    }

    /** The page's place in the view, or null when there's no such page. */
    public static RectF pageRect(PDFView view, int page) {
        PdfFile file = view.pdfFile;
        if (file == null || page < 0 || page >= file.getPagesCount()) return null;
        float zoom = view.getZoom();
        SizeF size = file.getScaledPageSize(page, zoom);
        float along = file.getPageOffset(page, zoom);
        float across = file.getSecondaryPageOffset(page, zoom);
        float left = view.getCurrentXOffset() + (view.isSwipeVertical() ? across : along);
        float top = view.getCurrentYOffset() + (view.isSwipeVertical() ? along : across);
        return new RectF(left, top, left + size.getWidth(), top + size.getHeight());
    }

    /** The page under a point of the view, or -1. */
    public static int pageAt(PDFView view, float x, float y) {
        PdfFile file = view.pdfFile;
        if (file == null) return -1;
        float along = view.isSwipeVertical() ? y - view.getCurrentYOffset() : x - view.getCurrentXOffset();
        int page = file.getPageAtOffset(along, view.getZoom());
        RectF rect = pageRect(view, page);
        return rect != null && rect.contains(x, y) ? page : -1;
    }
}
