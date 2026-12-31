import React, { forwardRef } from "react";
import { View } from "react-native";

import { Txt } from "@/components/ui/txt";

export interface PdfHandle {
    goTo: (page: number) => void;
    clearSelection: () => void;
    copySelection: () => void;
}

export const canMarkPdf = false;

/** Reading happens on the phone; the web build only shows the app around it. */
export const PdfView = forwardRef<PdfHandle, { bg: string }>(function PdfView({ bg }, _ref) {
    return (
        <View style={{ flex: 1, backgroundColor: bg }} className="items-center justify-center p-8">
            <Txt className="text-center text-mute">Os PDFs abrem na app do telemóvel.</Txt>
        </View>
    );
});
