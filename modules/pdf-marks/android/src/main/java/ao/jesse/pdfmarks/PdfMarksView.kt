package ao.jesse.pdfmarks

import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.util.Log
import android.view.GestureDetector
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import com.github.barteksc.pdfviewer.PDFView
import com.github.barteksc.pdfviewer.PageGeometry
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.util.concurrent.Executors
import kotlin.math.hypot

/**
 * Goes around react-native-pdf, whose Android viewer only draws pages: holding a finger selects text, two handles
 * adjust it, and highlights are painted over the page, following it as it scrolls and zooms.
 */
@SuppressLint("ViewConstructor")
class PdfMarksView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onSelect by EventDispatcher()

  /** Characters `start until end` of a page (0-based), and where they are in it. */
  private class Selection(val page: Int, val start: Int, val end: Int, val rects: List<RectF>, val text: String)

  private enum class Grip { WORD, START, END }

  private val density = resources.displayMetrics.density
  private val worker = Executors.newSingleThreadExecutor()
  private var destroyed = false

  // Only touched by the worker.
  private var text: PdfText? = null

  private var uri: String? = null
  private var marks: List<PdfMark> = emptyList()
  private val places = HashMap<String, List<RectF>>()
  private val asked = HashSet<String>()

  private var selection: Selection? = null
  private var grip: Grip? = null
  private var firstWord: IntRange? = null
  private var fingerDown = false
  private var gripDx = 0f
  private var gripDy = 0f
  private var dragBusy = false
  private var released = false
  private var dragNext: Pair<Float, Float>? = null

  private val fill = Paint().apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.MULTIPLY) }
  private val handle = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = HANDLE }

  // React Native measures and places the PDF; ExpoView, a LinearLayout, would do it again its own way.
  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) =
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

  // MARK: Props

  fun setUri(next: String) {
    if (next == uri) return
    uri = next
    selection = null
    grip = null
    dragBusy = false
    dragNext = null
    places.clear()
    asked.clear()
    closeText()
    invalidate()
  }

  fun setMarks(next: List<PdfMark>) {
    marks = next
    val keys = next.mapTo(HashSet()) { it.key }
    places.keys.retainAll(keys)
    asked.retainAll(keys)
    invalidate()
  }

  private val PdfMark.key get() = "$page:$start:$end"

  // MARK: Text, in the worker

  /** Runs with a page's text in the worker, and brings the result back to the main thread. */
  private fun <T> read(page: Int, work: (PdfText.Page) -> T?, done: (T?) -> Unit) {
    val source = uri
    if (destroyed || source == null) return
    worker.execute {
      val result = try {
        val open = text ?: PdfText(context.applicationContext, source).also { text = it }
        open.page(page)?.let(work)
      } catch (error: Exception) {
        // A protected or broken file: reading goes on, without selection.
        Log.w("PdfMarks", "No text on page ${page + 1}", error)
        null
      }
      post { if (!destroyed && source == uri) done(result) }
    }
  }

  private fun closeText() {
    if (destroyed) return
    worker.execute {
      text?.close()
      text = null
    }
  }

  fun destroy() {
    if (destroyed) return
    closeText()
    destroyed = true
    worker.shutdown()
  }

  // MARK: Following the page

  private var pdf: PDFView? = null

  private fun pdfView(): PDFView? {
    val known = pdf
    if (known != null && known.isAttachedToWindow) return known.takeIf(PageGeometry::ready)
    pdf = search(this)
    return pdf?.takeIf(PageGeometry::ready)
  }

  private fun search(group: ViewGroup): PDFView? {
    for (index in 0 until group.childCount) {
      val child: View = group.getChildAt(index)
      if (child is PDFView) return child
      if (child is ViewGroup) search(child)?.let { return it }
    }
    return null
  }

  private var seen = floatArrayOf(0f, 0f, 0f)
  private var settling = 0

  // The viewer redraws itself without telling: what's painted on top is redrawn while the page moves, and for a few
  // frames more, because a fling moves it after this runs.
  private val follow = ViewTreeObserver.OnPreDrawListener {
    if (marks.isNotEmpty() || selection != null) {
      val view = pdfView()
      val now = floatArrayOf(view?.currentXOffset ?: 0f, view?.currentYOffset ?: 0f, view?.zoom ?: 0f)
      if (!now.contentEquals(seen)) {
        seen = now
        settling = 8
      }
      if (settling > 0) {
        settling--
        invalidate()
      }
    }
    true
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    viewTreeObserver.addOnPreDrawListener(follow)
  }

  override fun onDetachedFromWindow() {
    viewTreeObserver.removeOnPreDrawListener(follow)
    pdf = null
    closeText()
    super.onDetachedFromWindow()
  }

  // MARK: Painting

  override fun dispatchDraw(canvas: Canvas) {
    super.dispatchDraw(canvas)
    val view = pdfView() ?: return
    canvas.save()
    canvas.clipRect(0, 0, width, height)
    for (mark in marks) {
      val page = visible(view, mark.page - 1) ?: continue
      val rects = places[mark.key]
      if (rects == null) locate(mark)
      else paint(canvas, page, rects, parse(mark.color))
    }
    selection?.let { chosen ->
      val page = visible(view, chosen.page) ?: return@let
      paint(canvas, page, chosen.rects, SELECTED)
      if (chosen.rects.isEmpty()) return@let
      drawHandle(canvas, onScreen(page, chosen.rects.first()), true)
      drawHandle(canvas, onScreen(page, chosen.rects.last()), false)
    }
    canvas.restore()
  }

  private fun visible(view: PDFView, page: Int): RectF? =
    PageGeometry.pageRect(view, page)?.takeIf { RectF.intersects(it, RectF(0f, 0f, width.toFloat(), height.toFloat())) }

  private fun onScreen(page: RectF, rect: RectF) = RectF(
    page.left + rect.left * page.width(),
    page.top + rect.top * page.height(),
    page.left + rect.right * page.width(),
    page.top + rect.bottom * page.height()
  )

  private fun paint(canvas: Canvas, page: RectF, rects: List<RectF>, color: Int) {
    fill.color = color
    rects.forEach { canvas.drawRect(onScreen(page, it), fill) }
  }

  private fun drawHandle(canvas: Canvas, line: RectF, start: Boolean) {
    val x = if (start) line.left else line.right
    canvas.drawRect(x - density, line.top, x + density, line.bottom, handle)
    canvas.drawCircle(x, line.bottom + 7 * density, 8 * density, handle)
  }

  private fun parse(color: String) = try {
    Color.parseColor(color)
  } catch (_: IllegalArgumentException) {
    Color.YELLOW
  }

  private fun locate(mark: PdfMark) {
    if (!asked.add(mark.key)) return
    read(mark.page - 1, { it.rects(mark.start, mark.end) }) { rects ->
      if (mark.key in asked) places[mark.key] = rects.orEmpty()
      invalidate()
    }
  }

  fun markAt(x: Float, y: Float): String? {
    val view = pdfView() ?: return null
    // A little room around each line: they are thin for a finger.
    val room = 6 * density
    return marks.firstOrNull { mark ->
      val page = visible(view, mark.page - 1) ?: return@firstOrNull false
      places[mark.key].orEmpty().any { rect ->
        onScreen(page, rect).apply { inset(-room, -room) }.contains(x, y)
      }
    }?.id
  }

  // MARK: Selecting

  fun clearSelection() {
    if (selection == null) return
    selection = null
    grip = null
    invalidate()
    onSelect(mapOf("passages" to emptyList<Any>()))
  }

  fun copySelection() {
    val chosen = selection ?: return
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    clipboard.setPrimaryClip(ClipData.newPlainText(null, chosen.text.trim()))
    clearSelection()
  }

  private fun tellSelection() {
    val chosen = selection ?: return
    val lead = chosen.text.indexOfFirst { !it.isWhitespace() }
    if (lead < 0) return clearSelection()
    val trimmed = chosen.text.trim { it.isWhitespace() }
    val start = chosen.start + lead
    onSelect(
      mapOf(
        "passages" to listOf(
          mapOf("page" to chosen.page + 1, "start" to start, "end" to start + trimmed.length, "text" to trimmed)
        )
      )
    )
  }

  private fun PdfText.Page.select(page: Int, start: Int, end: Int) =
    Selection(page, start, end, rects(start, end), text.substring(start, end))

  private val presses = GestureDetector(
    context,
    object : GestureDetector.SimpleOnGestureListener() {
      override fun onDown(event: MotionEvent) = true
      override fun onLongPress(event: MotionEvent) = selectWord(event.x, event.y)
    }
  )

  private fun selectWord(x: Float, y: Float) {
    val view = pdfView() ?: return
    val page = PageGeometry.pageAt(view, x, y)
    val place = PageGeometry.pageRect(view, page) ?: return
    val px = (x - place.left) / place.width()
    val py = (y - place.top) / place.height()
    read(page, { content ->
      content.word(content.charAt(px, py, 8.0))?.let { it to content.select(page, it.first, it.last + 1) }
    }) { found ->
      if (found == null) return@read
      firstWord = found.first
      selection = found.second
      performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)
      invalidate()
      if (fingerDown) {
        // From here on the finger chooses text; the viewer must not scroll with it.
        cancelChildren()
        parent?.requestDisallowInterceptTouchEvent(true)
        gripDx = 0f
        gripDy = 0f
        grip = Grip.WORD
      } else tellSelection()
    }
  }

  private fun cancelChildren() {
    val now = android.os.SystemClock.uptimeMillis()
    val cancel = MotionEvent.obtain(now, now, MotionEvent.ACTION_CANCEL, 0f, 0f, 0)
    super.dispatchTouchEvent(cancel)
    cancel.recycle()
  }

  /** Takes hold of a handle if the finger came down on it. */
  private fun grab(x: Float, y: Float): Boolean {
    val chosen = selection ?: return false
    val page = pdfView()?.let { visible(it, chosen.page) } ?: return false
    if (chosen.rects.isEmpty()) return false
    val first = onScreen(page, chosen.rects.first())
    val last = onScreen(page, chosen.rects.last())
    val toStart = hypot(x - first.left, y - (first.bottom + 7 * density))
    val toEnd = hypot(x - last.right, y - (last.bottom + 7 * density))
    if (minOf(toStart, toEnd) > 26 * density) return false
    // The finger is below the line: the text chosen is the one at the handle, not under the finger.
    if (toStart < toEnd) {
      grip = Grip.START
      gripDx = first.left + 1 - x
      gripDy = first.centerY() - y
    } else {
      grip = Grip.END
      gripDx = last.right - 1 - x
      gripDy = last.centerY() - y
    }
    return true
  }

  private fun drag(x: Float, y: Float) {
    dragNext = x + gripDx to y + gripDy
    if (!dragBusy) dragOn()
  }

  // One question at a time to the worker, always with the finger's latest place.
  private fun dragOn() {
    val (x, y) = dragNext ?: return
    dragNext = null
    val chosen = selection ?: return
    val how = grip ?: return
    val word = firstWord
    val place = pdfView()?.let { PageGeometry.pageRect(it, chosen.page) } ?: return
    val px = ((x - place.left) / place.width()).coerceIn(0f, 1f)
    val py = ((y - place.top) / place.height()).coerceIn(0f, 1f)
    dragBusy = true
    read(chosen.page, work@{ content ->
      val at = content.charAt(px, py, 24.0)
      if (at < 0) return@work null
      val (start, end) = when (how) {
        Grip.START -> minOf(at, chosen.end - 1) to chosen.end
        Grip.END -> chosen.start to maxOf(at, chosen.start) + 1
        Grip.WORD -> {
          val here = content.word(at) ?: at..at
          minOf(word?.first ?: at, here.first) to maxOf(word?.last ?: at, here.last) + 1
        }
      }
      if (start == chosen.start && end == chosen.end) null else content.select(chosen.page, start, end)
    }) { next ->
      dragBusy = false
      if (next != null && selection != null) {
        selection = next
        invalidate()
      }
      if (dragNext != null) dragOn()
      else if (released) letGo()
    }
  }

  private fun letGo() {
    grip = null
    released = false
    tellSelection()
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        fingerDown = true
        grip = null
        released = false
        if (grab(event.x, event.y)) {
          parent?.requestDisallowInterceptTouchEvent(true)
          return true
        }
      }
      MotionEvent.ACTION_POINTER_DOWN, MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> fingerDown = false
    }
    if (grip != null) {
      when (event.actionMasked) {
        MotionEvent.ACTION_MOVE -> drag(event.x, event.y)
        MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
          // The last place asked about is still on its way: the selection is told when it arrives.
          if (dragBusy) released = true else letGo()
        }
      }
      return true
    }
    presses.onTouchEvent(event)
    super.dispatchTouchEvent(event)
    // Always the whole gesture: the long press needs to know when the finger moves or leaves.
    return true
  }

  private companion object {
    val SELECTED = Color.rgb(184, 214, 255)
    val HANDLE = Color.rgb(26, 115, 232)
  }
}
