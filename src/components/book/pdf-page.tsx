import React from "react";
import Pdf from "react-native-pdf";

/** The first page of a PDF, drawn by the system: its cover. */
export function PdfPage({
    uri,
    width,
    height,
    onReady,
}: {
    uri: string;
    width: number;
    height: number;
    onReady: () => void;
}) {
    return (
        <Pdf
            source={{ uri }}
            singlePage
            fitPolicy={2}
            scrollEnabled={false}
            enableDoubleTapZoom={false}
            enableTextSelection={false}
            renderActivityIndicator={() => <></>}
            onLoadComplete={onReady}
            style={{ width, height, backgroundColor: "transparent" }}
        />
    );
}
