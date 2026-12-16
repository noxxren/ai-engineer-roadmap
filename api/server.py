"""Zapis postępu roadmap (Learn/Done/Skip) do plików JSON.

GET  /api/roadmap/ai/progress          -> cały plik postępu
PUT  /api/roadmap/ai/progress/<nodeId> -> {"status": "learning|done|skipped|pending", "label": "..."}

Plik to PROGRESS_FILE (domyślnie /data/progress.json), czyli learning/progress.json w repo.
"""
import json
import os
import re
import tempfile
import threading
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PROGRESS_FILE = os.environ.get("PROGRESS_FILE", "/data/progress.json")
ROUTE = re.compile(r"/api/roadmap/ai/progress(?:/([^/?]+))?/?")
STATUSES = {"learning", "done", "skipped", "pending"}
NODE_ID = re.compile(r"^[A-Za-z0-9_-]{1,64}$")
lock = threading.Lock()


def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"updated": None, "nodes": {}}


def save(path, data):
    # zapis atomowy: plik tymczasowy + rename, żeby nigdy nie zostawić połowy JSON-a
    folder = os.path.dirname(path)
    fd, tmp = tempfile.mkstemp(dir=folder, suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2, sort_keys=True)
        f.write("\n")
    os.replace(tmp, path)


class Handler(BaseHTTPRequestHandler):
    def send_json(self, code, body):
        raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        m = ROUTE.fullmatch(self.path)
        if not m or m.group(1):
            return self.send_json(404, {"error": "not found"})
        with lock:
            self.send_json(200, load(PROGRESS_FILE))

    def do_PUT(self):
        m = ROUTE.fullmatch(self.path)
        if not m or not m.group(1) or not NODE_ID.match(m.group(1)):
            return self.send_json(404, {"error": "not found"})
        try:
            length = min(int(self.headers.get("Content-Length", 0)), 4096)
            body = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError):
            return self.send_json(400, {"error": "invalid json"})
        status = body.get("status")
        if status not in STATUSES:
            return self.send_json(400, {"error": f"status must be one of {sorted(STATUSES)}"})

        node_id = m.group(1)
        now = datetime.now().isoformat(timespec="seconds")
        with lock:
            data = load(PROGRESS_FILE)
            if status == "pending":
                data["nodes"].pop(node_id, None)
            else:
                data["nodes"][node_id] = {
                    "status": status,
                    "label": str(body.get("label", ""))[:120],
                    "changed": now,
                }
            data["updated"] = now
            save(PROGRESS_FILE, data)
        self.send_json(200, data)

    def log_message(self, fmt, *args):
        print("%s %s" % (self.address_string(), fmt % args), flush=True)


if __name__ == "__main__":
    os.makedirs(os.path.dirname(PROGRESS_FILE), exist_ok=True)
    print(f"roadmap-api :8000 -> {PROGRESS_FILE}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
