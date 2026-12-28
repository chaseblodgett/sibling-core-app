package demoseed

import (
	"bytes"
	"fmt"
	"strings"
)

// placeholderPDF hand-builds a minimal, valid single-page PDF showing
// title as a heading and each entry of lines underneath it, one per row.
// It exists so demo documents have real, openable PDF bytes behind them
// without pulling in a PDF library: this package has exactly one job here
// (render some visible placeholder text), and raw PDF syntax for that is
// short enough to write and verify by hand.
//
// The result is intentionally plain — a PDF viewer must be able to open
// it without error and show the given text, nothing more. It is not meant
// to look polished, and every caller in this package feeds it text that
// already says "SAMPLE" so nobody mistakes the output for a real record.
func placeholderPDF(title string, lines []string) []byte {
	content := buildContentStream(title, lines)

	var buf bytes.Buffer
	var offsets []int

	writeObj := func(s string) {
		offsets = append(offsets, buf.Len())
		buf.WriteString(s)
	}

	buf.WriteString("%PDF-1.4\n")

	// 1: document catalog, pointing at the page tree.
	writeObj("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
	// 2: page tree, a single page.
	writeObj("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n")
	// 3: the page itself — US Letter, one font resource, one content stream.
	writeObj("3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
		"/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n")
	// 4: a standard base-14 font — no embedding needed.
	writeObj("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")
	// 5: the content stream drawing the title and body lines.
	writeObj(fmt.Sprintf("5 0 obj\n<< /Length %d >>\nstream\n%sendstream\nendobj\n", len(content), content))

	xrefOffset := buf.Len()
	buf.WriteString("xref\n")
	buf.WriteString(fmt.Sprintf("0 %d\n", len(offsets)+1))
	buf.WriteString("0000000000 65535 f \n")
	for _, off := range offsets {
		buf.WriteString(fmt.Sprintf("%010d 00000 n \n", off))
	}
	buf.WriteString("trailer\n")
	buf.WriteString(fmt.Sprintf("<< /Size %d /Root 1 0 R >>\n", len(offsets)+1))
	buf.WriteString("startxref\n")
	buf.WriteString(fmt.Sprintf("%d\n", xrefOffset))
	buf.WriteString("%%EOF")

	return buf.Bytes()
}

// buildContentStream renders title as an 18pt heading at the top of the
// page and lines underneath it at 12pt, one per row, each a separate Tj
// text-show operator so a viewer's text layer sees each line distinctly.
func buildContentStream(title string, lines []string) string {
	var b strings.Builder
	b.WriteString("BT\n")
	b.WriteString("/F1 18 Tf\n")
	b.WriteString("72 720 Td\n")
	b.WriteString(fmt.Sprintf("(%s) Tj\n", escapePDFString(title)))
	b.WriteString("/F1 12 Tf\n")

	lineGap := -30
	for _, line := range lines {
		b.WriteString(fmt.Sprintf("0 %d Td\n", lineGap))
		b.WriteString(fmt.Sprintf("(%s) Tj\n", escapePDFString(line)))
		lineGap = -18
	}
	b.WriteString("ET\n")
	return b.String()
}

// pdfStringEscaper escapes the three characters that are meaningful inside
// a PDF literal string: a backslash must be escaped first, so it doesn't
// double-escape the backslashes this same call inserts for "(" and ")".
var pdfStringEscaper = strings.NewReplacer(`\`, `\\`, `(`, `\(`, `)`, `\)`)

func escapePDFString(s string) string {
	return pdfStringEscaper.Replace(s)
}
