import type { PageTheme } from "@/theme/reader";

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
}

export type StartAt =
    { at: "start" } | { at: "end" } | { at: "fraction"; value: number } | { at: "anchor"; value: string };

/** Messages the page sends back. */
export type PageMessage =
    | { type: "ready"; page: number; pages: number }
    | { type: "page"; page: number; pages: number }
    | { type: "edge"; dir: 1 | -1 }
    | { type: "tap" }
    | { type: "touch" }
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
});

/**
 * Runs inside each chapter before it is parsed. Lays the chapter out in columns as wide as the screen, so a page
 * is one column, and moves between them with a transform: the page follows the finger and settles with the
 * app's easing. Everything that changes (size, theme, font) is applied in place, keeping the reader's place.
 */
export function readerScript(style: PageStyle, start: StartAt): string {
    return `(function () {
  try {
  if (window.jesse) return;
  var NS = "http://www.w3.org/1999/xhtml";
  var S = ${JSON.stringify(style)};
  var START = ${JSON.stringify(start)};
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
      "overflow:visible !important;will-change:transform;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;" + family + "}",
      "body *{color:inherit !important;background-color:transparent !important;max-width:100% !important;}",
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
    goToAnchor: goToAnchor
  };

  var sx = 0, sy = 0, st = 0, dx = 0, dy = 0, moved = false, touching = false;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length > 1) { touching = false; return; }
    touching = true; moved = false; dx = 0; dy = 0;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    var b = body(); if (b) b.style.transition = "none";
    post({ type: "touch" });
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!touching) return;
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
    if (!moved) {
      if (ms > 450 || Math.abs(dy) > 10) return;
      var target = e.target;
      if (target && target.closest && target.closest("a")) return;
      if (sx < W * 0.28) prev(); else if (sx > W * 0.72) next(); else post({ type: "tap" });
      return;
    }
    var v = dx / ms;
    if (dx < -W * 0.18 || v < -0.35) next();
    else if (dx > W * 0.18 || v > 0.35) prev();
    else place(-page * W, true);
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
    else if (START.at === "anchor") { goToAnchor(START.value); post({ type: "ready", page: page, pages: pages }); return; }
    place(-page * W, false);
    post({ type: "ready", page: page, pages: pages });
  }
  function whenLaidOut() {
    // Fonts and images change the page count: wait for them, but never long.
    var done = false, go = function () { if (!done) { done = true; requestAnimationFrame(start); } };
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
