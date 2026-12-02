"""Step 2: cut the PDF text into overlapping chunks and remember which pages each came from."""

from bisect import bisect_right


def make_chunks(pages, chunk_size=1000, overlap=150):
    text = "\n".join(page["text"] for page in pages)

    # Where each page starts inside the joined text (+1 for the "\n" between pages)
    page_starts = []
    position = 0
    for page in pages:
        page_starts.append(position)
        position += len(page["text"]) + 1

    def page_at(char_index):
        return pages[bisect_right(page_starts, char_index) - 1]["page"]

    chunks = []
    for start in range(0, len(text), chunk_size - overlap):
        raw_text = text[start:start + chunk_size]
        chunk_text = raw_text.strip()
        if not chunk_text:
            continue

        # Page numbers of the first and last real (non-space) characters
        first_char = start + len(raw_text) - len(raw_text.lstrip())
        last_char = start + len(raw_text.rstrip()) - 1

        chunks.append({
            "id": f"chunk-{len(chunks)}",
            "text": chunk_text,
            "page_start": page_at(first_char),
            "page_end": page_at(last_char),
        })

    return chunks
