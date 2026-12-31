package ao.jesse.pdfmarks

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/** Characters `start until end` of a page's text. */
class PdfMark : Record {
  @Field val id: String = ""

  /** 1-based. */
  @Field val page: Int = 1
  @Field val start: Int = 0
  @Field val end: Int = 0
  @Field val color: String = "#FFE76B"
}

class PdfMarksModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PdfMarks")

    View(PdfMarksView::class) {
      Events("onSelect")

      Prop("uri") { view: PdfMarksView, uri: String -> view.setUri(uri) }
      Prop("marks") { view: PdfMarksView, marks: List<PdfMark> -> view.setMarks(marks) }

      AsyncFunction("markAt") { view: PdfMarksView, x: Double, y: Double -> view.markAt(x.toFloat(), y.toFloat()) }
      AsyncFunction("clearSelection") { view: PdfMarksView -> view.clearSelection() }
      AsyncFunction("copySelection") { view: PdfMarksView -> view.copySelection() }

      OnViewDestroys { view: PdfMarksView -> view.destroy() }
    }
  }
}
