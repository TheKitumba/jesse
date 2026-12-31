import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { initialWindowMetrics, useSafeAreaInsets } from "react-native-safe-area-context";

import type { TocItem } from "@/books/types";
import { Icon, type IconSource } from "@/components/icon/icon";
import { Cancel01Icon, HighlighterIcon, LeftToRightListBulletIcon, TextFontIcon } from "@/components/icon/icons";
import { BookOpening } from "@/components/reader/book-opening";
import { EpubView, type ReaderHandle } from "@/components/reader/epub-view";
import { GoalToast } from "@/components/reader/goal-toast";
import { LookSheet } from "@/components/reader/look-sheet";
import { MarkBar } from "@/components/reader/mark-bar";
import { MarksSheet } from "@/components/reader/marks-sheet";
import { canMarkPdf, type PdfHandle, PdfView } from "@/components/reader/pdf-view";
import { layoutKey, pageStyle } from "@/components/reader/reader-script";
import { Scrubber } from "@/components/reader/scrubber";
import { TocSheet } from "@/components/reader/toc-sheet";
import { Confetti } from "@/components/ui/confetti";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { percent } from "@/engine/format";
import type { Passage } from "@/engine/marks";
import { bookPage, bookProgress, locate } from "@/engine/position";
import { useBookUri } from "@/hooks/use-book-uri";
import { useReadingSession } from "@/hooks/use-reading-session";
import { useToday } from "@/hooks/use-today";
import { useLibraryStore } from "@/stores/library-store";
import { marksOf, useMarksStore } from "@/stores/marks-store";
import { useMomentStore } from "@/stores/moment-store";
import { todayOf, useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { duration, easing } from "@/theme/motion";
import { findFont, findTheme, type PageTheme } from "@/theme/reader";

const pad = (n: number) => String(n).padStart(5, "0");

function ChromeButton({
    icon,
    label,
    theme,
    onPress,
}: {
    icon: IconSource;
    label: string;
    theme: PageTheme;
    onPress: () => void;
}) {
    return (
        <Tap
            accessibilityLabel={label}
            onPress={onPress}
            hitSlop={6}
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)" }}
        >
            <Icon icon={icon} size={20} color={theme.ink} />
        </Tap>
    );
}

/** Today's minutes against the goal, always in sight while reading. */
function GoalPill({ theme }: { theme: PageTheme }) {
    const day = useToday();
    const saved = useReadingStore((state) => state.today);
    const today = todayOf(saved, day);
    const goal = useSettingsStore((state) => state.dailyGoal);
    const minutes = Math.floor(today.seconds / 60);
    const share = Math.min(1, today.seconds / (goal * 60));
    const r = 8;
    const around = 2 * Math.PI * r;
    const accent = theme.dark ? "#F08549" : "#EE7736";
    return (
        <View
            accessibilityLabel={`${minutes} de ${goal} minutos hoje`}
            className="h-11 flex-row items-center gap-2 rounded-full pl-2.5 pr-4"
            style={{ backgroundColor: theme.dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)" }}
        >
            <Svg width={22} height={22}>
                <Circle cx={11} cy={11} r={r} stroke={`${theme.ink}33`} strokeWidth={3} fill="none" />
                <Circle
                    cx={11}
                    cy={11}
                    r={r}
                    stroke={accent}
                    strokeWidth={3}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={[Math.max(0.01, around * share), around]}
                    transform="rotate(-90 11 11)"
                />
            </Svg>
            <Txt numberOfLines={1} className="font-semibold text-sm" style={{ color: theme.ink }}>
                {today.goalMet ? `${minutes} min ✓` : `${minutes}/${goal} min`}
            </Txt>
        </View>
    );
}

export default function ReaderScreen() {
    useKeepAwake();
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const live = useSafeAreaInsets();
    // Android drops the top inset to 0 while the status bar is hidden; pages must not re-flow on every tap.
    const first = initialWindowMetrics?.insets;
    const insets = { top: Math.max(live.top, first?.top ?? 0), bottom: Math.max(live.bottom, first?.bottom ?? 0) };
    const book = useLibraryStore((state) => state.books[id]);
    const { move, setPages, countChapter, finish } = useLibraryStore.getState();
    const look = useSettingsStore((state) => state.look);
    const pdfPaged = useSettingsStore((state) => state.pdfPaged);
    const streak = useReadingStore((state) => state.streak.count);
    const uri = useBookUri(id);
    const theme = findTheme(look.theme);
    const session = useReadingSession(id, book?.kind ?? "epub");

    const opening = useMomentStore((state) => (state.opening?.id === id ? state.opening : null));
    const setOutcome = useMomentStore((state) => state.setOutcome);
    const [animation, setAnimation] = useState<"open" | "close" | null>(opening ? "open" : null);

    const epub = useRef<ReaderHandle>(null);
    const pdf = useRef<PdfHandle>(null);
    const [chrome, setChrome] = useState(false);
    const [sheet, setSheet] = useState<"look" | "toc" | "marks" | null>(null);
    const marks = useMarksStore((state) => marksOf(state, id));
    const [selected, setSelected] = useState<Passage[]>([]);
    const [touchedMark, setTouchedMark] = useState<string | null>(null);
    const [pageReady, setPageReady] = useState(false);
    const { width } = useWindowDimensions();
    const [here, setHere] = useState({ chapter: book?.position.chapter ?? 0, page: 0, pages: 1 });
    const [pdfToc, setPdfToc] = useState<TocItem[]>([]);
    const [justFinished, setJustFinished] = useState(false);
    const finishedNow = useRef(false);
    const closing = useRef(false);
    const pendingLeave = useRef<(() => void) | null>(null);

    // The style only changes with the settings, so the page isn't restyled on every render.
    const style = useMemo(
        () => pageStyle(theme, look, findFont(look.font).css, insets.top + 36, insets.bottom + 40),
        [theme, look, insets.top, insets.bottom]
    );
    const sizes = useMemo(() => book?.spine?.map((item) => item.size) ?? [], [book?.spine]);

    const layout = layoutKey(style, width);
    const counts = book?.layout?.key === layout ? book.layout.counts : undefined;
    const inBook = bookPage(counts, sizes.length, here.chapter, here.page);
    // One chapter at a time, and not while the look is still being chosen: each change would start over.
    const uncounted = sizes.findIndex((_, chapter) => !counts?.[chapter]);
    const toCount = pageReady && !animation && sheet !== "look" && uncounted >= 0 ? uncounted : null;

    const shown = useSharedValue(0);
    useEffect(() => {
        shown.value = withTiming(chrome ? 1 : 0, {
            duration: chrome ? duration.base : duration.exit,
            easing: chrome ? easing.enter : easing.exit,
        });
    }, [chrome, shown]);
    const topStyle = useAnimatedStyle(() => ({
        opacity: shown.value,
        transform: [{ translateY: (1 - shown.value) * -16 }],
    }));
    const bottomStyle = useAnimatedStyle(() => ({
        opacity: shown.value,
        transform: [{ translateY: (1 - shown.value) * 16 }],
    }));
    const quietStyle = useAnimatedStyle(() => ({ opacity: 1 - shown.value }));

    // Landing on the last page by a jump (scrubber, index) isn't reading it; nor is a book barely opened.
    const jumpedAt = useRef(0);
    const markFinished = () => {
        if (finishedNow.current || Date.now() - jumpedAt.current < 2000) return;
        if ((useLibraryStore.getState().books[id]?.seconds ?? 0) < 60) return;
        if (!finish(id)) return;
        finishedNow.current = true;
        useReadingStore.getState().finishBook(id);
        setJustFinished(true);
    };

    const close = useCallback(() => {
        if (closing.current) return;
        closing.current = true;
        const outcome = session.end(finishedNow.current);
        const leave = () => {
            if (outcome.seconds >= 20 || outcome.pages > 0 || outcome.finishedBook) {
                setOutcome(outcome);
                router.replace("/sessao");
            } else if (router.canGoBack()) router.back();
            else router.replace("/");
        };
        setChrome(false);
        setSheet(null);
        if (opening) {
            setAnimation("close");
            pendingLeave.current = leave;
        } else leave();
    }, [opening, router, session, setOutcome]);

    useEffect(() => {
        const listener = BackHandler.addEventListener("hardwareBackPress", () => {
            close();
            return true;
        });
        return () => listener.remove();
    }, [close]);

    if (!book) {
        return (
            <View className="flex-1 items-center justify-center bg-page p-8">
                <Txt className="text-center text-mute">Este livro já não está na estante.</Txt>
            </View>
        );
    }

    const onEpubPage = (chapter: number, page: number, pages: number) => {
        setHere({ chapter, page, pages });
        setPageReady(true);
        setTouchedMark(null);
        countChapter(id, layout, chapter, pages);
        session.page(`${pad(chapter)}-${pad(page)}`);
        move(
            id,
            { chapter, fraction: pages > 1 ? page / (pages - 1) : 0, page: 1 },
            bookProgress(sizes, chapter, page, pages)
        );
        if (chapter === sizes.length - 1 && page === pages - 1) markFinished();
    };

    const onPdfPage = (page: number, pages: number) => {
        setHere({ chapter: 0, page, pages });
        setTouchedMark(null);
        session.page(pad(page));
        move(id, { chapter: 0, fraction: 0, page }, pages ? page / pages : 0);
        if (page === pages) markFinished();
    };

    const progress =
        book.kind === "pdf"
            ? here.pages
                ? here.page / here.pages
                : 0
            : bookProgress(sizes, here.chapter, here.page, here.pages);
    const chapterTitle = (chapter: number) =>
        book.toc?.reduce<string | undefined>(
            (found, item) => (item.chapter <= chapter ? item.title : found),
            undefined
        );

    const chapterName = (chapter: number) => chapterTitle(chapter) ?? `Capítulo ${chapter + 1}`;

    const seekLabel = (share: number) => {
        if (book.kind === "pdf") return `Página ${Math.max(1, Math.round(share * here.pages))} de ${here.pages}`;
        const { chapter, fraction } = locate(sizes, share);
        const at = bookPage(counts, sizes.length, chapter, Math.round(fraction * ((counts?.[chapter] ?? 1) - 1)));
        return at ? `${chapterName(chapter)} · ${at.page}` : chapterName(chapter);
    };
    const seek = (share: number) => {
        jumpedAt.current = Date.now();
        if (book.kind === "pdf") return pdf.current?.goTo(Math.max(1, Math.round(share * here.pages)));
        const { chapter, fraction } = locate(sizes, share);
        epub.current?.goTo(chapter, { at: "fraction", value: fraction });
    };
    const pick = (item: TocItem) => {
        jumpedAt.current = Date.now();
        setSheet(null);
        setChrome(false);
        if (book.kind === "pdf") pdf.current?.goTo(item.chapter);
        else epub.current?.goTo(item.chapter, item.anchor ? { at: "anchor", value: item.anchor } : { at: "start" });
    };

    const leftInChapter = Math.max(0, here.pages - here.page - 1);
    const left =
        leftInChapter === 0
            ? "Última página do capítulo"
            : leftInChapter === 1
              ? "Falta 1 página no capítulo"
              : `Faltam ${leftInChapter} páginas no capítulo`;
    const quiet =
        book.kind === "pdf" ? `${here.page} de ${here.pages}` : inBook ? `${inBook.page} de ${inBook.total}` : left;
    const pageLine = book.kind === "pdf" ? quiet : inBook ? `Página ${quiet}` : "A contar as páginas…";

    const mark = marks.find((item) => item.id === touchedMark);
    const onSelect = (passages: Passage[]) => {
        setSelected(passages);
        if (!passages.length) return;
        session.touch();
        setTouchedMark(null);
        setChrome(false);
    };
    const onMark = (touched: string) => {
        session.touch();
        setChrome(false);
        setTouchedMark(touched);
    };
    const pickColor = (color: string) => {
        if (selected.length) {
            useMarksStore.getState().add(id, selected, color);
            epub.current?.clearSelection();
            pdf.current?.clearSelection();
            setSelected([]);
        } else if (mark) {
            useMarksStore.getState().paint(id, mark.id, color);
            setTouchedMark(null);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
            <StatusBar style={theme.dark ? "light" : "dark"} hidden={!chrome && !animation} animated />
            <Animated.View entering={opening ? undefined : FadeIn.duration(duration.enter)} style={{ flex: 1 }}>
                {book.kind === "epub" && book.spine?.length ? (
                    <EpubView
                        ref={epub}
                        id={id}
                        spine={book.spine}
                        chapter={book.position.chapter}
                        fraction={book.position.fraction}
                        style={style}
                        marks={marks}
                        toCount={toCount}
                        onCount={(chapter, pages) => countChapter(id, layout, chapter, pages)}
                        onSelect={(passage) => onSelect(passage ? [passage] : [])}
                        onMark={onMark}
                        onPage={onEpubPage}
                        onTap={() => (touchedMark ? setTouchedMark(null) : setChrome((now) => !now))}
                        onTouch={session.touch}
                        onEnd={() => (finishedNow.current ? close() : markFinished())}
                    />
                ) : (
                    <View style={{ flex: 1, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 28 }}>
                        <PdfView
                            ref={pdf}
                            uri={uri(book.file)}
                            page={book.position.page || 1}
                            paged={pdfPaged}
                            bg={theme.bg}
                            ink={theme.ink}
                            marks={marks}
                            onSelect={onSelect}
                            onMark={onMark}
                            onLoad={(pages, toc) => {
                                setPages(id, pages);
                                setPdfToc(toc);
                                setHere((now) => ({ ...now, pages }));
                            }}
                            onPage={onPdfPage}
                            onTap={() => {
                                session.touch();
                                // The tap that lets go of a selection or a highlight does only that.
                                if (selected.length) pdf.current?.clearSelection();
                                else if (touchedMark) setTouchedMark(null);
                                else setChrome((now) => !now);
                            }}
                        />
                    </View>
                )}
            </Animated.View>

            <Animated.View
                pointerEvents="none"
                style={[{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 10 }, quietStyle]}
            >
                <View className="flex-row justify-between px-7">
                    <Txt className="text-xs" style={{ color: theme.sub }}>
                        {quiet}
                    </Txt>
                    <Txt className="text-xs" style={{ color: theme.sub }}>
                        {percent(progress)}
                    </Txt>
                </View>
            </Animated.View>

            <Animated.View
                pointerEvents={chrome ? "box-none" : "none"}
                style={[
                    {
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: 0,
                        paddingTop: insets.top + 6,
                        backgroundColor: theme.bg,
                    },
                    topStyle,
                ]}
            >
                <View className="flex-row items-center gap-2 px-4 pb-3">
                    <ChromeButton icon={Cancel01Icon} label="Fechar o livro" theme={theme} onPress={close} />
                    <View className="flex-1 items-center">
                        <GoalPill theme={theme} />
                    </View>
                    {book.kind === "epub" || canMarkPdf ? (
                        <ChromeButton
                            icon={HighlighterIcon}
                            label="Marcações"
                            theme={theme}
                            onPress={() => setSheet("marks")}
                        />
                    ) : null}
                    <ChromeButton
                        icon={LeftToRightListBulletIcon}
                        label="Índice"
                        theme={theme}
                        onPress={() => setSheet("toc")}
                    />
                    <ChromeButton
                        icon={TextFontIcon}
                        label="Aspeto do texto"
                        theme={theme}
                        onPress={() => setSheet("look")}
                    />
                </View>
            </Animated.View>

            <Animated.View
                pointerEvents={chrome ? "box-none" : "none"}
                style={[
                    {
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        paddingBottom: insets.bottom + 10,
                        backgroundColor: theme.bg,
                    },
                    bottomStyle,
                ]}
            >
                <View className="px-6 pt-3">
                    <Txt
                        numberOfLines={1}
                        className="mb-1 text-center font-semibold text-sm"
                        style={{ color: theme.ink }}
                    >
                        {book.kind === "pdf" ? book.title : (chapterTitle(here.chapter) ?? book.title)}
                    </Txt>
                    <Scrubber value={progress} ink={theme.ink} track={theme.bg} label={seekLabel} onSeek={seek} />
                    <View className="flex-row justify-between">
                        <Txt className="text-xs" style={{ color: theme.sub }}>
                            {pageLine}
                        </Txt>
                        <Txt className="text-xs" style={{ color: theme.sub }}>
                            {percent(progress)} lido
                        </Txt>
                    </View>
                </View>
            </Animated.View>

            {session.goalReached ? (
                <GoalToast streak={streak} onDark={theme.dark} onDone={session.dismissGoal} />
            ) : null}
            {session.goalReached || justFinished ? <Confetti /> : null}
            {justFinished ? (
                <View
                    pointerEvents="box-none"
                    className="absolute inset-x-0 items-center"
                    style={{ bottom: insets.bottom + 60 }}
                >
                    <Tap onPress={close} className="flex-row items-center gap-2 rounded-full bg-accent px-6 py-4">
                        <Txt className="font-bold" style={{ color: "#FFFFFF" }}>
                            🏁 Acabaste o livro! Ver resumo
                        </Txt>
                    </Tap>
                </View>
            ) : null}

            {selected.length || mark ? (
                <MarkBar
                    theme={theme}
                    bottom={insets.bottom + 34}
                    current={selected.length ? undefined : mark?.color}
                    onPick={pickColor}
                    onCopy={selected.length && book.kind === "pdf" ? () => pdf.current?.copySelection() : undefined}
                    onErase={
                        !selected.length && mark
                            ? () => {
                                  useMarksStore.getState().erase(id, mark.id);
                                  setTouchedMark(null);
                              }
                            : undefined
                    }
                />
            ) : null}

            <MarksSheet
                open={sheet === "marks"}
                marks={marks}
                chapterTitle={(chapter) => (book.kind === "pdf" ? `Página ${chapter}` : chapterName(chapter))}
                onPick={(picked) => {
                    jumpedAt.current = Date.now();
                    setSheet(null);
                    setChrome(false);
                    if (book.kind === "pdf") pdf.current?.goTo(picked.chapter);
                    else epub.current?.goTo(picked.chapter, { at: "offset", value: picked.start });
                }}
                onErase={(picked) => useMarksStore.getState().erase(id, picked.id)}
                onClose={() => setSheet(null)}
            />
            <LookSheet open={sheet === "look"} kind={book.kind} onClose={() => setSheet(null)} />
            <TocSheet
                open={sheet === "toc"}
                items={book.kind === "pdf" ? pdfToc : (book.toc ?? [])}
                current={book.kind === "pdf" ? here.page : here.chapter}
                pdf={book.kind === "pdf"}
                onPick={pick}
                onClose={() => setSheet(null)}
            />

            {animation && opening ? (
                <BookOpening
                    book={book}
                    from={opening}
                    mode={animation}
                    onDone={() => {
                        setAnimation(null);
                        if (pendingLeave.current) pendingLeave.current();
                    }}
                />
            ) : null}
        </View>
    );
}
