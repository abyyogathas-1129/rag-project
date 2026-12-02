"""Step 1: read the text of every page in the PDF."""

import json
import re
from pathlib import Path

from pypdf import PdfReader


def load_pages(pdf_path):
    """Return a list like [{"page": 1, "text": "..."}, {"page": 2, ...}]."""
    reader = PdfReader(pdf_path)
    return [
        {"page": page_number, "text": page.extract_text() or ""}
        for page_number, page in enumerate(reader.pages, start=1)
    ]


# The number printed at the bottom (or top) of a page, e.g. "5". The cover and the
# roman-numbered pages at the start have none, so PDF page 11 is printed page 5.
_PRINTED_NUMBER = re.compile(r"\d{1,3}")


def printed_page_numbers(pdf_path, cache_path):
    """Return {"11": "5", "12": "6", ...}: PDF page -> the page number printed on it.

    Reading every page takes a while, so the result is saved in cache_path and
    reused until the PDF changes.
    """
    pdf_path = Path(pdf_path)
    cache_path = Path(cache_path)
    stamp = f"{pdf_path.stat().st_size}-{int(pdf_path.stat().st_mtime)}"
    try:
        cached = json.loads(cache_path.read_text(encoding="utf-8"))
        if cached.get("pdf") == stamp:
            return cached["pages"]
    except (OSError, ValueError, KeyError, AttributeError):
        pass  # no cache yet, or it is broken: read the PDF again

    numbers = {}
    for page in load_pages(pdf_path):
        lines = [line.strip() for line in page["text"].splitlines() if line.strip()]
        for line in lines[-1:] + lines[:1]:  # footer first, then header
            if _PRINTED_NUMBER.fullmatch(line):
                numbers[str(page["page"])] = line
                break

    try:
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(json.dumps({"pdf": stamp, "pages": numbers}), encoding="utf-8")
    except OSError:
        pass  # can't save: it is simply worked out again next time
    return numbers
