#!/usr/bin/env python3
"""Read-only local Docs Viewer server for docs/ (127.0.0.1 only, zero external packages).

Zero background polling or file watchers: stays idle until you reload index.html in the browser,
then checks docs/**/*.md on demand, updates docs/index.html if anything changed, and serves the
latest content. Strictly read-only over HTTP (GET only; no write endpoints).

Usage:
  python3 -B docs/serve-docs.py --open
  python3 -B docs/serve-docs.py --port 4180
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
import threading
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

DOCS = Path(__file__).resolve().parent

_spec = importlib.util.spec_from_file_location("build_portal", DOCS / "build-portal.py")
assert _spec and _spec.loader
portal = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(portal)

LAST_BUILT_SIG = ""
BUILD_LOCK = threading.Lock()


def compute_docs_sig() -> str:
    """Fast signature of all .md files inside docs/ (path + mtime_ns + size)."""
    h = hashlib.sha256()
    for root, dirs, files in os.walk(DOCS):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d != "__pycache__")
        for fn in sorted(files):
            if fn.startswith(".") or not fn.endswith(".md"):
                continue
            p = Path(root, fn)
            st = p.stat()
            rel = p.relative_to(DOCS).as_posix()
            h.update(f"{rel}:{st.st_mtime_ns}:{st.st_size}\n".encode("utf-8"))
    return h.hexdigest()[:16]


def sync_static_if_changed(sig: str) -> bool:
    global LAST_BUILT_SIG
    if sig == LAST_BUILT_SIG:
        return False
    with BUILD_LOCK:
        if sig == LAST_BUILT_SIG:
            return False
        portal.build_portal()
        LAST_BUILT_SIG = sig
        return True


class DocsViewerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DOCS), **kwargs)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, status: int, payload: dict) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/state":
            sig = compute_docs_sig()
            sync_static_if_changed(sig)
            docs_payload, groups, search_index = portal.build_portal_data()
            self.send_json(
                HTTPStatus.OK,
                {"live": True, "sig": sig, "docs": docs_payload, "groups": groups, "search": search_index},
            )
            return

        if parsed.path in ("", "/", "/index.html"):
            sync_static_if_changed(compute_docs_sig())
            self.path = "/index.html"
        super().do_GET()


def main() -> None:
    parser = argparse.ArgumentParser(description="VinUni Opportunity Hub · Read-only On-Demand Docs Viewer")
    parser.add_argument("--port", type=int, default=4180, help="Cổng cục bộ trên 127.0.0.1 (mặc định: 4180)")
    parser.add_argument("--open", action="store_true", help="Tự mở trình duyệt sau khi khởi động")
    args = parser.parse_args()

    sync_static_if_changed(compute_docs_sig())
    server = ThreadingHTTPServer(("127.0.0.1", args.port), DocsViewerHandler)
    url = f"http://127.0.0.1:{args.port}/index.html"
    print(f"Docs Viewer (chỉ đọc, cập nhật khi Reload) đang chạy tại {url}. Nhấn Ctrl+C để dừng.")
    if args.open:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐã dừng Docs Viewer.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
