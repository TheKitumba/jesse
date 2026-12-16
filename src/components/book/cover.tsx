import React, { useState } from "react";
import { Image, Platform, View, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { GeneratedCover } from "@/components/book/generated-cover";
import { PdfPage } from "@/components/book/pdf-page";
import { useBookUri } from "@/hooks/use-book-uri";
import type { Book } from "@/stores/library-store";

export const COVER_RATIO = 1.5;

const SHADOW: ViewStyle =
    Platform.OS === "web"
        ? { boxShadow: "0 6px 18px rgba(0,0,0,0.18)" }
        : {
              shadowColor: "#000000",
              shadowOpacity: 0.22,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 6 },
              elevation: 6,
          };

type CoverProps = {
    book: Pick<Book, "id" | "kind" | "title" | "author" | "cover" | "file">;
    width: number;
    shadow?: boolean;
};

/** A book as an object: its cover, rounded a little, a crease near the spine and a soft shadow. */
export function Cover({ book, width, shadow = true }: CoverProps) {
    const height = Math.round(width * COVER_RATIO);
    const uri = useBookUri(book.id);
    const [pdfReady, setPdfReady] = useState(false);
    const radius = Math.max(3, width * 0.035);
    return (
        <View style={[{ width, height, borderRadius: radius, backgroundColor: "#E9E9EC" }, shadow ? SHADOW : null]}>
            <View style={{ width, height, borderRadius: radius, overflow: "hidden", backgroundColor: "#E9E9EC" }}>
                {book.cover ? (
                    <Image source={{ uri: uri(book.cover) }} style={{ width, height }} resizeMode="cover" />
                ) : (
                    <GeneratedCover title={book.title} author={book.author} width={width} height={height} />
                )}
                {book.kind === "pdf" && book.file ? (
                    <View
                        style={{
                            position: "absolute",
                            inset: 0,
                            backgroundColor: pdfReady ? "#FFFFFF" : "transparent",
                        }}
                    >
                        <PdfPage uri={uri(book.file)} width={width} height={height} onReady={() => setPdfReady(true)} />
                    </View>
                ) : null}
                <Svg width={width} height={height} style={{ position: "absolute" }} pointerEvents="none">
                    <Defs>
                        <LinearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
                            <Stop offset="0" stopColor="#000000" stopOpacity={0.22} />
                            <Stop offset="0.035" stopColor="#FFFFFF" stopOpacity={0.28} />
                            <Stop offset="0.07" stopColor="#000000" stopOpacity={0.12} />
                            <Stop offset="0.12" stopColor="#000000" stopOpacity={0} />
                        </LinearGradient>
                    </Defs>
                    <Rect width={width} height={height} fill="url(#spine)" />
                </Svg>
            </View>
        </View>
    );
}
