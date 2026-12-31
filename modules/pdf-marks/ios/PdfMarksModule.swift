import ExpoModulesCore

public class PdfMarksModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PdfMarks")

    View(PdfMarksView.self) {
      Events("onSelect")

      // Android reads the text from the file; here it comes from the PDF being shown.
      Prop("uri") { (_: PdfMarksView, _: String) in }

      Prop("marks") { (view: PdfMarksView, marks: [PdfMark]) in
        view.marks = marks
      }

      AsyncFunction("markAt") { (view: PdfMarksView, x: Double, y: Double) -> String? in
        view.mark(at: CGPoint(x: x, y: y))
      }

      AsyncFunction("clearSelection") { (view: PdfMarksView) in
        view.clearSelection()
      }

      AsyncFunction("copySelection") { (view: PdfMarksView) in
        view.copySelection()
      }
    }
  }
}

/// Characters `start..<end` of a page's text.
struct PdfMark: Record {
  @Field var id: String = ""
  /// 1-based.
  @Field var page: Int = 1
  @Field var start: Int = 0
  @Field var end: Int = 0
  @Field var color: UIColor = .yellow
}
