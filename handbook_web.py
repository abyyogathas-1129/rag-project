"""Launch a local browser interface for the handbook chatbot in your notebook."""

import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
import webbrowser


# The chat page. The notebook can replace this before calling launch_handbook().
PAGE = (Path(__file__).with_name("handbook_ui.html")).read_text(encoding="utf-8")

_server = None  # the running server, so re-running the notebook cell replaces it


def _standalone_question(question, history, client, model):
    """Rewrite a follow-up question so it makes sense on its own (same as the notebook chat loop)."""
    if not history:
        return question

    recent_chat = "\n\n".join(
        f"You: {turn['question']}\nChatbot: {turn['answer']}" for turn in history[-3:]
    )
    rewrite_prompt = f"""Rewrite the latest question so it can be understood on its own.
Use the previous conversation only to clarify what the question refers to.
If the question is already clear, return it as written.
Return only the question.

Previous conversation:
{recent_chat}

Latest question:
{question}
"""
    response = client.responses.create(model=model, input=rewrite_prompt)
    return response.output_text.strip() or question


def _make_handler(ask_handbook, client, model):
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
                self._send(200, PAGE, "text/html; charset=utf-8")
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
                search_question = _standalone_question(question, history, client, model)
                answer = ask_handbook(search_question)
                self._send_json(200, {"answer": answer})
            except Exception as error:  # show the problem in the page instead of crashing
                self._send_json(500, {"error": f"{type(error).__name__}: {error}"})

        def log_message(self, format, *args):
            pass  # keep the notebook output clean

    return Handler


def launch_handbook(ask_handbook, client, model, port=8000, open_browser=True):
    """Start the chat website in the background and open it in the browser.

    Returns the server; call chat_server.shutdown() to stop it.
    """
    global _server
    if _server is not None:
        _server.shutdown()
        _server.server_close()
        _server = None

    handler = _make_handler(ask_handbook, client, model)
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    except OSError:  # port already in use: let the system pick a free one
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)

    Thread(target=server.serve_forever, daemon=True).start()
    _server = server

    url = f"http://127.0.0.1:{server.server_address[1]}/"
    print(f"Handbook chatbot running at {url}")
    print("Keep the notebook open while you chat. To stop it: chat_server.shutdown()")
    if open_browser:
        webbrowser.open(url)
    return server
