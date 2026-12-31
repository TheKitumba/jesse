import ExpoModulesCore
import PDFKit

/// Goes around react-native-pdf: finds the PDFView it draws with, lets text be selected in it and paints the
/// highlights. PDFKit's own selection takes over a second to start in there and its gestures undo each other, so the
/// whole of it happens here: holding a finger selects a word, dragging adds more, two handles adjust it. What is
/// painted are annotations of the open document only; the file is never written.
class PdfMarksView: ExpoView, UIGestureRecognizerDelegate {
  let onSelect = EventDispatcher()

  var marks: [PdfMark] = [] {
    didSet { paintMarks() }
  }

  private struct Painted {
    let id: String
    let page: PDFPage
    let annotation: PDFAnnotation
  }

  private struct Chosen {
    let page: PDFPage
    let range: NSRange
  }

  private enum Grip {
    case word(NSRange, from: CGPoint)
    /// The character that stays, and how far the finger is from the line it moves.
    case start(last: Int, offset: CGSize)
    case end(first: Int, offset: CGSize)
  }

  private static let selected = UIColor(red: 0.72, green: 0.84, blue: 1, alpha: 1)
  private static let handle = UIColor(red: 0.10, green: 0.45, blue: 0.91, alpha: 1)

  private var painted: [Painted] = []
  private var chosen: Chosen?
  private var chosenPaint: [PDFAnnotation] = []
  private var chosenPage: PDFPage?
  private var grip: Grip?
  private var muted: [UIGestureRecognizer] = []
  private weak var found: PDFView?

  private lazy var hold = UILongPressGestureRecognizer(target: self, action: #selector(held))
  private lazy var grab = UILongPressGestureRecognizer(target: self, action: #selector(grabbed))
  private lazy var tap = UITapGestureRecognizer(target: self, action: #selector(tapped))

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    let center = NotificationCenter.default
    center.addObserver(self, selector: #selector(documentChanged), name: .PDFViewDocumentChanged, object: nil)
    center.addObserver(self, selector: #selector(scaleChanged), name: .PDFViewScaleChanged, object: nil)
    center.addObserver(self, selector: #selector(pdfKitSelected), name: .PDFViewSelectionChanged, object: nil)
    hold.minimumPressDuration = 0.45
    grab.minimumPressDuration = 0
    for recognizer in [hold, grab, tap] {
      recognizer.cancelsTouchesInView = false
      recognizer.delegate = self
      addGestureRecognizer(recognizer)
    }
  }

  private var pdfView: PDFView? {
    if let found, found.isDescendant(of: self) { return found }
    found = Self.search(self)
    return found
  }

  private static func search(_ view: UIView) -> PDFView? {
    for child in view.subviews {
      if let pdf = child as? PDFView { return pdf }
      if let pdf = search(child) { return pdf }
    }
    return nil
  }

  // The document may be set before the PDF is placed inside this view: look again once that's done.
  @objc private func documentChanged(_ notification: Notification) {
    DispatchQueue.main.async { [weak self] in
      guard let self, let changed = notification.object as? PDFView, changed === self.pdfView else { return }
      self.clearSelection()
      self.paintMarks()
    }
  }

  // Two selections at once, each with its handles, would be a mess: PDFKit's never stays.
  @objc private func pdfKitSelected(_ notification: Notification) {
    guard let changed = notification.object as? PDFView, changed === pdfView, changed.currentSelection != nil else { return }
    DispatchQueue.main.async { changed.clearSelection() }
  }

  // The handles keep their size on screen at any zoom.
  @objc private func scaleChanged(_ notification: Notification) {
    guard chosen != nil, let changed = notification.object as? PDFView, changed === pdfView else { return }
    paintChosen()
  }

  // MARK: - Painting

  private func paintMarks() {
    painted.forEach { $0.page.removeAnnotation($0.annotation) }
    painted = []
    guard let document = pdfView?.document else { return }
    for mark in marks where mark.end > mark.start {
      guard let page = document.page(at: mark.page - 1) else { continue }
      for line in lines(page, NSRange(location: mark.start, length: mark.end - mark.start)) {
        painted.append(Painted(id: mark.id, page: page, annotation: highlight(page, line, mark.color)))
      }
    }
    if chosen != nil { paintChosen() }
  }

  private func paintChosen() {
    chosenPaint.forEach { chosenPage?.removeAnnotation($0) }
    chosenPaint = []
    chosenPage = chosen?.page
    guard let chosen else { return }
    chosenPaint = lines(chosen.page, chosen.range).map { highlight(chosen.page, $0, Self.selected) }
    guard let ends = ends(), let pdfView else { return }
    let unit = 1 / max(pdfView.scaleFactor, 0.01)
    for (x, line) in [(ends.first.minX, ends.first), (ends.last.maxX, ends.last)] {
      let stem = CGRect(x: x - unit, y: line.minY, width: 2 * unit, height: line.height)
      let knob = CGRect(x: x - 7 * unit, y: line.minY - 13 * unit, width: 14 * unit, height: 14 * unit)
      for (bounds, type) in [(stem, PDFAnnotationSubtype.square), (knob, .circle)] {
        let annotation = PDFAnnotation(bounds: bounds, forType: type, withProperties: nil)
        annotation.color = Self.handle
        annotation.interiorColor = Self.handle
        let border = PDFBorder()
        border.lineWidth = 0
        annotation.border = border
        chosen.page.addAnnotation(annotation)
        chosenPaint.append(annotation)
      }
    }
  }

  private func highlight(_ page: PDFPage, _ bounds: CGRect, _ color: UIColor) -> PDFAnnotation {
    let annotation = PDFAnnotation(bounds: bounds, forType: .highlight, withProperties: nil)
    annotation.color = color
    page.addAnnotation(annotation)
    return annotation
  }

  private func lines(_ page: PDFPage, _ range: NSRange) -> [CGRect] {
    guard let text = page.selection(for: range) else { return [] }
    return text.selectionsByLine().map { $0.bounds(for: page) }.filter { $0.width > 0 && $0.height > 0 }
  }

  /// First and last line of the selection, on its page.
  private func ends() -> (first: CGRect, last: CGRect)? {
    guard let chosen else { return nil }
    let all = lines(chosen.page, chosen.range)
    guard let first = all.first, let last = all.last else { return nil }
    return (first, last)
  }

  func mark(at point: CGPoint) -> String? {
    guard let pdfView else { return nil }
    let inside = convert(point, to: pdfView)
    guard let page = pdfView.page(for: inside, nearest: false) else { return nil }
    let spot = pdfView.convert(inside, to: page)
    // A little room around each line: they are thin for a finger.
    return painted.first { $0.page === page && $0.annotation.bounds.insetBy(dx: -4, dy: -4).contains(spot) }?.id
  }

  // MARK: - Selecting

  func clearSelection() {
    guard chosen != nil else { return }
    chosen = nil
    paintChosen()
    onSelect(["passages": [[String: Any]]()])
  }

  func copySelection() {
    guard let passage = passage() else { return }
    UIPasteboard.general.string = passage["text"] as? String
    clearSelection()
  }

  /// The selection, without the blanks around it.
  private func passage() -> [String: Any]? {
    guard let chosen, let document = pdfView?.document, let text = chosen.page.string as NSString? else { return nil }
    let ink = CharacterSet.whitespacesAndNewlines.inverted
    let first = text.rangeOfCharacter(from: ink, options: [], range: chosen.range)
    let last = text.rangeOfCharacter(from: ink, options: .backwards, range: chosen.range)
    guard first.location != NSNotFound, last.location != NSNotFound else { return nil }
    let range = NSUnionRange(first, last)
    return [
      "page": document.index(for: chosen.page) + 1,
      "start": range.location,
      "end": NSMaxRange(range),
      "text": text.substring(with: range),
    ]
  }

  private func tellSelection() {
    if let passage = passage() { onSelect(["passages": [passage]]) } else { clearSelection() }
  }

  private func choose(_ page: PDFPage, _ range: NSRange) {
    let whole = NSRange(location: 0, length: (page.string as NSString?)?.length ?? 0)
    let inside = NSIntersectionRange(range, whole)
    guard inside.length > 0, chosen?.page !== page || chosen?.range != inside else { return }
    chosen = Chosen(page: page, range: inside)
    paintChosen()
  }

  @objc private func held(_ recognizer: UILongPressGestureRecognizer) {
    guard let pdfView else { return }
    let point = recognizer.location(in: pdfView)
    switch recognizer.state {
    case .began:
      guard grip == nil else { return }
      mute()
      guard
        let page = pdfView.page(for: point, nearest: false),
        let word = page.selectionForWord(at: pdfView.convert(point, to: page)),
        word.numberOfTextRanges(on: page) > 0,
        word.string?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false
      else { return }
      let range = word.range(at: 0, on: page)
      grip = .word(range, from: point)
      choose(page, range)
      UIImpactFeedbackGenerator(style: .medium).impactOccurred()
    case .changed:
      if case .word = grip { drag(to: point) }
    case .ended, .cancelled, .failed:
      if case .word = grip { letGo() } else if grip == nil { unmute() }
    default:
      break
    }
  }

  @objc private func grabbed(_ recognizer: UILongPressGestureRecognizer) {
    guard let pdfView else { return }
    let point = recognizer.location(in: pdfView)
    switch recognizer.state {
    case .began:
      guard let chosen, let spots = handles() else { return }
      mute()
      // The finger is below the line: the text chosen is the one at the handle, not under the finger.
      if hypot(point.x - spots.start.knob.x, point.y - spots.start.knob.y)
        < hypot(point.x - spots.end.knob.x, point.y - spots.end.knob.y) {
        let line = spots.start.line
        grip = .start(
          last: NSMaxRange(chosen.range) - 1,
          offset: CGSize(width: line.minX + 1 - point.x, height: line.midY - point.y)
        )
      } else {
        let line = spots.end.line
        grip = .end(
          first: chosen.range.location,
          offset: CGSize(width: line.maxX - 1 - point.x, height: line.midY - point.y)
        )
      }
    case .changed:
      drag(to: point)
    case .ended, .cancelled, .failed:
      if grip != nil { letGo() }
    default:
      break
    }
  }

  private func drag(to point: CGPoint) {
    guard let pdfView, let chosen, let grip else { return }
    let page = chosen.page
    switch grip {
    case .word(let word, let from):
      guard hypot(point.x - from.x, point.y - from.y) > 8 else { return }
      if let more = reach(page, from: pdfView.convert(from, to: page), to: pdfView.convert(point, to: page)) {
        choose(page, NSUnionRange(word, more))
      }
    case .start(let last, let offset), .end(let last, let offset):
      let at = pdfView.convert(CGPoint(x: point.x + offset.width, y: point.y + offset.height), to: page)
      let still = page.characterBounds(at: last)
      guard let more = reach(page, from: CGPoint(x: still.midX, y: still.midY), to: at) else { return }
      // A handle doesn't cross the other one.
      if case .start = grip {
        let first = min(more.location, last)
        choose(page, NSRange(location: first, length: last - first + 1))
      } else {
        choose(page, NSRange(location: last, length: max(1, NSMaxRange(more) - last)))
      }
    }
  }

  private func reach(_ page: PDFPage, from: CGPoint, to: CGPoint) -> NSRange? {
    guard let selection = page.selection(from: from, to: to) else { return nil }
    let ranges = (0..<selection.numberOfTextRanges(on: page))
      .map { selection.range(at: $0, on: page) }
      .filter { $0.location != NSNotFound && $0.length > 0 }
    guard let first = ranges.first else { return nil }
    return ranges.reduce(first, NSUnionRange)
  }

  private func letGo() {
    grip = nil
    unmute()
    tellSelection()
  }

  /// A tap beside the page lets go of the selection; on the page, the reader does it.
  @objc private func tapped(_ recognizer: UITapGestureRecognizer) {
    guard let pdfView, chosen != nil, !nearHandle(recognizer.location(in: self)) else { return }
    if pdfView.page(for: recognizer.location(in: pdfView), nearest: false) == nil { clearSelection() }
  }

  // MARK: - Gestures

  /// The handles in the PDF view: the knob to hold, and the line they belong to.
  private func handles() -> (start: (knob: CGPoint, line: CGRect), end: (knob: CGPoint, line: CGRect))? {
    guard let pdfView, let chosen, let ends = ends() else { return nil }
    let first = pdfView.convert(ends.first, from: chosen.page)
    let last = pdfView.convert(ends.last, from: chosen.page)
    return (
      (CGPoint(x: first.minX, y: first.maxY + 6), first),
      (CGPoint(x: last.maxX, y: last.maxY + 6), last)
    )
  }

  private func nearHandle(_ point: CGPoint) -> Bool {
    guard let pdfView, let spots = handles() else { return false }
    let inside = convert(point, to: pdfView)
    return [spots.start.knob, spots.end.knob].contains { hypot(inside.x - $0.x, inside.y - $0.y) < 26 }
  }

  /// While text is being chosen nothing in the PDF moves, taps or selects.
  private func mute() {
    guard muted.isEmpty, let pdfView else { return }
    Self.silence(pdfView)
    muted = Self.gestures(in: pdfView.superview ?? pdfView).filter(\.isEnabled)
    muted.forEach { $0.isEnabled = false }
  }

  private func unmute() {
    // After this touch is over, or it would still count as a tap.
    DispatchQueue.main.async { [weak self] in
      self?.muted.forEach { $0.isEnabled = true }
      self?.muted = []
    }
  }

  /// Takes away PDFKit's text selection, with its menu and its dragging of text. Pages bring theirs as they appear.
  private static func silence(_ view: UIView) {
    for interaction in view.interactions
    where interaction is UITextInteraction || interaction is UIEditMenuInteraction || interaction is UIDragInteraction {
      view.removeInteraction(interaction)
    }
    view.subviews.forEach(silence)
  }

  private static func gestures(in view: UIView) -> [UIGestureRecognizer] {
    (view.gestureRecognizers ?? []) + view.subviews.flatMap { gestures(in: $0) }
  }

  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
    gestureRecognizer !== grab || nearHandle(touch.location(in: self))
  }

  func gestureRecognizer(
    _ gestureRecognizer: UIGestureRecognizer,
    shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer
  ) -> Bool {
    true
  }
}
