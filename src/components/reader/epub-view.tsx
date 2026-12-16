import React, { type ComponentRef, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Linking, Platform, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import WebView, { type WebViewMessageEvent } from "react-native-webview";

import { type PageMessage, type PageStyle, readerScript, type StartAt } from "@/components/reader/reader-script";
import type { SpineItem } from "@/books/types";
import { useBookUri } from "@/hooks/use-book-uri";
import { logger } from "@/lib/logger";
import { duration, easing } from "@/theme/motion";

export interface ReaderHandle {
    next: () => void;
    prev: () => void;
    goTo: (chapter: number, start: StartAt) => void;
}

type EpubViewProps = {
    id: string;
    spine: SpineItem[];
    chapter: number;
    fraction: number;
    style: PageStyle;
    /** A page is on screen. */
    onPage: (chapter: number, page: number, pages: number) => void;
    onTap: () => void;
    onTouch: () => void;
    /** Swiped past the last page of the book. */
    onEnd: () => void;
};

const decode = (text: string) => {
    try {
        return decodeURIComponent(text);
    } catch {
        return text;
    }
};

/** An EPUB, one chapter at a time. Chapters were unzipped on import, so each opens straight from the disk. */
export const EpubView = forwardRef<ReaderHandle, EpubViewProps>(function EpubView(
    { id, spine, chapter: initialChapter, fraction, style, onPage, onTap, onTouch, onEnd },
    ref
) {
    const uri = useBookUri(id);
    const web = useRef<ComponentRef<typeof WebView>>(null);
    const [place, setPlace] = useState<{ chapter: number; start: StartAt; n: number }>(() => ({
        chapter: Math.min(initialChapter, spine.length - 1),
        start: fraction > 0 ? { at: "fraction", value: fraction } : { at: "start" },
        n: 0,
    }));
    const ready = useRef(false);
    const veil = useSharedValue(1);
    const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));

    // The style the chapter was opened with; later changes are applied in place.
    const [openedWith, setOpenedWith] = useState(style);
    useEffect(() => {
        if (ready.current)
            web.current?.injectJavaScript(`window.jesse && window.jesse.apply(${JSON.stringify(style)}); true;`);
    }, [style]);

    const goTo = (chapter: number, start: StartAt) => {
        if (chapter < 0 || chapter >= spine.length) return;
        ready.current = false;
        veil.value = withTiming(1, { duration: duration.fast, easing: easing.exit });
        setOpenedWith(style);
        setPlace((now) => ({ chapter, start, n: now.n + 1 }));
    };

    useImperativeHandle(ref, () => ({
        next: () => web.current?.injectJavaScript("window.jesse && window.jesse.next(); true;"),
        prev: () => web.current?.injectJavaScript("window.jesse && window.jesse.prev(); true;"),
        goTo: (chapter, start) => {
            if (chapter === place.chapter && ready.current && start.at !== "end") {
                const call =
                    start.at === "fraction"
                        ? `goToFraction(${start.value})`
                        : start.at === "anchor"
                          ? `goToAnchor(${JSON.stringify(start.value)})`
                          : "goToFraction(0)";
                web.current?.injectJavaScript(`window.jesse && window.jesse.${call}; true;`);
            } else goTo(chapter, start);
        },
    }));

    const openLink = (href: string) => {
        if (/^https?:|^mailto:/i.test(href)) return void Linking.openURL(href).catch(() => undefined);
        const [path, anchor] = decode(href).split("#");
        const chapter = spine.findIndex((item) => path.endsWith(`/${item.path}`));
        if (chapter >= 0) goTo(chapter, anchor ? { at: "anchor", value: anchor } : { at: "start" });
    };

    const onMessage = (event: WebViewMessageEvent) => {
        let message: PageMessage;
        try {
            message = JSON.parse(event.nativeEvent.data);
        } catch {
            return;
        }
        switch (message.type) {
            case "ready":
                ready.current = true;
                veil.value = withTiming(0, { duration: duration.base, easing: easing.enter });
                onPage(place.chapter, message.page, message.pages);
                break;
            case "page":
                onPage(place.chapter, message.page, message.pages);
                break;
            case "edge":
                if (message.dir === 1) {
                    if (place.chapter < spine.length - 1) goTo(place.chapter + 1, { at: "start" });
                    else onEnd();
                } else if (place.chapter > 0) goTo(place.chapter - 1, { at: "end" });
                break;
            case "tap":
                onTap();
                break;
            case "touch":
                onTouch();
                break;
            case "link":
                openLink(message.href);
                break;
            case "error":
                logger.warn("Página do livro:", message.message);
                break;
        }
    };

    const item = spine[place.chapter];
    return (
        <View style={{ flex: 1, backgroundColor: style.bg }}>
            <WebView
                key={`${place.chapter}-${place.n}`}
                ref={web}
                source={{ uri: uri(item.path) }}
                originWhitelist={["*"]}
                allowFileAccess
                allowFileAccessFromFileURLs
                allowUniversalAccessFromFileURLs
                allowingReadAccessToURL={uri()}
                injectedJavaScriptBeforeContentLoaded={readerScript(openedWith, place.start)}
                injectedJavaScriptBeforeContentLoadedForMainFrameOnly
                // The package's iOS, Android and Windows types for onMessage don't agree, which makes the prop `never`.
                {...({ onMessage } as object)}
                scrollEnabled={false}
                bounces={false}
                overScrollMode="never"
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                contentInsetAdjustmentBehavior="never"
                automaticallyAdjustContentInsets={false}
                allowsLinkPreview={false}
                // iOS only: Android's native props expect an array and abort on a plain string.
                {...(Platform.OS === "ios" ? { dataDetectorTypes: "none" as const } : null)}
                setSupportMultipleWindows={false}
                textZoom={100}
                webviewDebuggingEnabled={__DEV__}
                style={{ flex: 1, backgroundColor: style.bg }}
            />
            <Animated.View
                pointerEvents="none"
                style={[
                    { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: style.bg },
                    veilStyle,
                ]}
            />
        </View>
    );
});
