package ao.jesse.pdfmarks

import android.content.Context
import android.graphics.RectF
import android.net.Uri
import android.os.ParcelFileDescriptor
import io.legere.pdfiumandroid.DefaultLogger
import io.legere.pdfiumandroid.PdfDocument
import io.legere.pdfiumandroid.PdfPage
import io.legere.pdfiumandroid.PdfTextPage
import io.legere.pdfiumandroid.PdfiumCore
import io.legere.pdfiumandroid.util.AlreadyClosedBehavior
import io.legere.pdfiumandroid.util.Config
import java.io.File

/**
 * The text of a PDF and where each character is, read from a second handle on the file. Not thread-safe: everything
 * happens in the view's worker. Places are fractions of the page (0–1), so they hold at any zoom.
 */
class PdfText(context: Context, uri: String) {
  // The same settings as react-native-pdf: they are shared by the whole process.
  private val core = PdfiumCore(context, Config(DefaultLogger(), AlreadyClosedBehavior.IGNORE))
  private val document: PdfDocument = core.newDocument(
    ParcelFileDescriptor.open(File(requireNotNull(Uri.parse(uri).path)), ParcelFileDescriptor.MODE_READ_ONLY)
  )
  private val pages = LinkedHashMap<Int, Page>()

  fun page(index: Int): Page? {
    pages[index]?.let { return it }
    while (pages.size >= KEPT) pages.remove(pages.keys.first())?.close()
    val page = document.openPage(index) ?: return null
    return Page(page, page.openTextPage()).also { pages[index] = it }
  }

  fun close() {
    pages.values.forEach { it.close() }
    pages.clear()
    document.close()
  }

  class Page(private val page: PdfPage, private val chars: PdfTextPage) {
    private val count = maxOf(0, chars.textPageCountChars())

    /** One character per index, so positions and text always agree. */
    val text: String by lazy {
      val whole = if (count > 0) chars.textPageGetText(0, count).orEmpty() else ""
      if (whole.length == count) whole else String(CharArray(count) { chars.textPageGetUnicode(it) })
    }

    /** The character near a point, or -1. */
    fun charAt(x: Float, y: Float, tolerance: Double): Int {
      val at = page.mapDeviceCoordsToPage(0, 0, GRID, GRID, 0, (x * GRID).toInt(), (y * GRID).toInt())
      val index = chars.textPageGetCharIndexAtPos(at.x.toDouble(), at.y.toDouble(), tolerance, tolerance)
      return if (index in 0 until count) index else -1
    }

    /** One rectangle per line. */
    fun rects(start: Int, end: Int): List<RectF> {
      val from = start.coerceIn(0, count)
      val length = end.coerceIn(from, count) - from
      if (length == 0) return emptyList()
      return (0 until chars.textPageCountRects(from, length)).mapNotNull { index ->
        chars.textPageGetRect(index)?.let { rect ->
          val place = RectF(page.mapRectToDevice(0, 0, GRID, GRID, 0, rect))
          place.sort()
          RectF(place.left / GRID, place.top / GRID, place.right / GRID, place.bottom / GRID)
        }
      }
    }

    /** The word around a character: start and end, or null on a blank. */
    fun word(index: Int): IntRange? {
      if (index !in text.indices || text[index].isBlank()) return null
      if (!text[index].inWord()) return index..index
      var first = index
      var last = index
      while (first > 0 && text[first - 1].inWord()) first--
      while (last < text.length - 1 && text[last + 1].inWord()) last++
      return first..last
    }

    fun close() {
      chars.close()
      page.close()
    }

    private fun Char.isBlank() = isWhitespace() || this == '\u0000'
    private fun Char.inWord() = isLetterOrDigit() || Character.getType(this) == Character.NON_SPACING_MARK.toInt()
  }

  private companion object {
    const val KEPT = 6
    const val GRID = 20_000
  }
}
