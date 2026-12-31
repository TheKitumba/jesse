import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { ComponentType, ReactNode, Ref } from "react";
import type { ViewProps } from "react-native";

export interface PdfPassage {
    /** 1-based. */
    page: number;
    /** Characters of the page's text. */
    start: number;
    end: number;
    text: string;
}

export interface PdfMarksHandle {
    /** The highlight under a point of the view. */
    markAt: (x: number, y: number) => Promise<string | null>;
    clearSelection: () => Promise<void>;
    /** Copies the selected text and lets go of it. */
    copySelection: () => Promise<void>;
}

interface PdfMarksProps extends ViewProps {
    ref?: Ref<PdfMarksHandle>;
    /** The file being shown. */
    uri: string;
    marks: { id: string; page: number; start: number; end: number; color: string }[];
    /** Text selected; empty when the selection is gone. */
    onSelect: (event: { nativeEvent: { passages: PdfPassage[] } }) => void;
    children: ReactNode;
}

/** Goes around a react-native-pdf view. The selection is drawn by the module, on both systems. */
export const PdfMarksView: ComponentType<PdfMarksProps> | null = requireOptionalNativeModule("PdfMarks")
    ? requireNativeView<PdfMarksProps>("PdfMarks")
    : null;
