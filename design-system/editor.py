"""Serve the visual editor locally. Only validated token and label changes can be written."""
import argparse
import hashlib
import json
import mimetypes
import os
import re
import tempfile
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from build import ROOT, compile_products, distinct, expanded, instance_fields, load, require, sparse

SOURCE = "p0.tokens.json"
BACKUP = ".editor-previous.json"
LOCK = threading.Lock()
FIELDS = {k: v for fields in load("editor-fields.json").values() for k,v in fields.items()}
LOCAL = instance_fields()
FIELDS.update(LOCAL)
STATIC = {
    "design-system": set("index.html editor.html p0.css components.css library.css editor.css catalog.js components.js icons.js stories.js library.js editor-fields.js editor.js copy.js labels.js theme.js inspector.js campus.svg Montserrat.ttf p0.tokens.json status.json".split()),
    "prototype": set("""
        student.css filters.css application.css listings.css recruiting.css moderation.css
        admin.js session.js fixtures.js recruiting.js moderation.js student.js
        vinuni.svg art/community.svg art/items/book.jpg art/items/calculator.jpg
        art/items/drawing.jpg art/items/economics.jpg art/items/lamp.jpg
    """.split()),
    "docs": set("07-Design-System.md 06-Design-Direction.md".split())
}


def version(raw):
    return hashlib.sha256(raw).hexdigest()


def leaf(tree, key):
    for part in key.split("."):
        tree = tree[part]
    return tree


def assign(tree, key, value):
    spec = FIELDS[key]
    token = leaf(tree, key)
    if value is None:
        require(isinstance(spec[-1], dict) and "inherit" in spec[-1], key)
        token["$value"] = "{" + spec[-1]["inherit"] + "}"
    elif token["$type"] == "color":
        require(isinstance(value, str) and re.fullmatch(r"#[a-fA-F0-9]{6}", value), key)
        rgb = [round(int(value[i:i+2], 16)/255, 8) for i in (1, 3, 5)]
        token["$value"] = dict(colorSpace="srgb", components=rgb, alpha=1, hex=value.upper())
    elif token["$type"] == "fontFamily":
        require(value in spec[2], key)
        token["$value"] = value
    else:
        require(token["$type"] == "dimension" and type(value) is int and spec[2] <= value <= spec[3], key)
        token["$value"] = dict(value=value, unit="px")


def previous(revision):
    if (ROOT/BACKUP).is_file():
        backup = load(BACKUP)
        if backup["revision"] == revision:
            return backup["old"]
    return {}


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=2)+"\n").encode()


def stage(content):
    fd, path = tempfile.mkstemp(dir=ROOT, prefix=".editor-")
    with os.fdopen(fd, "wb") as f:
        f.write(content)
    return Path(path)


def install(files):
    # Stage all files first. Roll back completed replacements if one fails.
    originals = {p:p.read_bytes() if p.exists() else None for p in files}
    pending = {}
    done = []
    try:
        for path, content in files.items():
            pending[path] = stage(content)
            if path.exists():
                pending[path].chmod(path.stat().st_mode & 0o777)
        for path, staged in pending.items():
            staged.replace(path)
            done.append(path)
    except OSError:
        for path in reversed(done):
            if originals[path] is None:
                path.unlink(missing_ok=True)
            else:
                stage(originals[path]).replace(path)
        raise
    finally:
        for path in pending.values():
            path.unlink(missing_ok=True)


class Conflict(Exception):
    pass


def project(request=None):
    raw = (ROOT/SOURCE).read_bytes()
    copy_file = ROOT/"copy.js"
    original = copy_file.read_bytes()
    labels = json.loads(original.decode().removeprefix("window.hubCopy = ").strip().removesuffix(";"))
    positions = {f"copy.{lang}.{name}": (name, i) for name in labels for i,lang in enumerate(("vi","en"),1)}
    revision = version(raw + original)
    tree = expanded(json.loads(raw, object_pairs_hook=distinct), LOCAL)
    registry, outputs = compile_products(tree)
    undo = previous(revision)
    if request is not None:
        require(type(request) is dict, "request")
        if request.get("revision") != revision:
            raise Conflict
        restore = request.get("restore") is True
        changes = undo if restore else request.get("changes")
        require(isinstance(changes, dict) and changes and changes.keys() <= (FIELDS.keys() | positions.keys()), "changes")
        old = {k:leaf(tree,k)["$value"] for k in changes if k in FIELDS}
        for key, value in changes.items():
            if key in positions:
                name, index = positions[key]
                limit = 32 if name.startswith("nav") else 120
                require(isinstance(value,str) and 0 < len(value) <= limit and value.strip() == value
                        and value.isprintable(), key)
                old[key] = labels[name][index]
                labels[name][index] = value
            elif restore:
                leaf(tree,key)["$value"] = value
            else:
                assign(tree,key,value)
        registry, outputs = compile_products(tree)
        new = json_bytes(sparse(tree))
        if not changes.keys() & FIELDS.keys():
            new = raw
        updated = original
        if changes.keys() & positions.keys():
            rows = [json.dumps(k)+": "+json.dumps(v,ensure_ascii=False) for k,v in labels.items()]
            updated = ("window.hubCopy = {\n  "+",\n  ".join(rows)+"\n};\n").encode()
        revision = version(new + updated)
        files = {ROOT/BACKUP:json_bytes(dict(revision=revision, old=old))}
        if updated != original:
            files[copy_file] = updated
        if new != raw:
            files[ROOT/SOURCE] = new
            files.update({ROOT/k:v.encode() for k,v in outputs.items() if k in ("catalog.js","p0.css")})
        if (ROOT/SOURCE).read_bytes() != raw or copy_file.read_bytes() != original:
            raise Conflict
        install(files)
        undo = old
    prior = {}
    if undo:
        for key, value in undo.items():
            if key in FIELDS:
                leaf(tree,key)["$value"] = value
        before, _ = compile_products(tree)
        before["tokens"].update(before["instanceTokens"])
        prior = {key:None if isinstance(FIELDS[key][-1], dict) and
                 before["tokens"][key]["ref"] == FIELDS[key][-1]["inherit"]
                 else before["tokens"][key]["value"] for key in undo if key in FIELDS}
        prior.update({k:v for k,v in undo.items() if k in positions})
    copy = {k:dict(type="text",value=labels[name][i]) for k,(name,i) in positions.items()}
    return dict(revision=revision, tokens={**registry["tokens"], **registry["instanceTokens"], **copy}, previous=prior)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, data, mime="application/json"):
        if not isinstance(data, bytes):
            data = json_bytes(data)
        self.send_response(code)
        self.send_header("Content-Type", mime+"; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("X-Frame-Options","SAMEORIGIN")
        self.send_header("Referrer-Policy","no-referrer")
        self.end_headers()
        self.wfile.write(data)

    def trusted(self):
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

    def do_GET(self):
        if not self.trusted():
            return self.reply(403, {})
        path = urlsplit(self.path).path
        if path == "/api/theme":
            return self.api()
        if path == "/":
            self.send_response(302)
            self.send_header("Location", "/design-system/editor.html")
            self.end_headers()
            return
        folder, _, name = path[1:].partition("/")
        if path == "/index.html":
            folder, name = "", "index.html"
        elif name not in STATIC.get(folder, set()):
            return self.reply(404,{})
        asset = ROOT.parent/folder/name
        if not asset.is_file():
            return self.reply(404,{})
        with LOCK:
            data = asset.read_bytes()
        self.reply(200, data, mimetypes.guess_type(name)[0] or "text/plain")

    def do_POST(self):
        if not (self.trusted() and self.path == "/api/theme" and
                self.headers.get("Origin") == "http://"+self.headers["Host"] and
                self.headers.get_content_type() == "application/json"):
            return self.reply(403, {})
        length = self.headers.get("Content-Length","")
        if not length.isdigit() or len(length)>5 or not 0<int(length)<=65536:
            return self.reply(413,{})
        self.api(self.rfile.read(int(length)))

    def api(self, raw=None):
        try:
            with LOCK:
                result = project(json.loads(raw, object_pairs_hook=distinct) if raw else None)
            self.reply(200,result)
        except Conflict:
            self.reply(409,dict(error="conflict"))
        except (ValueError, KeyError, TypeError, RecursionError) as exc:
            self.reply(422,dict(error=str(exc)[:220]))
        except OSError:
            self.reply(500,dict(error="write"))


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("--port",type=int,default=4179)
    args.add_argument("--open",action="store_true")
    opts = args.parse_args()
    with ThreadingHTTPServer(("127.0.0.1",opts.port), Handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/design-system/editor.html"
        print(url,flush=True)
        if opts.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
