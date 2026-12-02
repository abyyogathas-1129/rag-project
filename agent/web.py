"""The chat website: shows handbook_ui.html and answers questions sent to /api/chat."""

import json
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit

from config import UI_PATH


def _make_handler(answer_fn):
    class Handler(BaseHTTPRequestHandler):
        def _send(self, status, body, content_type):
            data = body.encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def _send_json(self, status, payload):
            self._send(status, json.dumps(payload), "application/json; charset=utf-8")

        def do_GET(self):
            if urlsplit(self.path).path in ("/", "/index.html"):
                # Read the page each time, so edits to handbook_ui.html show up on refresh
                self._send(200, UI_PATH.read_text(encoding="utf-8"), "text/html; charset=utf-8")
            else:
                self._send_json(404, {"error": "Not found"})

        def do_POST(self):
            if urlsplit(self.path).path != "/api/chat":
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
                self._send_json(200, {"answer": answer_fn(question, history)})
            except Exception as error:  # show the problem in the page instead of crashing
                self._send_json(500, {"error": f"{type(error).__name__}: {error}"})

        def log_message(self, format, *args):
            pass  # keep the terminal output clean

    return Handler


def launch(answer_fn, port=8000, open_browser=True):
    """Start the website in the background. answer_fn(question, history) must return the answer text."""
    handler = _make_handler(answer_fn)
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    except OSError:  # port already in use: let the system pick a free one
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)

    Thread(target=server.serve_forever, daemon=True).start()

    url = f"http://127.0.0.1:{server.server_address[1]}/"
    print(f"Handbook chatbot running at {url}")
    if open_browser:
        webbrowser.open(url)
    return server
