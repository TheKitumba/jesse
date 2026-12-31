import { MARK_COLORS, type PageTheme } from "@/theme/reader";

/** What the page looks like, as the script inside the WebView needs it. */
export interface PageStyle {
    bg: string;
    ink: string;
    link: string;
    font: string | null;
    size: number;
    lineHeight: number;
    margin: number;
    justify: boolean;
    /** Room for the status bar and the page number. */
    top: number;
    bottom: number;
    /** Highlighter colours, by id. */
    marks: Record<string, string>;
}

/** What decides how many pages a chapter has: everything but the colours. */
export const layoutKey = (style: PageStyle, width: number) =>
    [width, style.font, style.size, style.lineHeight, style.margin, style.justify, style.top, style.bottom].join("|");

export type StartAt =
    | { at: "start" }
    | { at: "end" }
    | { at: "fraction"; value: number }
    | { at: "anchor"; value: string }
    /** Character of the chapter's text. */
    | { at: "offset"; value: number };

/** Messages the page sends back. */
export type PageMessage =
    | { type: "ready"; page: number; pages: number }
    | { type: "page"; page: number; pages: number }
    | { type: "edge"; dir: 1 | -1 }
    | { type: "tap" }
    | { type: "touch" }
    /** Text was selected; without it, the selection is gone. */
    | { type: "selection"; passage?: { start: number; end: number; text: string } }
    /** A highlight was touched. */
    | { type: "mark"; id: string }
    | { type: "link"; href: string }
    | { type: "error"; message: string };

export const pageStyle = (
    theme: PageTheme,
    look: { size: number; lineHeight: number; margin: number; justify: boolean },
    font: string | null,
    top: number,
    bottom: number
): PageStyle => ({
    bg: theme.bg,
    ink: theme.ink,
    link: theme.link,
    font,
    size: look.size,
    lineHeight: look.lineHeight,
    margin: look.margin,
    justify: look.justify,
    top,
    bottom,
    marks: Object.fromEntries(MARK_COLORS.map((color) => [color.id, theme.dark ? color.dark : color.light])),
});

/**
 * Runs inside each chapter before it is parsed. Lays the chapter out in columns as wide as the screen, so a page
 * is one column, and moves between them with a transform: the page follows the finger and settles with the
 * app's easing. Everything that changes (size, theme, font) is applied in place, keeping the reader's place.
 * With `counting`, the page is never seen: it only says how many pages the chapter has once everything loaded.
 */
export function readerScript(style: PageStyle, start: StartAt, counting = false): string {
    return `(function () {
  try {
  if (window.jesse) return;
  var NS = "http://www.w3.org/1999/xhtml";
  var S = ${JSON.stringify(style)};
  var START = ${JSON.stringify(start)};
  var COUNTING = ${counting};
  var EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  var W = window.innerWidth, page = 0, pages = 1, ready = false;
  var post = function (m) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m)); };

  var el = document.createElementNS(NS, "style");
  el.id = "jesse-style";
  function css() {
    var m = S.margin, family = S.font ? "font-family:" + S.font + " !important;" : "";
    return [
      "html{background:" + S.bg + " !important;height:100vh !important;width:100vw !important;overflow:hidden !important;-webkit-text-size-adjust:100% !important;font-size:" + S.size + "px !important;}",
      "body{margin:0 !important;box-sizing:border-box !important;height:100vh !important;width:100vw !important;max-width:none !important;min-height:0 !important;",
      "padding:" + S.top + "px " + m + "px " + S.bottom + "px " + m + "px !important;",
      "-webkit-column-width:calc(100vw - " + 2 * m + "px) !important;column-width:calc(100vw - " + 2 * m + "px) !important;",
      "-webkit-column-gap:" + 2 * m + "px !important;column-gap:" + 2 * m + "px !important;column-fill:auto !important;",
      "background:transparent !important;color:" + S.ink + " !important;font-size:1rem !important;line-height:" + S.lineHeight + " !important;",
      "overflow:visible !important;will-change:transform;-webkit-tap-highlight-color:transparent;" + family + "}",
      "body *{color:inherit !important;background-color:transparent !important;max-width:100% !important;}",
      "body,body *{-webkit-user-select:text !important;user-select:text !important;}",
      "a,img,svg{-webkit-touch-callout:none;}",
      Object.keys(S.marks).map(function (id) {
        return "body span.jesse-mark[data-color='" + id + "']{background-color:" + S.marks[id] + " !important;border-radius:3px;}";
      }).join("\\n"),
      "p,li,dd,dt,blockquote{font-size:1em !important;line-height:inherit !important;}",
      S.font ? "body p,body div,body span,body li,body a,body em,body i,body b,body strong,body blockquote,body td{" + family + "}" : "",
      S.justify ? "p{text-align:justify !important;-webkit-hyphens:auto !important;hyphens:auto !important;}" : "p{text-align:left !important;}",
      "img,svg,video,image{max-width:100% !important;max-height:calc(100vh - " + (S.top + S.bottom + 8) + "px) !important;height:auto;object-fit:contain;-webkit-column-break-inside:avoid;break-inside:avoid;}",
      "a,a *{color:" + S.link + " !important;text-decoration:none !important;}",
      "h1,h2,h3,h4{-webkit-column-break-after:avoid;break-after:avoid;line-height:1.25 !important;}",
      "#jesse-end{display:inline-block;width:1px;height:1px;}"
    ].join("\\n");
  }
  el.textContent = css();
  // An XHTML chapter has no root element yet when this runs: the style goes in as soon as there is one.
  // Book chapters rarely say how wide the screen is; without this the page is laid out 980px wide and shrunk.
  var viewport = document.createElementNS(NS, "meta");
  viewport.setAttribute("name", "viewport");
  viewport.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");
  function mount() {
    var parent = document.head || document.documentElement;
    if (!parent) return false;
    if (viewport.parentNode !== parent) parent.insertBefore(viewport, parent.firstChild);
    if (el.parentNode !== parent) parent.appendChild(el);
    return true;
  }
  if (!mount()) {
    var watch = new MutationObserver(function () { if (mount()) watch.disconnect(); });
    watch.observe(document, { childList: true, subtree: true });
  }

  function body() { return document.body; }
  function place(x, animate) {
    var b = body(); if (!b) return;
    b.style.transition = animate ? "transform 420ms " + EASE : "none";
    b.style.transform = "translate3d(" + x + "px,0,0)";
  }
  function measure() {
    var b = body(); if (!b) return;
    W = window.innerWidth;
    var end = document.getElementById("jesse-end");
    if (!end) { end = document.createElementNS(NS, "span"); end.id = "jesse-end"; b.appendChild(end); }
    var keep = b.style.transform; b.style.transition = "none"; b.style.transform = "none";
    // The empty mark at the end of the chapter sits in the last column.
    pages = Math.max(1, Math.floor(end.getBoundingClientRect().left / W) + 1);
    b.style.transform = keep;
  }
  function goTo(p, animate) {
    page = Math.max(0, Math.min(pages - 1, p));
    place(-page * W, animate);
    post({ type: "page", page: page, pages: pages });
  }
  function fraction() { return pages > 1 ? page / (pages - 1) : 0; }

  // Highlights are kept as character offsets in the chapter's text, which wrapping it in spans doesn't change.
  function texts() {
    var walker = document.createTreeWalker(body(), 4 | 8, null), list = [], at = 0, node;
    while ((node = walker.nextNode())) { list.push({ node: node, at: at }); at += node.data.length; }
    return list;
  }
  function offsetOf(node, offset) {
    var before = document.createRange();
    before.selectNodeContents(body());
    before.setEnd(node, offset);
    return before.toString().length;
  }
  function setMarks(marks) {
    var b = body(); if (!b) return;
    Array.prototype.slice.call(b.querySelectorAll("span.jesse-mark")).forEach(function (span) {
      while (span.firstChild) span.parentNode.insertBefore(span.firstChild, span);
      span.parentNode.removeChild(span);
    });
    b.normalize();
    marks.forEach(function (mark) {
      texts().forEach(function (item) {
        var from = Math.max(0, mark.start - item.at), to = Math.min(item.node.data.length, mark.end - item.at);
        // Blanks between paragraphs, rows or list items stay as they are: a span there would break the layout.
        if (from >= to || !/\\S/.test(item.node.data)) return;
        var part = from > 0 ? item.node.splitText(from) : item.node;
        if (to - from < part.data.length) part.splitText(to - from);
        var span = document.createElementNS(NS, "span");
        span.setAttribute("class", "jesse-mark");
        span.setAttribute("data-id", mark.id);
        span.setAttribute("data-color", mark.color);
        part.parentNode.insertBefore(span, part);
        span.appendChild(part);
      });
    });
  }
  function goToOffset(offset) {
    var found = null;
    texts().forEach(function (item) {
      if (!found && offset < item.at + item.node.data.length) found = { node: item.node, at: offset - item.at };
    });
    if (!found) return goTo(0, false);
    var range = document.createRange();
    range.setStart(found.node, found.at); range.setEnd(found.node, found.at + 1);
    goTo(pageOf(range), false);
  }

  function hasSelection() { var s = window.getSelection(); return !!s && s.rangeCount > 0 && !s.isCollapsed; }
  function clearSelection() { var s = window.getSelection(); if (s) s.removeAllRanges(); }
  var told = false, telling = 0;
  function tellSelection() {
    var passage;
    if (hasSelection()) {
      var range = window.getSelection().getRangeAt(0), raw = range.toString(), text = raw.trim();
      if (text) {
        var from = offsetOf(range.startContainer, range.startOffset) + raw.indexOf(text);
        passage = { start: from, end: from + text.length, text: text };
      }
    }
    if (!passage && !told) return;
    told = !!passage;
    post({ type: "selection", passage: passage });
  }
  if (!COUNTING) document.addEventListener("selectionchange", function () {
    // Handles report every letter they pass; and a tap on the colours must arrive before the selection goes.
    clearTimeout(telling);
    telling = setTimeout(tellSelection, 250);
  });
  // Dragging a handle to the edge makes the browser scroll sideways, off the page.
  window.addEventListener("scroll", function () { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); });

  function pageOf(node) {
    var b = body(), keep = b.style.transform;
    b.style.transition = "none"; b.style.transform = "none";
    var left = node.getBoundingClientRect().left;
    b.style.transform = keep;
    return Math.floor(Math.max(0, left) / W);
  }
  function goToAnchor(id) {
    var node = id && document.getElementById(id);
    if (node) goTo(pageOf(node), false); else goTo(0, false);
  }
  function relayout() {
    var f = fraction();
    measure();
    goTo(Math.round(f * (pages - 1)), false);
  }
  function next() { if (page < pages - 1) goTo(page + 1, true); else { place(-page * W, true); post({ type: "edge", dir: 1 }); } }
  function prev() { if (page > 0) goTo(page - 1, true); else { place(0, true); post({ type: "edge", dir: -1 }); } }

  window.jesse = {
    apply: function (style) { S = style; el.textContent = css(); requestAnimationFrame(relayout); },
    next: next,
    prev: prev,
    goToFraction: function (f) { goTo(Math.round(f * (pages - 1)), false); },
    goToAnchor: goToAnchor,
    goToOffset: goToOffset,
    setMarks: setMarks,
    clearSelection: clearSelection
  };

  var sx = 0, sy = 0, st = 0, dx = 0, dy = 0, moved = false, touching = false, selecting = false;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length > 1) { touching = false; return; }
    touching = true; moved = false; selecting = hasSelection(); dx = 0; dy = 0;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    var b = body(); if (b) b.style.transition = "none";
    post({ type: "touch" });
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!touching) return;
    // The finger is choosing text, not turning the page.
    if (!moved && (selecting || hasSelection())) { selecting = true; return; }
    dx = e.touches[0].clientX - sx; dy = e.touches[0].clientY - sy;
    if (!moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) moved = true;
    if (moved) {
      e.preventDefault();
      var off = dx;
      if ((page === 0 && dx > 0) || (page === pages - 1 && dx < 0)) off = dx * 0.3;
      place(-page * W + off, false);
    }
  }, { passive: false });
  document.addEventListener("touchend", function (e) {
    if (!touching) return;
    touching = false;
    var ms = Math.max(1, Date.now() - st);
    if (selecting) { if (ms <= 450) clearSelection(); return; }
    if (!moved) {
      if (ms > 450 || Math.abs(dy) > 10) return;
      var target = e.target;
      if (target && target.closest && target.closest("a")) return;
      var mark = target && target.closest && target.closest("span.jesse-mark");
      if (mark) { post({ type: "mark", id: mark.getAttribute("data-id") }); return; }
      if (sx < W * 0.28) prev(); else if (sx > W * 0.72) next(); else post({ type: "tap" });
      return;
    }
    var v = dx / ms;
    if (dx < -W * 0.18 || v < -0.35) next();
    else if (dx > W * 0.18 || v > 0.35) prev();
    else place(-page * W, true);
  }, { passive: true });
  // The system takes the finger over when it starts selecting.
  document.addEventListener("touchcancel", function () {
    if (touching && moved) place(-page * W, true);
    touching = false;
  }, { passive: true });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute("href") || a.getAttributeNS("http://www.w3.org/1999/xlink", "href");
    if (!href) return;
    if (href.charAt(0) === "#") { goToAnchor(href.slice(1)); return; }
    post({ type: "link", href: a.href || href });
  }, true);

  function start() {
    if (ready) return;
    ready = true;
    mount();
    measure();
    if (START.at === "end") page = pages - 1;
    else if (START.at === "fraction") page = Math.round(START.value * (pages - 1));
    else if (START.at === "anchor" || START.at === "offset") { (START.at === "anchor" ? goToAnchor : goToOffset)(START.value); post({ type: "ready", page: page, pages: pages }); return; }
    place(-page * W, false);
    post({ type: "ready", page: page, pages: pages });
  }
  function whenLaidOut() {
    // Fonts and images change the page count: wait for them, but never long.
    var done = false, go = function () { if (!done) { done = true; requestAnimationFrame(start); } };
    // When counting nobody is waiting, so the count is made with everything in place.
    if (COUNTING) { if (document.readyState === "complete") go(); else window.addEventListener("load", go); return; }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", whenLaidOut);
  else whenLaidOut();
  window.addEventListener("load", function () { if (ready) relayout(); });
  window.addEventListener("resize", function () { if (ready) relayout(); });
  } catch (error) {
    window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: "error", message: String(error && error.stack || error) }));
  }
})();
true;`;
}
