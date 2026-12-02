"""University of Kelaniya Handbook Assistant.

Run from the project folder:
    python agent/main.py            chat in the terminal
    python agent/main.py --web      chat in your browser (the React app in handbook-frontend)
    python agent/main.py --rebuild  re-read the PDF and rebuild the search database first

The browser app must be built once (and again after changing it):
    cd handbook-frontend
    npm run build
While working on the React app, run `npm run dev` there instead; it forwards
chat requests to this backend, so keep `python agent/main.py --web` running too.
"""

import argparse
import time
from pathlib import Path
from threading import Event, Thread

import config
import chatbot
import web
from chunking import make_chunks
from embeddings import get_embeddings
from pdf_loader import load_pages, printed_page_numbers
from vector_store import get_collection, save_chunks


def build_database(client, collection, pdf_path):
    """Read the PDF, chunk it, embed the chunks and save them. Slow: only needed once per PDF."""
    print(f"Reading {pdf_path.name} ...")
    pages = load_pages(pdf_path)
    chunks = make_chunks(pages, config.CHUNK_SIZE, config.CHUNK_OVERLAP)
    print(f"{len(pages)} pages -> {len(chunks)} chunks. Creating embeddings (this can take a while)...")

    embeddings = get_embeddings(client, [chunk["text"] for chunk in chunks])

    try:
        source = pdf_path.relative_to(config.PROJECT_ROOT).as_posix()
    except ValueError:
        source = str(pdf_path)
    save_chunks(collection, chunks, embeddings, source)
    print(f"Saved {collection.count()} chunks to {config.CHROMA_PATH.name}/")


def chat_in_terminal(client, collection):
    print('\nAsk about the handbook. Type "exit" to quit.\n')
    history = []

    while True:
        try:
            question = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break

        if question.lower() in ("exit", "quit"):
            break
        if not question:
            continue

        answer = chatbot.answer(question, history, client, collection)
        print(f"Chatbot: {answer}\n")
        history.append({"question": question, "answer": answer})


def page_numbers_reader(pdf_path):
    """Start reading the book's printed page numbers in the background.

    Returns a function that gives them (waiting the first time if they aren't ready yet).
    """
    numbers = {}
    ready = Event()

    def read():
        try:
            if pdf_path.is_file():
                numbers.update(printed_page_numbers(pdf_path, config.PAGE_NUMBERS_PATH))
        except Exception as error:  # noqa: BLE001 - links then just show PDF page numbers
            print(f"Could not read the printed page numbers: {error}")
        finally:
            ready.set()

    Thread(target=read, daemon=True).start()

    def get():
        ready.wait(timeout=90)
        return numbers

    return get


def run_website(client, collection, pdf_path, open_browser=True):
    server = web.launch(
        lambda question, history: chatbot.answer(question, history, client, collection),
        pdf_path=pdf_path,
        open_browser=open_browser,
        title_fn=lambda question: chatbot.make_title(question, client),
        page_numbers_fn=page_numbers_reader(pdf_path),
    )
    print("Press Ctrl+C to stop.")
    try:
        while True:
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\nStopping...")
    finally:
        server.shutdown()


def main():
    parser = argparse.ArgumentParser(description="University of Kelaniya Handbook Assistant")
    parser.add_argument("--web", action="store_true", help="chat in the browser instead of the terminal")
    parser.add_argument("--rebuild", action="store_true", help="re-read the PDF and rebuild the database")
    parser.add_argument("--pdf", type=Path, default=config.PDF_PATH,
                        help="handbook PDF (used by --rebuild and the download button)")
    parser.add_argument("--no-browser", action="store_true", help="with --web: don't open the browser")
    args = parser.parse_args()

    client = config.make_client()
    collection = get_collection()

    if args.rebuild or collection.count() == 0:
        build_database(client, collection, args.pdf)
    else:
        print(f"Using saved database: {collection.count()} chunks (add --rebuild to recreate it).")

    if args.web:
        run_website(client, collection, args.pdf, open_browser=not args.no_browser)
    else:
        chat_in_terminal(client, collection)


if __name__ == "__main__":
    main()
