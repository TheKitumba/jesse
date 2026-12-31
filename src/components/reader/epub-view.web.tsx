import React, { forwardRef } from "react";
import { View } from "react-native";

import type { StartAt, PageStyle } from "@/components/reader/reader-script";
import { Txt } from "@/components/ui/txt";

export interface ReaderHandle {
    next: () => void;
    prev: () => void;
    goTo: (chapter: number, start: StartAt) => void;
    clearSelection: () => void;
}

/** Reading happens on the phone; the web build only shows the app around it. */
export const EpubView = forwardRef<ReaderHandle, { style: PageStyle }>(function EpubView({ style }, _ref) {
    return (
        <View style={{ flex: 1, backgroundColor: style.bg }} className="items-center justify-center p-8">
            <Txt className="text-center text-mute">Os EPUBs abrem na app do telemóvel.</Txt>
        </View>
    );
});
