"""The backend for the React chat app.

/api/chat          answers questions
/api/title         makes a short name for a chat (shown in the sidebar)
/api/handbook.pdf  downloads the handbook PDF (add ?view=1 to open it in the browser)
/api/page-numbers  the page number printed in the book for each PDF page
everything else    the built React app
"""

import json
import mimetypes
import os
import shutil
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import unquote, urlsplit

from config import FRONTEND_DIST

NOT_BUILT_PAGE = """<!doctype html><meta charset="utf-8"><title>Handbook Assistant</title>
<body style="font-family:system-ui;max-width:640px;margin:40px auto;padding:0 16px;line-height:1.6">
<h1>The chat app hasn't been built yet</h1>
<p>In a terminal, run:</p>
<pre style="background:#f2f6f3;padding:12px;border-radius:8px">cd handbook-frontend
npm run build</pre>
<p>Then refresh this page. Or, while developing, run <code>npm run dev</code> in
<code>handbook-frontend</code> and open the address it prints.</p></body>"""


def _find_file(url_path):
    """Map a URL to a file inside the built app. Unknown paths get index.html."""
    root = FRONTEND_DIST.resolve()
    candidate = (root / unquote(url_path).lstrip("/")).resolve()
    if candidate.is_file() and candidate.is_relative_to(root):  # never serve files outside dist/
        return candidate
    return root / "index.html"


def _make_handler(answer_fn, pdf_path, title_fn=None, page_numbers_fn=None):
    class Handler(BaseHTTPRequestHandler):
        def _send_pdf(self, inline=False):
            if not pdf_path.is_file():
                self._send_json(404, {"error": "The handbook PDF was not found."})
                return
            self.send_response(200)
            self.send_header("Content-Type", "application/pdf")
            self.send_header("Content-Length", str(pdf_path.stat().st_size))
            disposition = "inline" if inline else "attachment"  # inline = open in the browser tab
            self.send_header("Content-Disposition", f'{disposition}; filename="{pdf_path.name}"')
            self.end_headers()
            with pdf_path.open("rb") as file:
                shutil.copyfileobj(file, self.wfile)  # send in pieces, the PDF is large

        def _send(self, status, data, content_type):
            if isinstance(data, str):
                data = data.encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def _send_json(self, status, payload):
            self._send(status, json.dumps(payload), "application/json; charset=utf-8")

        def do_GET(self):
            url = urlsplit(self.path)
            path = url.path
            if path == "/api/handbook.pdf":
                self._send_pdf(inline="view=1" in url.query)
                return
            if path == "/api/page-numbers":
                try:
                    numbers = page_numbers_fn() if page_numbers_fn else {}
                except Exception as error:  # noqa: BLE001 - the chat still works without them
                    print(f"Could not read page numbers: {error}")
                    numbers = {}
                self._send_json(200, numbers)
                return
            if path.startswith("/api/"):
                self._send_json(404, {"error": "Not found"})
                return

            file = _find_file(path)
            if not file.is_file():
                self._send(200, NOT_BUILT_PAGE, "text/html; charset=utf-8")
                return

            content_type = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
            if content_type.startswith("text/") or content_type.endswith("javascript"):
                content_type += "; charset=utf-8"
            self._send(200, file.read_bytes(), content_type)

        def do_POST(self):
            path = urlsplit(self.path).path
            if path not in ("/api/chat", "/api/title"):
                self._send_json(404, {"error": "Not found"})
                return

            try:
                length = int(self.headers.get("Content-Length", 0))
                payload = json.loads(self.rfile.read(length) or b"{}")
                question = str(payload.get("question", "")).strip()
                history = payload.get("history") or []
            except (ValueError, json.JSONDecodeError):
                self._send_json(400, {"error": "Invalid request."})
                return

            if not question:
                self._send_json(400, {"error": "Please type a question."})
                return

            try:
                if path == "/api/title":
                    title = title_fn(question) if title_fn else question
                    self._send_json(200, {"title": title})
                else:
                    self._send_json(200, {"answer": answer_fn(question, history)})
            except Exception as error:  # show the problem in the chat instead of crashing
                self._send_json(500, {"error": f"{type(error).__name__}: {error}"})

        def log_message(self, format, *args):
            pass  # keep the terminal output clean

    return Handler


def launch(answer_fn, pdf_path, port=8000, open_browser=True, title_fn=None, page_numbers_fn=None):
    """Start the backend in the background.

    answer_fn(question, history) must return the answer text;
    title_fn(question) returns a short chat name for the sidebar.
    """
    handler = _make_handler(answer_fn, pdf_path, title_fn, page_numbers_fn)
    # Only this computer can connect by default. Docker sets HOST=0.0.0.0 so the
    # app is reachable from outside the container.
    host = os.getenv("HOST", "127.0.0.1")
    try:
        server = ThreadingHTTPServer((host, port), handler)
    except OSError:  # port already in use: let the system pick a free one
        server = ThreadingHTTPServer((host, 0), handler)
        print(f"Port {port} is busy, using {server.server_address[1]} instead "
              "(npm run dev only forwards to 8000).")

    Thread(target=server.serve_forever, daemon=True).start()

    url = f"http://127.0.0.1:{server.server_address[1]}/"
    print(f"Handbook chatbot running at {url}")
    if not (FRONTEND_DIST / "index.html").is_file():
        print("The React app isn't built yet: run `npm run build` in handbook-frontend.")
    if open_browser:
        webbrowser.open(url)
    return server
