"""Step 1: read the text of every page in the PDF."""

from pypdf import PdfReader


def load_pages(pdf_path):
    """Return a list like [{"page": 1, "text": "..."}, {"page": 2, ...}]."""
    reader = PdfReader(pdf_path)
    return [
        {"page": page_number, "text": page.extract_text() or ""}
        for page_number, page in enumerate(reader.pages, start=1)
    ]
