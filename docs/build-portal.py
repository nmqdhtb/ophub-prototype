#!/usr/bin/env python3
"""Build a self-contained HTML documentation portal inside docs/ (docs/index.html).

Reads ONLY files inside docs/. Zero dependencies on files outside docs/ or external CDNs.
Supports auto-discovery of any docs/**/*.md file, optional YAML frontmatter, extended Markdown
(blockquotes, GitHub alerts, horizontal rules, task lists, Mermaid flowcharts), and two read-only modes:
- Offline (file:// or static host): full read-only portal + 4 consolidated interactive HTML apps.
- Live Viewer (via python3 docs/serve-docs.py): reads latest .md files directly from disk and
  auto-refreshes when you edit or add .md files in your external Markdown editor.
"""
from __future__ import annotations

import base64
import html
import json
import os
import re
from collections import defaultdict, deque
from pathlib import Path

DOCS = Path(__file__).resolve().parent

CURATED_SPECS = [
    # (id, group_key, short_title, badge, rel_path, interactive_id)
    ("01-prd", "biz", "01 · PRD P0", "01", "01-PRD.md", None),
    ("02-rules", "biz", "02 · Quy tắc nghiệp vụ", "02", "02-Business-Rules.md", None),
    ("03-flows", "biz", "03 · Luồng thao tác (UF)", "03", "03-User-Flows.md", None),
    ("04-sitemap", "ia", "04 · Sitemap P0", "04", "04-Sitemap.md", None),
    ("05-screens", "ia", "05 · Danh mục 31 màn hình", "05", "05-Screen-Inventory.md", None),
    ("06-direction", "design", "06 · Design Direction", "06", "06-Design-Direction.md", None),
    ("07-system", "design", "07 · Design System P0", "07", "07-Design-System.md", "app-system"),
    ("ux-overview", "ux", "Tổng quan nghiên cứu UX", "UX", "ux-research/README.md", "app-persona"),
    ("ux-sources", "ux", "01 · Bằng chứng & Nguồn", "UX", "ux-research/01-nguon.md", None),
    ("ux-field", "ux", "02 · Kịch bản thực địa", "UX", "ux-research/02-thuc-dia.md", None),
    ("ux-journey", "ux", "03 · Hành trình & 8 cải tiến", "UX", "ux-research/03-hanh-trinh.md", "app-persona"),
    ("ux-persona", "ux", "04 · 6 Chân dung người dùng", "UX", "ux-research/04-persona.md", "app-persona"),
]

CURATED_BY_REL = {spec[4]: spec for spec in CURATED_SPECS}

BASE_GROUPS = [
    ("biz", "I. Nghiệp vụ & Phạm vi"),
    ("ia", "II. Kiến trúc & Màn hình"),
    ("design", "III. Thiết kế & Prototype"),
    ("ux", "IV. Nghiên cứu UX"),
    ("extra", "V. Tài liệu bổ sung"),
]

HTML_TO_APP = {
    "ux-research/Persona-Journey.html": "app-persona",
}

ALERT_META = {
    "NOTE": ("note", "Ghi chú"),
    "TIP": ("tip", "Gợi ý"),
    "IMPORTANT": ("important", "Quan trọng"),
    "WARNING": ("warning", "Lưu ý"),
    "CAUTION": ("caution", "Cảnh báo"),
}


def slugify(text: str) -> str:
    s = re.sub(r"[`*_~]", "", text).strip().lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    return re.sub(r"\s+", "-", s)


def parse_frontmatter(md_text: str) -> tuple[dict[str, str], str]:
    """Parse optional simple YAML frontmatter (key: value) at top of Markdown."""
    lines = md_text.splitlines()
    if len(lines) < 3 or lines[0].strip() != "---":
        return {}, md_text
    meta: dict[str, str] = {}
    end = -1
    for idx in range(1, min(len(lines), 40)):
        if lines[idx].strip() == "---":
            end = idx
            break
        m = re.match(r"^([A-Za-z0-9_-]+)\s*:\s*(.*)$", lines[idx].strip())
        if m:
            val = m.group(2).strip().strip('"').strip("'")
            meta[m.group(1).lower()] = val
    if end < 0:
        return {}, md_text
    return meta, "\n".join(lines[end + 1 :]).lstrip("\n")


def extract_first_heading(md_body: str, fallback: str) -> str:
    for line in md_body.splitlines():
        m = re.match(r"^#\s+(.+)$", line.strip())
        if m:
            return re.sub(r"[`*_]", "", m.group(1)).strip()
    return fallback


def make_doc_id(rel_path: str) -> str:
    stem = rel_path[:-3] if rel_path.endswith(".md") else rel_path
    s = re.sub(r"[^a-zA-Z0-9]+", "-", stem.lower()).strip("-")
    return s or "doc"


def discover_docs() -> tuple[list[dict], list[dict], dict[str, str]]:
    """Discover curated + any newly added docs/**/*.md files automatically."""
    found_rels: list[str] = []
    for root, dirs, files in os.walk(DOCS):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d != "__pycache__")
        for fn in sorted(files):
            if fn.startswith(".") or not fn.endswith(".md"):
                continue
            rel = Path(root, fn).relative_to(DOCS).as_posix()
            if rel == "README.md":
                continue
            found_rels.append(rel)

    ordered: list[dict] = []
    seen: set[str] = set()
    used_ids: set[str] = set()

    # 1. Curated docs in exact canonical order
    for doc_id, group, title, badge, rel, app_id in CURATED_SPECS:
        if rel not in found_rels:
            continue
        seen.add(rel)
        used_ids.add(doc_id)
        raw = (DOCS / rel).read_text(encoding="utf-8")
        meta, _ = parse_frontmatter(raw)
        ordered.append(
            {
                "id": doc_id,
                "group": meta.get("group") or group,
                "title": meta.get("title") or title,
                "badge": meta.get("badge") or badge,
                "file": rel,
                "app": app_id,
                "meta": meta,
            }
        )

    # 2. Auto-discovered new .md files
    extra_groups: dict[str, str] = {}
    for rel in found_rels:
        if rel in seen:
            continue
        raw = (DOCS / rel).read_text(encoding="utf-8")
        meta, body = parse_frontmatter(raw)
        doc_id = make_doc_id(rel)
        while doc_id in used_ids:
            doc_id += "-2"
        used_ids.add(doc_id)
        parts = rel.split("/")
        if meta.get("group"):
            grp = meta["group"]
            if grp not in {g[0] for g in BASE_GROUPS}:
                extra_groups[grp] = grp
        elif len(parts) > 1:
            folder = parts[0]
            if folder == "ux-research":
                grp = "ux"
            else:
                grp = "dir-" + slugify(folder)
                extra_groups[grp] = f"Thư mục · {folder}"
        else:
            grp = "extra"

        stem = Path(rel).stem
        m_num = re.match(r"^(\d+)[-_ ]", stem)
        default_badge = m_num.group(1) if m_num else (parts[0][:2].upper() if len(parts) > 1 else "MD")
        default_title = extract_first_heading(body, stem.replace("-", " "))
        ordered.append(
            {
                "id": doc_id,
                "group": grp,
                "title": meta.get("title") or default_title,
                "badge": meta.get("badge") or default_badge,
                "file": rel,
                "app": None,
                "meta": meta,
            }
        )

    # Build group list (only non-empty groups)
    group_labels = dict(BASE_GROUPS)
    group_labels.update(extra_groups)
    groups_map: dict[str, list[str]] = defaultdict(list)
    for d in ordered:
        groups_map[d["group"]].append(d["id"])

    groups: list[dict] = []
    for gkey, glabel in list(BASE_GROUPS) + list(extra_groups.items()):
        if groups_map.get(gkey):
            groups.append({"key": gkey, "label": glabel, "ids": groups_map[gkey]})

    path_to_id = {d["file"]: d["id"] for d in ordered}
    path_to_id["README.md"] = "overview"
    return ordered, groups, path_to_id


def strip_md(text: str) -> str:
    _, text = parse_frontmatter(text)
    text = re.sub(r"```mermaid[\s\S]*?```", " ", text)
    text = re.sub(r"```[\s\S]*?```", " ", text)
    text = re.sub(r"!\[([^\]]*)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[#*`_>|]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def wrap_lines(text: str, max_chars: int = 24) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        if not cur:
            cur = w
        elif len(cur) + 1 + len(w) <= max_chars:
            cur += " " + w
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines or [text]


def render_mermaid_svg(src: str) -> str:
    """Render a Mermaid flowchart (TD or LR) into a clean, readable offline SVG."""
    lines = [l.strip() for l in src.strip().splitlines() if l.strip() and not l.strip().startswith("%%")]
    if not lines:
        return ""
    header = lines[0]
    horizontal = "LR" in header.upper()

    nodes: dict[str, tuple[str, str]] = {}
    edges: list[tuple[str, str, str]] = []

    node_token = re.compile(
        r'^([A-Za-z0-9_]+)(?:\(\["([^"]+)"\]\)|\("([^"]+)"\)|\(\[([^\]]+)\]\)|\{"([^"]+)"\}|\{([^}]+)\}|\["([^"]+)"\]|\[([^\]]+)\])?$'
    )

    def parse_node(tok: str) -> str:
        tok = tok.strip()
        m = node_token.match(tok)
        if not m:
            nid = re.sub(r"[^A-Za-z0-9_]", "_", tok)[:24] or "N"
            nodes.setdefault(nid, ("rect", tok))
            return nid
        nid = m.group(1)
        if m.group(2) or m.group(3) or m.group(4):
            lbl = m.group(2) or m.group(3) or m.group(4)
            nodes[nid] = ("pill", lbl.strip())
        elif m.group(5) or m.group(6):
            lbl = m.group(5) or m.group(6)
            nodes[nid] = ("diamond", lbl.strip())
        elif m.group(7) or m.group(8):
            lbl = m.group(7) or m.group(8)
            nodes[nid] = ("rect", lbl.strip())
        else:
            nodes.setdefault(nid, ("rect", nid))
        return nid

    edge_re = re.compile(r"(.+?)\s*(?:-->|-\.->)\s*(?:\|([^|]+)\|\s*)?(.+)")
    for raw in lines[1:]:
        m = edge_re.match(raw)
        if not m:
            continue
        left, elabel, right = m.group(1), (m.group(2) or "").strip(), m.group(3)
        u = parse_node(left)
        v = parse_node(right)
        edges.append((u, v, elabel))

    if not nodes:
        return f'<pre class="code-block"><code>{html.escape(src)}</code></pre>'

    indeg = {n: 0 for n in nodes}
    adj: dict[str, list[str]] = defaultdict(list)
    for u, v, _ in edges:
        adj[u].append(v)
        indeg[v] = indeg.get(v, 0) + 1

    order = list(nodes.keys())
    roots = [n for n in order if indeg[n] == 0] or [order[0]]
    layer: dict[str, int] = {}
    q = deque((r, 0) for r in roots)
    for r in roots:
        layer[r] = 0
    while q:
        u, d = q.popleft()
        for v in adj[u]:
            if v not in layer:
                layer[v] = d + 1
                q.append((v, d + 1))
    for n in order:
        layer.setdefault(n, 0)

    buckets: dict[int, list[str]] = defaultdict(list)
    for n in order:
        buckets[layer[n]].append(n)

    node_w = 188 if horizontal else 206
    pad_x = 18
    pad_y = 14
    gap_x = 58 if horizontal else 28
    gap_y = 26 if horizontal else 48

    dims: dict[str, tuple[int, int, list[str]]] = {}
    for nid, (shape, lbl) in nodes.items():
        w_lines = wrap_lines(lbl, 22 if shape != "diamond" else 20)
        h = max(44, len(w_lines) * 16 + 22)
        if shape == "diamond":
            h = max(50, len(w_lines) * 16 + 26)
        dims[nid] = (node_w, h, w_lines)

    coords: dict[str, tuple[float, float, int, int]] = {}
    sorted_layers = sorted(buckets.keys())

    if horizontal:
        x = pad_x
        max_h = 0
        for ly in sorted_layers:
            col = buckets[ly]
            col_h = sum(dims[n][1] for n in col) + gap_y * max(0, len(col) - 1)
            max_h = max(max_h, col_h)
        for ly in sorted_layers:
            col = buckets[ly]
            col_h = sum(dims[n][1] for n in col) + gap_y * max(0, len(col) - 1)
            y = pad_y + (max_h - col_h) / 2
            for n in col:
                w, h, _ = dims[n]
                coords[n] = (x + w / 2, y + h / 2, w, h)
                y += h + gap_y
            x += node_w + gap_x
        svg_w = int(x - gap_x + pad_x)
        svg_h = int(max_h + pad_y * 2)
    else:
        max_w = 0
        for ly in sorted_layers:
            row = buckets[ly]
            row_w = len(row) * node_w + gap_x * max(0, len(row) - 1)
            max_w = max(max_w, row_w)
        y = pad_y
        for ly in sorted_layers:
            row = buckets[ly]
            row_w = len(row) * node_w + gap_x * max(0, len(row) - 1)
            row_h = max(dims[n][1] for n in row)
            x = pad_x + (max_w - row_w) / 2
            for n in row:
                w, h, _ = dims[n]
                coords[n] = (x + w / 2, y + row_h / 2, w, h)
                x += node_w + gap_x
            y += row_h + gap_y
        svg_w = int(max_w + pad_x * 2)
        svg_h = int(y - gap_y + pad_y)

    marker_id = "arrow-flow"
    parts = [
        f'<div class="flow-diagram"><svg viewBox="0 0 {svg_w} {svg_h}" width="{svg_w}" height="{svg_h}" role="img" aria-label="Sơ đồ luồng thao tác">',
        f'<defs><marker id="{marker_id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--flow-line)"/></marker></defs>',
    ]

    for idx, (u, v, elabel) in enumerate(edges):
        ux, uy, uw, uh = coords[u]
        vx, vy, vw, vh = coords[v]
        back_edge = layer[v] <= layer[u]
        if horizontal:
            if not back_edge:
                x1, y1 = ux + uw / 2, uy
                x2, y2 = vx - vw / 2 - 2, vy
                mx = (x1 + x2) / 2
                d = f"M{x1:.1f},{y1:.1f} C{mx:.1f},{y1:.1f} {mx:.1f},{y2:.1f} {x2:.1f},{y2:.1f}"
                lx, ly_pos = mx, (y1 + y2) / 2 - 6
            else:
                x1, y1 = ux, uy + uh / 2
                x2, y2 = vx, vy + vh / 2 + 2
                ctrl_y = max(y1, y2) + 26 + (idx % 3) * 10
                d = f"M{x1:.1f},{y1:.1f} Q{(x1+x2)/2:.1f},{ctrl_y:.1f} {x2:.1f},{y2:.1f}"
                lx, ly_pos = (x1 + x2) / 2, ctrl_y - 10
        else:
            if not back_edge:
                x1, y1 = ux, uy + uh / 2
                x2, y2 = vx, vy - vh / 2 - 2
                my = (y1 + y2) / 2
                d = f"M{x1:.1f},{y1:.1f} C{x1:.1f},{my:.1f} {x2:.1f},{my:.1f} {x2:.1f},{y2:.1f}"
                lx, ly_pos = (x1 + x2) / 2, my - 4
            else:
                side = 1 if ux >= svg_w / 2 else -1
                x1, y1 = ux + side * (uw / 2), uy
                x2, y2 = vx + side * (vw / 2 + 2), vy
                ctrl_x = (svg_w - 6) if side > 0 else 6
                d = f"M{x1:.1f},{y1:.1f} Q{ctrl_x:.1f},{(y1+y2)/2:.1f} {x2:.1f},{y2:.1f}"
                lx, ly_pos = (x1 + ctrl_x) / 2, (y1 + y2) / 2
        dash = ' stroke-dasharray="4 3"' if back_edge else ""
        parts.append(f'<path d="{d}" fill="none" stroke="var(--flow-line)" stroke-width="1.5"{dash} marker-end="url(#{marker_id})"/>')
        if elabel:
            short_lbl = elabel if len(elabel) <= 28 else elabel[:27] + "…"
            bw = min(170, max(36, len(short_lbl) * 6.2 + 12))
            parts.append(
                f'<rect x="{lx - bw/2:.1f}" y="{ly_pos - 9:.1f}" width="{bw:.1f}" height="18" rx="9" fill="var(--panel)" stroke="var(--line)" stroke-width="1"/>'
                f'<text x="{lx:.1f}" y="{ly_pos + 3.5:.1f}" text-anchor="middle" class="flow-edge-lbl">{html.escape(short_lbl)}</text>'
            )

    for nid, (shape, _lbl) in nodes.items():
        cx, cy, w, h = coords[nid]
        _, _, w_lines = dims[nid]
        x, y = cx - w / 2, cy - h / 2
        if shape == "pill":
            parts.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="{h/2:.1f}" class="flow-pill"/>')
        elif shape == "diamond":
            parts.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="10" class="flow-decision"/>')
        else:
            parts.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="8" class="flow-step"/>')
        start_y = cy - (len(w_lines) - 1) * 8 + 4
        cls = "flow-txt flow-txt-pill" if shape == "pill" else "flow-txt"
        for i, ln in enumerate(w_lines):
            parts.append(f'<text x="{cx:.1f}" y="{start_y + i*16:.1f}" text-anchor="middle" class="{cls}">{html.escape(ln)}</text>')

    parts.append("</svg></div>")
    return "".join(parts)


def convert_inline_plain(text: str) -> str:
    text = html.escape(text)
    text = text.replace("&lt;br&gt;", "<br>")
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"~~([^~]+)~~", r"<del>\1</del>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    return text


def convert_inline(text: str, doc_rel: str, path_to_id: dict[str, str]) -> str:
    """Convert inline Markdown keeping all links self-contained inside docs/."""
    tokens: list[str] = []

    def stash(html_str: str) -> str:
        tokens.append(html_str)
        return f"\x00T{len(tokens)-1}\x00"

    text = re.sub(r"`([^`]+)`", lambda m: stash(f"<code>{html.escape(m.group(1))}</code>"), text)

    def repl_img(m: re.Match) -> str:
        alt, src = m.group(1), m.group(2)
        if src.startswith(("http://", "https://")):
            return stash(f'<span class="ext-ref">{html.escape(alt or src)}</span>')
        base_dir = os.path.dirname(doc_rel)
        norm = os.path.normpath(os.path.join(base_dir, src.replace("%20", " "))).replace("\\", "/")
        if norm.startswith(".."):
            return stash(f'<span class="ext-ref">{html.escape(alt or src)}</span>')
        return stash(
            f'<figure class="doc-fig"><img src="{html.escape(norm)}" alt="{html.escape(alt)}" loading="lazy" data-zoom="1">'
            + (f"<figcaption>{html.escape(alt)}</figcaption>" if alt else "")
            + "</figure>"
        )

    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", repl_img, text)

    def repl_link(m: re.Match) -> str:
        label, target = m.group(1), m.group(2)
        lbl_html = convert_inline_plain(label)
        if target.startswith(("http://", "https://")):
            return stash(f'<a href="{html.escape(target)}" target="_blank" rel="noopener noreferrer">{lbl_html} ↗</a>')
        path_part, _, frag = target.partition("#")
        path_clean = path_part.split("?")[0].replace("%20", " ")
        if not path_clean:
            cur_id = path_to_id.get(doc_rel, "overview")
            return stash(f'<a href="#{cur_id}:{html.escape(frag)}" data-doc="{cur_id}" data-anchor="{html.escape(frag)}">{lbl_html}</a>')
        base_dir = os.path.dirname(doc_rel)
        norm = os.path.normpath(os.path.join(base_dir, path_clean)).replace("\\", "/")
        if norm.startswith(".."):
            return stash(f'<span class="ext-ref" title="Tệp thuộc kho dự án ngoài thư mục docs">{lbl_html}</span>')
        if norm in path_to_id:
            tid = path_to_id[norm]
            href = f"#{tid}" + (f":{html.escape(frag)}" if frag else "")
            return stash(f'<a href="{href}" data-doc="{tid}" data-anchor="{html.escape(frag)}">{lbl_html}</a>')
        if norm in HTML_TO_APP:
            aid = HTML_TO_APP[norm]
            return stash(f'<a href="#{aid}" data-app="{aid}" class="app-link">{lbl_html}</a>')
        if norm.endswith((".png", ".jpg", ".jpeg", ".svg", ".webp")):
            return stash(f'<a href="{html.escape(norm)}" data-zoom-src="{html.escape(norm)}" data-zoom-alt="{html.escape(label)}">{lbl_html}</a>')
        return stash(f'<span class="ext-ref">{lbl_html}</span>')

    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl_link, text)
    text = convert_inline_plain(text)
    for i, val in enumerate(tokens):
        text = text.replace(f"\x00T{i}\x00", val)
    return text


def render_markdown(md_text: str, doc_rel: str, path_to_id: dict[str, str] | None = None) -> tuple[str, list[dict]]:
    """Convert Markdown (including frontmatter, alerts, blockquotes, hr, task lists, Mermaid) to HTML + TOC."""
    if path_to_id is None:
        _, _, path_to_id = discover_docs()
    meta, body = parse_frontmatter(md_text)
    lines = body.splitlines()
    out: list[str] = []
    toc: list[dict] = []
    pending_anchor: str | None = None

    if meta:
        chips = []
        if meta.get("status"):
            chips.append(f'<span class="meta-chip status">{html.escape(meta["status"])}</span>')
        if meta.get("version"):
            chips.append(f'<span class="meta-chip">v{html.escape(meta["version"].lstrip("v"))}</span>')
        if meta.get("owner"):
            chips.append(f'<span class="meta-chip">{html.escape(meta["owner"])}</span>')
        if chips:
            out.append(f'<div class="meta-chips">{"".join(chips)}</div>')

    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        m_a = re.match(r'^<a\s+id=["\']([^"\']+)["\']\s*>\s*</a>$', stripped)
        if m_a:
            pending_anchor = m_a.group(1)
            i += 1
            continue

        # Horizontal rule
        if re.match(r"^(?:---+|\*\*\*+|___+)$", stripped):
            out.append("<hr>")
            i += 1
            continue

        # Fenced code / Mermaid
        if stripped.startswith("```"):
            lang = stripped[3:].strip().lower()
            i += 1
            buf = []
            while i < n and not lines[i].strip().startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            code_body = "\n".join(buf)
            if lang == "mermaid":
                out.append(render_mermaid_svg(code_body))
            else:
                out.append(f'<pre class="code-block"><code>{html.escape(code_body)}</code></pre>')
            continue

        # Blockquote & GitHub Alert (> [!NOTE], > [!TIP], > [!IMPORTANT], > [!WARNING], > [!CAUTION])
        if stripped.startswith(">"):
            q_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            first = q_lines[0] if q_lines else ""
            m_al = re.match(r"^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$", first, re.I)
            if m_al:
                kind_key = m_al.group(1).upper()
                cls, label = ALERT_META[kind_key]
                rest = ([m_al.group(2)] if m_al.group(2) else []) + q_lines[1:]
                body_p = "<br>".join(convert_inline(x, doc_rel, path_to_id) for x in rest if x.strip())
                out.append(f'<aside class="callout callout-{cls}"><strong>{label}</strong><div>{body_p}</div></aside>')
            else:
                body_p = "<br>".join(convert_inline(x, doc_rel, path_to_id) for x in q_lines if x.strip())
                out.append(f"<blockquote>{body_p}</blockquote>")
            continue

        # Heading
        m_h = re.match(r"^(#{1,4})\s+(.+)$", stripped)
        if m_h:
            lvl = len(m_h.group(1))
            raw_title = m_h.group(2).strip()
            slug = pending_anchor or slugify(raw_title)
            pending_anchor = None
            if lvl in (2, 3):
                toc.append({"id": slug, "title": re.sub(r"[`*_]", "", raw_title), "level": lvl})
            out.append(f'<h{lvl} id="{html.escape(slug)}">{convert_inline(raw_title, doc_rel, path_to_id)}</h{lvl}>')
            i += 1
            continue

        # Table
        if stripped.startswith("|") and i + 1 < n and re.match(r"^\|[\s:\-|]+\|$", lines[i + 1].strip()):
            header_cells = [c.strip() for c in stripped.strip("|").split("|")]
            i += 2
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            th_html = "".join(f"<th>{convert_inline(c, doc_rel, path_to_id)}</th>" for c in header_cells)
            tb_rows = [
                "<tr>" + "".join(f"<td>{convert_inline(c, doc_rel, path_to_id)}</td>" for c in r) + "</tr>"
                for r in rows
            ]
            out.append(f'<div class="table-wrap"><table><thead><tr>{th_html}</tr></thead><tbody>{"".join(tb_rows)}</tbody></table></div>')
            continue

        # Unordered list (with optional task list checkboxes)
        if re.match(r"^[-*]\s+", stripped):
            items = []
            is_task = False
            while i < n and re.match(r"^[-*]\s+", lines[i].strip()):
                raw_item = re.sub(r"^[-*]\s+", "", lines[i].strip())
                m_chk = re.match(r"^\[([ xX])\]\s+(.+)$", raw_item)
                if m_chk:
                    is_task = True
                    checked = " checked" if m_chk.group(1).lower() == "x" else ""
                    items.append(
                        f'<li class="task-item"><input type="checkbox" disabled{checked} aria-label="Mục kiểm tra"><span>{convert_inline(m_chk.group(2), doc_rel, path_to_id)}</span></li>'
                    )
                else:
                    items.append(f"<li>{convert_inline(raw_item, doc_rel, path_to_id)}</li>")
                i += 1
            cls = ' class="task-list"' if is_task else ""
            out.append(f"<ul{cls}>{''.join(items)}</ul>")
            continue

        # Ordered list
        if re.match(r"^\d+\.\s+", stripped):
            items = []
            while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                items.append(f'<li>{convert_inline(re.sub(r"^\\d+\\.\\s+", "", lines[i].strip()), doc_rel, path_to_id)}</li>')
                i += 1
            out.append(f'<ol>{"".join(items)}</ol>')
            continue

        # Paragraph
        para_lines = [stripped]
        i += 1
        while i < n:
            nxt = lines[i].strip()
            if (
                not nxt
                or nxt.startswith(("#", "```", "|", "<a ", ">"))
                or re.match(r"^(?:---+|\*\*\*+|___+)$", nxt)
                or re.match(r"^([-*]|\d+\.)\s+", nxt)
            ):
                break
            para_lines.append(nxt)
            i += 1
        para = " ".join(para_lines)
        if para.startswith(
            (
                "[Mục lục](README.md)",
                "[Mục lục tài liệu](../README.md)",
                "[Đọc sáu bản đồ",
                "[Trở về nghiên cứu]",
                "[So sánh và ưu tiên",
            )
        ):
            continue
        out.append(f"<p>{convert_inline(para, doc_rel, path_to_id)}</p>")

    return "\n".join(out), toc


def build_self_contained_ds_app() -> str:
    """Self-contained interactive Design System showcase built purely from docs/07-Design-System.md."""
    return """<!doctype html>
<html lang="vi" data-palette="classic">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Design System P0 · Bản tương tác độc lập</title>
<style>
:root{
  --page:#F6F9FF;--panel:#FFFFFF;--ink:#192F59;--body:#435674;--mute:#536580;
  --primary:#2E548A;--primary-h:#244675;--accent:#C83538;--danger:#A0201A;
  --line:#D7E2F1;--ctrl:#79899D;--focus:#155AC4;--sel:#E7F1FF;--gold:#FFB324;
  --ok-fg:#007A50;--ok-bg:#D3FAE9;--info-fg:#2E548A;--info-bg:#E7F1FF;
  --warn-fg:#904B00;--warn-bg:#FFF0C2;--att-fg:#C83538;--att-bg:#FFF0EF;
  --neu-fg:#4F5D71;--neu-bg:#EDF0F5;
  --cat-job-fg:#00668F;--cat-job-bg:#D7F4FF;
  --cat-int-fg:#6733C5;--cat-int-bg:#EFE5FF;
  --cat-res-fg:#2E548A;--cat-res-bg:#E7F1FF;
  --cat-exc-fg:#904B00;--cat-exc-bg:#FFF0C2;
  --cat-act-fg:#BA2165;--cat-act-bg:#FFE2EF;
  --cat-swp-fg:#006D72;--cat-swp-bg:#CEF8F5;
}
:root[data-palette="classic"]{
  --page:#F5F8FC;--ink:#1D3860;--sel:#EDF2F9;--gold:#C99A3B;
  --ok-fg:#127A54;--ok-bg:#E7F5F0;--info-fg:#2E548A;--info-bg:#EDF2F9;
  --warn-fg:#865E12;--warn-bg:#FBF4E5;--att-fg:#C83538;--att-bg:#FDF0F0;
  --cat-job-fg:#2E548A;--cat-job-bg:#E7F1FF;
  --cat-int-fg:#C83538;--cat-int-bg:#FFF0EF;
  --cat-res-fg:#2E548A;--cat-res-bg:#EDF2F9;
  --cat-exc-fg:#865E12;--cat-exc-bg:#FBF4E5;
  --cat-act-fg:#C83538;--cat-act-bg:#FFF0EF;
  --cat-swp-fg:#2E548A;--cat-swp-bg:#E7F1FF;
}
*{box-sizing:border-box}
body{margin:0;background:var(--page);color:var(--ink);font:400 15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
button,input,textarea{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.wrap{max-width:1180px;margin:auto;padding:20px clamp(14px,3vw,32px) 48px}
.bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid var(--line);margin-bottom:20px}
.tabs,.tools,.badges,.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.btn{min-height:44px;padding:8px 16px;border-radius:24px;border:1px solid transparent;font:600 14px/1.2 inherit;cursor:pointer;background:var(--primary);color:#fff}
.btn:hover{background:var(--primary-h)}
.btn.outline{background:var(--panel);color:var(--ink);border-color:var(--line)}
.btn.outline[aria-pressed=true]{background:var(--sel);color:var(--primary);border-color:var(--primary)}
.btn.danger{background:var(--danger)}
.btn:disabled{opacity:.55;cursor:default}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px;min-width:0}
h1{font-size:24px;margin:0} h2{font-size:18px;margin:0 0 12px} h3{font-size:15px;margin:0 0 8px}
p{margin:6px 0;color:var(--body)}
.meta{font-size:13px;color:var(--mute)}
.grid2{display:grid;grid-template-columns:minmax(0,39fr) minmax(0,61fr);gap:20px;align-items:start}
.swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.swatch{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel)}
.swatch-bar{height:48px;border-bottom:1px solid var(--line)}
.swatch-body{padding:10px 12px;font-size:13px}
.swatch-body code{display:block;color:var(--mute);font-size:12px;margin-top:2px}
.badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:6px;font:600 12px/1.3 inherit}
.row{display:grid;gap:4px;width:100%;text-align:left;padding:14px;border:0;border-bottom:1px solid var(--line);background:var(--panel);cursor:pointer}
.row:last-child{border-bottom:0}
.row[aria-pressed=true]{background:var(--sel);box-shadow:inset 4px 0 0 var(--primary)}
.row strong{font-size:15px;color:var(--ink)}
.field{display:grid;gap:6px;margin-top:12px}
.field label{font:600 14px/1.3 inherit}
textarea{width:100%;min-height:84px;padding:10px 12px;border:1px solid var(--ctrl);border-radius:12px;background:var(--panel);font-size:15px}
.choice{display:flex;align-items:center;gap:10px;min-height:44px;margin-top:8px;cursor:pointer;font-size:14px}
.type-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}
.space-row{display:flex;align-items:center;gap:14px;padding:8px 0;border-bottom:1px solid var(--line);font-size:13px}
.space-bar{height:12px;background:var(--primary);border-radius:4px}
dialog{border:0;border-radius:16px;padding:22px;max-width:460px;width:calc(100% - 28px);background:var(--panel);color:var(--ink)}
dialog::backdrop{background:rgba(29,56,96,.42)}
[hidden]{display:none!important}
@media(max-width:820px){.grid2{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="wrap">
  <div class="bar">
    <div>
      <h1>Design System P0 · Bản thử tương tác</h1>
      <p class="meta">Độc lập hoàn toàn trong thư mục <code>docs/</code> · Bảng màu mặc định: Cổ điển (<code>classic</code>)</p>
    </div>
    <div class="tools">
      <button class="btn outline" id="pal" type="button">Bảng màu: Cổ điển</button>
      <button class="btn outline" id="lang" type="button">English</button>
    </div>
  </div>
  <div class="tabs" style="margin-bottom:18px">
    <button class="btn outline" data-tab="flow" aria-pressed="true" type="button">Thử CH01 / CH02 / UT01</button>
    <button class="btn outline" data-tab="status" aria-pressed="false" type="button">22 trạng thái &amp; danh mục</button>
    <button class="btn outline" data-tab="foundation" aria-pressed="false" type="button">Màu, chữ &amp; khoảng cách</button>
  </div>
  <section id="tab-flow"><div class="grid2"><div class="card" style="padding:0;overflow:hidden" id="rows"></div><div class="card" id="detail"></div></div></section>
  <section id="tab-status" hidden>
    <div class="card" style="margin-bottom:16px"><h2>Phân loại cơ hội &amp; đồ cũ</h2><div class="badges" id="cats" style="margin-top:12px"></div></div>
    <div class="card"><h2>22 nhãn trạng thái nghiệp vụ (status.json)</h2><div id="statuses"></div></div>
  </section>
  <section id="tab-foundation" hidden>
    <div class="card" style="margin-bottom:16px"><h2>Màu ngữ nghĩa chính</h2><div class="swatches" id="swatches"></div></div>
    <div class="grid2"><div class="card"><h2>Hệ thống kiểu chữ</h2><div id="types"></div></div><div class="card"><h2>Nhịp khoảng cách 4 px</h2><div id="spaces"></div></div></div>
  </section>
</div>
<dialog id="dlg"><h2 id="dlg-title"></h2><p id="dlg-body" style="white-space:pre-line"></p><div class="actions" style="margin-top:16px"><button class="btn outline" id="dlg-no" type="button">Quay lại</button><button class="btn" id="dlg-yes" type="button"></button></div></dialog>
<script>
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
let lang=0, sel=0;
const jobs=[
  {cat:'res',vi:'Nghiên cứu',en:'Research',title:'Trợ lý nghiên cứu dữ liệu đô thị',org:'Viện Kỹ thuật và Khoa học Máy tính',due:'15/03/2027 · 17:00 (UTC+7)',place:'Tại trường',cv:true,intro:'',hasCv:false,state:null},
  {cat:'int',vi:'Thực tập',en:'Internship',title:'Thực tập sinh thiết kế sản phẩm',org:'Nhóm Trải nghiệm số',due:'10/03/2027 · 17:00 (UTC+7)',place:'Kết hợp',cv:true,intro:'',hasCv:false,state:null},
  {cat:'exc',vi:'Trao đổi quốc tế',en:'Exchange',title:'Trao đổi hè tại Singapore',org:'Phòng Hợp tác quốc tế',due:'22/03/2027 · 17:00 (UTC+7)',place:'Singapore',cv:false,intro:'',hasCv:false,state:null}
];
const statusGroups=[
  {vi:'Cơ hội (6)',en:'Opportunity (6)',items:[['Nháp','Draft','neu'],['Chờ duyệt','Pending approval','warn'],['Cần sửa','Changes requested','att'],['Đang mở','Open','ok'],['Đã đóng','Closed','neu'],['Bị ẩn','Hidden','att']]},
  {vi:'Ứng tuyển (5)',en:'Application (5)',items:[['Đã nộp','Submitted','info'],['Đang xem xét','Under review','warn'],['Được chọn','Selected','ok'],['Không được chọn','Not selected','att'],['Đã rút','Withdrawn','neu']]},
  {vi:'Đồ cũ (6)',en:'Secondhand items (6)',items:[['Nháp','Draft','neu'],['Đang mở','Open','ok'],['Đã hẹn','Reserved','warn'],['Hoàn tất','Completed','ok'],['Đã hủy','Cancelled','neu'],['Bị ẩn','Hidden','att']]},
  {vi:'Báo cáo (4)',en:'Report (4)',items:[['Mới nhận','New','info'],['Đang xử lý','In progress','warn'],['Có vi phạm','Violation found','att'],['Không vi phạm','No violation','ok']]},
  {vi:'Nhãn bổ sung (1)',en:'Overlay (1)',items:[['Tạm dừng','Paused','warn']]}
];
const catDefs=[['Việc làm','Job','job'],['Thực tập','Internship','int'],['Nghiên cứu','Research','res'],['Trao đổi quốc tế','Exchange','exc'],['Ngoại khóa','Extracurricular','act'],['Cho tặng','Giveaway','ok'],['Trao đổi đồ','Swap','swp'],['Cần tìm / Hạn gấp','Wanted / Urgent','att']];
const badge=(txt,t)=>{
  const map={ok:['--ok-fg','--ok-bg'],info:['--info-fg','--info-bg'],warn:['--warn-fg','--warn-bg'],att:['--att-fg','--att-bg'],neu:['--neu-fg','--neu-bg'],
    job:['--cat-job-fg','--cat-job-bg'],int:['--cat-int-fg','--cat-int-bg'],res:['--cat-res-fg','--cat-res-bg'],exc:['--cat-exc-fg','--cat-exc-bg'],act:['--cat-act-fg','--cat-act-bg'],swp:['--cat-swp-fg','--cat-swp-bg']}[t];
  return `<span class="badge" style="color:var(${map[0]});background:var(${map[1]})">${txt}</span>`;
};
function renderFlow(){
  $('#rows').innerHTML=jobs.map((j,i)=>`<button type="button" class="row" data-i="${i}" aria-pressed="${i===sel}">
    <div class="badges">${badge(lang?j.en:j.vi,j.cat)}${j.state?badge(j.state==='submitted'?(lang?'Submitted':'Đã nộp'):(lang?'Withdrawn':'Đã rút'),j.state==='submitted'?'info':'neu'):''}</div>
    <strong>${j.title}</strong><span class="meta">${j.org} · ${j.due.split(' ')[0]}</span></button>`).join('');
  const j=jobs[sel];
  $('#detail').innerHTML=`<div class="badges">${badge(lang?j.en:j.vi,j.cat)}${j.state?badge(j.state==='submitted'?(lang?'Submitted':'Đã nộp'):(lang?'Withdrawn':'Đã rút'),j.state==='submitted'?'info':'neu'):''}</div>
    <h2 style="margin-top:10px">${j.title}</h2><p class="meta">${j.org} · ${j.place} · ${j.due}</p>
    <p class="meta">${lang?'CV requirement':'Yêu cầu CV'}: <strong>${j.cv?(lang?'CV required':'Cần đính kèm CV'):(lang?'Optional':'Tùy chọn')}</strong></p>
    <div class="field"><label for="intro">${lang?'Introduction':'Lời giới thiệu'}</label><textarea id="intro" ${j.state?'disabled':''} placeholder="${lang?'Why are you interested?':'Bạn quan tâm đến cơ hội này vì…'}">${j.intro}</textarea></div>
    <label class="choice"><input type="checkbox" id="cv" ${j.hasCv?'checked':''} ${j.state?'disabled':''}>${lang?'Attach sample PDF CV':'Đính kèm CV mẫu (PDF)'}</label>
    <div id="err" role="alert" style="color:var(--danger);font-size:13px;margin-top:4px"></div>
    <div class="actions" style="margin-top:14px"><button class="btn" id="review" type="button" ${j.state?'disabled':''}>${lang?'Review & Submit':'Xem lại & Nộp thử'}</button><button class="btn danger" id="withdraw" type="button" ${j.state==='submitted'?'':'disabled'}>${lang?'Withdraw':'Rút hồ sơ'}</button></div>`;
  $('#intro').oninput=e=>j.intro=e.target.value;
  $('#cv').onchange=e=>{j.hasCv=e.target.checked;$('#err').textContent=''};
  $('#review').onclick=()=>{
    if(j.cv&&!j.hasCv){$('#err').textContent=lang?'CV is required for this opportunity.':'Cơ hội này yêu cầu đính kèm CV.';$('#cv').focus();return}
    openDlg(lang?'Review application':'Xem lại hồ sơ',`${j.title}\\n${j.org}\\nCV: ${j.hasCv?'CV_mau.pdf':(lang?'None':'Không kèm')}\\n${j.intro}`,lang?'Submit':'Nộp thử',false,()=>{j.state='submitted';renderFlow()});
  };
  $('#withdraw').onclick=()=>openDlg(lang?'Withdraw application?':'Rút hồ sơ?',lang?'You cannot reapply for this opportunity.':'Bạn không thể nộp lại cho cơ hội này. Người tuyển sẽ mất quyền xem CV.',lang?'Withdraw':'Rút hồ sơ',true,()=>{j.state='withdrawn';renderFlow()});
}
function openDlg(title,body,okLabel,danger,fn){
  const d=$('#dlg');$('#dlg-title').textContent=title;$('#dlg-body').textContent=body;
  const yes=$('#dlg-yes');yes.textContent=okLabel;yes.className='btn'+(danger?' danger':'');
  yes.onclick=()=>{d.close();fn()};$('#dlg-no').onclick=()=>d.close();d.showModal();
}
function renderStatus(){
  $('#cats').innerHTML=catDefs.map(([vi,en,t])=>badge(lang?en:vi,t)).join('');
  $('#statuses').innerHTML=statusGroups.map(g=>`<h3 style="margin-top:14px">${lang?g.en:g.vi}</h3><div class="badges">${g.items.map(([vi,en,t])=>badge(lang?en:vi,t)).join('')}</div>`).join('');
}
function renderFoundation(){
  const classic=document.documentElement.dataset.palette==='classic';
  const sw=[['text.main',classic?'#1D3860':'#192F59','Tiêu đề, nội dung chính'],['action.primary','#2E548A','Nút chính, điều hướng (7,63:1)'],['action.accent','#C83538','Điểm nhấn, Tìm ngay (5,22:1)'],['action.danger','#A0201A','Rút, ẩn, thu hồi'],['surface.page',classic?'#F5F8FC':'#F6F9FF','Nền trang'],['surface.selected',classic?'#EDF2F9':'#E7F1FF','Hàng đang chọn'],['accent.gold',classic?'#C99A3B':'#FFB324','Điểm nhấn học thuật'],['border.divider','#D7E2F1','Đường phân cách 1 px']];
  $('#swatches').innerHTML=sw.map(([n,c,desc])=>`<div class="swatch"><div class="swatch-bar" style="background:${c}"></div><div class="swatch-body"><strong>${n}</strong><code>${c}</code><span class="meta">${desc}</span></div></div>`).join('');
  const types=[['page',30,36,700],['detail',24,30,700],['section',18,24,700],['row',15,20,700],['body',15,24,400],['action',14,20,600],['meta',13,18,500],['label',12,16,600]];
  $('#types').innerHTML=types.map(([n,s,l,w])=>`<div class="type-row"><span style="font:${w} ${s}px/${l}px inherit">Cơ hội nghiên cứu</span><code class="meta">${n} · ${s}/${l}px · ${w}</code></div>`).join('');
  $('#spaces').innerHTML=[4,8,12,16,20,24,32,48,64].map(px=>`<div class="space-row"><code style="min-width:56px">${px} px</code><div class="space-bar" style="width:${px*3}px"></div></div>`).join('');
}
$('#rows').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;sel=+b.dataset.i;renderFlow()};
all('[data-tab]').forEach(b=>b.onclick=()=>{all('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));['flow','status','foundation'].forEach(k=>$('#tab-'+k).hidden=b.dataset.tab!==k)});
$('#pal').onclick=()=>{const cur=document.documentElement.dataset.palette==='classic'?'fresh':'classic';document.documentElement.dataset.palette=cur;$('#pal').textContent=cur==='classic'?(lang?'Palette: Classic':'Bảng màu: Cổ điển'):(lang?'Palette: Fresh':'Bảng màu: Tươi sáng');renderFoundation()};
$('#lang').onclick=()=>{lang=1-lang;$('#lang').textContent=lang?'Tiếng Việt':'English';const classic=document.documentElement.dataset.palette==='classic';$('#pal').textContent=classic?(lang?'Palette: Classic':'Bảng màu: Cổ điển'):(lang?'Palette: Fresh':'Bảng màu: Tươi sáng');renderFlow();renderStatus()};
renderFlow();renderStatus();renderFoundation();
</script>
</body>
</html>"""


def build_portal_data() -> tuple[dict, list[dict], list[dict]]:
    ordered, groups, path_to_id = discover_docs()
    docs_payload = {}
    search_index = []
    for d in ordered:
        raw = (DOCS / d["file"]).read_text(encoding="utf-8")
        body_html, toc = render_markdown(raw, d["file"], path_to_id)
        plain = strip_md(raw)
        docs_payload[d["id"]] = {
            "id": d["id"],
            "group": d["group"],
            "title": d["title"],
            "badge": d["badge"],
            "file": d["file"],
            "app": d["app"],
            "toc": toc,
            "html": body_html,
        }
        search_index.append({"id": d["id"], "title": d["title"], "file": d["file"], "text": plain})
    return docs_payload, groups, search_index


def build_portal() -> Path:
    docs_payload, groups, search_index = build_portal_data()

    apps_b64 = {
        "app-system": base64.b64encode(build_self_contained_ds_app().encode("utf-8")).decode("ascii"),
        "app-persona": base64.b64encode((DOCS / "ux-research/Persona-Journey.html").read_bytes()).decode("ascii"),
    }

    app_meta = {
        "app-system": {"title": "Thử Design System, bảng màu & 22 trạng thái", "source": "07-Design-System.md", "doc": "07-system"},
        "app-persona": {"title": "Bản đồ Persona & Journey tương tác (VI/EN)", "source": "ux-research/Persona-Journey.html", "doc": "ux-persona"},
    }

    page = f"""<!doctype html>
<html lang="vi" data-palette="classic">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>VinUni Opportunity Hub · Thư viện tài liệu P0</title>
<style>
:root{{
  --page:#F6F9FF;--panel:#FFFFFF;--ink:#192F59;--body:#435674;--mute:#536580;
  --primary:#2E548A;--primary-h:#244675;--accent:#C83538;--danger:#A0201A;--gold:#FFB324;
  --line:#D7E2F1;--sel:#E7F1FF;--hover:#F6F9FF;--focus:#155AC4;
  --ok-fg:#007A50;--ok-bg:#D3FAE9;--warn-fg:#904B00;--warn-bg:#FFF0C2;--att-fg:#C83538;--att-bg:#FFF0EF;
  --flow-line:#536580;--r:14px;--rs:10px;--nav-w:284px;--hdr-h:64px;
}}
:root[data-palette="classic"]{{
  --page:#F5F8FC;--ink:#1D3860;--sel:#EDF2F9;--hover:#F5F8FC;--gold:#C99A3B;
  --ok-fg:#127A54;--ok-bg:#E7F5F0;--warn-fg:#865E12;--warn-bg:#FBF4E5;--att-fg:#C83538;--att-bg:#FDF0F0;
}}
*{{box-sizing:border-box}}
html{{scroll-behavior:smooth}}
body{{margin:0;background:var(--page);color:var(--ink);font:400 15px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;overflow-wrap:anywhere}}
button,input,textarea,select{{font:inherit;color:inherit}}
:focus-visible{{outline:3px solid var(--focus);outline-offset:2px}}
a{{color:var(--primary);text-underline-offset:3px}}
a:hover{{color:var(--primary-h)}}
[hidden]{{display:none!important}}

/* Header */
.topbar{{position:sticky;top:0;z-index:30;min-height:var(--hdr-h);background:var(--panel);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;padding:10px clamp(12px,2.5vw,24px)}}
.brand{{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font-weight:700;font-size:15px;white-space:nowrap}}
.brand-mark{{width:32px;height:32px;border-radius:9px;background:var(--primary);color:#fff;display:grid;place-items:center;font-weight:800;font-size:14px;flex:none}}
.brand small{{display:block;font-weight:600;font-size:11px;color:var(--accent);letter-spacing:.04em;text-transform:uppercase;line-height:1.1}}
.live-pill{{font:700 11px/1 inherit;padding:5px 10px;border-radius:20px;background:var(--ok-bg);color:var(--ok-fg);white-space:nowrap}}
.search-wrap{{position:relative;flex:1;max-width:420px;margin-left:auto}}
.search-wrap input{{width:100%;min-height:44px;padding:8px 40px 8px 36px;border:1px solid var(--line);border-radius:24px;background:var(--page);font-size:14px}}
.search-wrap input:focus{{background:var(--panel);border-color:var(--primary)}}
.search-ico{{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--mute);pointer-events:none;font-size:15px}}
.search-kbd{{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:11px;color:var(--mute);border:1px solid var(--line);border-radius:6px;padding:2px 6px;background:var(--panel);pointer-events:none}}
.search-pop{{position:absolute;top:calc(100% + 6px);left:0;right:0;max-height:70vh;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 32px rgba(29,56,96,.14);padding:8px;z-index:50}}
.search-hit{{display:block;width:100%;text-align:left;padding:10px 12px;border:0;background:none;border-radius:10px;cursor:pointer}}
.search-hit:hover,.search-hit:focus-visible{{background:var(--sel)}}
.search-hit strong{{display:block;font-size:14px;color:var(--ink)}}
.search-hit span{{display:block;font-size:12px;color:var(--mute);margin-top:2px}}
.tbtn{{min-height:44px;padding:0 14px;border-radius:24px;border:1px solid var(--line);background:var(--panel);font:600 13px/1 inherit;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}}
.tbtn:hover{{background:var(--sel);border-color:var(--primary);color:var(--primary)}}
.tbtn.primary{{background:var(--primary);color:#fff;border-color:var(--primary)}}
.tbtn.primary:hover{{background:var(--primary-h);color:#fff}}
.tbtn.accent{{background:var(--accent);color:#fff;border-color:var(--accent)}}
.tbtn.danger{{background:var(--danger);color:#fff;border-color:var(--danger)}}
.tbtn:disabled{{opacity:.55;cursor:default}}
#menu-btn{{display:none;min-width:44px;padding:0;justify-content:center}}

/* Shell */
.shell{{display:grid;grid-template-columns:var(--nav-w) minmax(0,1fr);min-height:calc(100vh - var(--hdr-h))}}
.sidebar{{position:sticky;top:var(--hdr-h);height:calc(100vh - var(--hdr-h));overflow:auto;background:var(--panel);border-right:1px solid var(--line);padding:14px 12px 32px}}
.nav-group{{margin-top:16px}}
.nav-group:first-child{{margin-top:0}}
.nav-lbl{{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--mute);padding:4px 10px 6px}}
.nav-item{{display:flex;align-items:center;gap:9px;width:100%;min-height:44px;padding:8px 10px;border:0;border-radius:10px;background:none;text-align:left;cursor:pointer;font-size:13.5px;color:var(--body);font-weight:500}}
.nav-item:hover{{background:var(--hover);color:var(--ink)}}
.nav-item[aria-current="page"]{{background:var(--sel);color:var(--primary);font-weight:700;box-shadow:inset 3px 0 0 var(--primary)}}
.nav-badge{{font:700 11px/1 ui-monospace,Menlo,monospace;min-width:24px;height:20px;display:grid;place-items:center;border-radius:6px;background:var(--page);color:var(--primary);border:1px solid var(--line);flex:none}}
.nav-item[aria-current="page"] .nav-badge{{background:var(--primary);color:#fff;border-color:var(--primary)}}
.nav-item.app-item .nav-badge{{background:var(--att-bg);color:var(--accent);border-color:transparent}}
.nav-item.app-item[aria-current="page"] .nav-badge{{background:var(--accent);color:#fff}}

/* Main */
.stage{{min-width:0;padding:24px clamp(16px,3vw,40px) 64px}}
.stage.app-mode{{padding:16px clamp(12px,2vw,24px) 24px}}
.doc-grid{{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:28px;align-items:start;max-width:1180px;margin:auto}}
.doc-grid.no-toc{{grid-template-columns:minmax(0,1fr);max-width:980px}}
.doc-card{{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:clamp(20px,3vw,36px);min-width:0}}
.doc-bar{{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;margin-bottom:18px;border-bottom:1px solid var(--line)}}
.doc-bar-right{{display:flex;flex-wrap:wrap;align-items:center;gap:8px}}
.doc-path{{font:600 12px/1.3 ui-monospace,Menlo,monospace;color:var(--mute);background:var(--page);padding:5px 10px;border-radius:8px;border:1px solid var(--line)}}
.mode-tabs{{display:inline-flex;gap:6px;background:var(--page);padding:4px;border-radius:26px;border:1px solid var(--line)}}
.mode-tabs button{{min-height:38px;padding:6px 14px;border:0;border-radius:22px;background:none;font:600 13px/1 inherit;cursor:pointer;color:var(--body)}}
.mode-tabs button[aria-selected="true"]{{background:var(--primary);color:#fff}}

/* Rendered Markdown */
.meta-chips{{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}}
.meta-chip{{font:600 12px/1.2 inherit;padding:4px 10px;border-radius:20px;background:var(--page);color:var(--mute);border:1px solid var(--line)}}
.meta-chip.status{{background:var(--sel);color:var(--primary);border-color:transparent}}
.article h1{{font-size:clamp(24px,2.8vw,30px);line-height:1.25;margin:0 0 12px;color:var(--ink)}}
.article h2{{font-size:20px;line-height:1.3;margin:30px 0 10px;padding-top:14px;border-top:1px solid var(--line);color:var(--ink);scroll-margin-top:82px}}
.article h3{{font-size:16px;line-height:1.35;margin:22px 0 8px;color:var(--primary);scroll-margin-top:82px}}
.article h4{{font-size:15px;margin:16px 0 6px;color:var(--ink)}}
.article p{{margin:0 0 12px;color:var(--body)}}
.article ul,.article ol{{margin:0 0 14px;padding-left:22px;color:var(--body)}}
.article li{{margin:5px 0}}
.article ul.task-list{{list-style:none;padding-left:4px}}
.article li.task-item{{display:flex;align-items:flex-start;gap:8px}}
.article li.task-item input{{margin-top:4px;accent-color:var(--primary)}}
.article strong{{color:var(--ink)}}
.article hr{{border:0;border-top:1px solid var(--line);margin:24px 0}}
.article blockquote{{margin:14px 0;padding:12px 16px;border-left:4px solid var(--primary);background:var(--page);border-radius:0 10px 10px 0;color:var(--body)}}
.callout{{margin:14px 0;padding:12px 16px;border-radius:10px;border-left:4px solid var(--primary);background:var(--sel);color:var(--ink)}}
.callout strong{{display:block;font-size:13px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}}
.callout-tip{{border-left-color:var(--ok-fg);background:var(--ok-bg)}}
.callout-warning{{border-left-color:var(--warn-fg);background:var(--warn-bg)}}
.callout-caution{{border-left-color:var(--accent);background:var(--att-bg)}}
.callout-important{{border-left-color:var(--primary);background:var(--sel)}}
.article code{{font:500 13px/1.4 ui-monospace,Menlo,monospace;background:var(--page);color:var(--ink);padding:2px 6px;border-radius:5px;border:1px solid var(--line)}}
.code-block{{background:#142542;color:#EBF2FF;padding:14px 16px;border-radius:10px;overflow:auto;margin:12px 0 16px;font:13px/1.5 ui-monospace,Menlo,monospace}}
.code-block code{{background:none;border:0;color:inherit;padding:0}}
.ext-ref{{display:inline-block;font-size:13px;font-weight:600;color:var(--mute);background:var(--page);border:1px dashed var(--line);border-radius:6px;padding:1px 7px}}

/* Tables */
.table-wrap{{overflow-x:auto;margin:14px 0 18px;border:1px solid var(--line);border-radius:10px}}
table{{width:100%;border-collapse:collapse;font-size:14px;text-align:left}}
th{{background:var(--page);color:var(--ink);font-weight:700;padding:10px 12px;border-bottom:1px solid var(--line);white-space:nowrap}}
td{{padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top;color:var(--body)}}
tr:last-child td{{border-bottom:0}}
tbody tr:hover td{{background:var(--hover)}}

/* Figures */
.doc-fig{{margin:14px 0;text-align:center}}
.doc-fig img{{max-width:100%;height:auto;border-radius:10px;border:1px solid var(--line);cursor:zoom-in;display:block;margin:auto;background:var(--page)}}
.doc-fig figcaption{{font-size:12.5px;color:var(--mute);margin-top:6px}}
td .doc-fig{{margin:4px 0}}
td .doc-fig img{{max-height:360px}}

/* Mermaid SVG */
.flow-diagram{{overflow-x:auto;margin:14px 0 18px;padding:14px;background:var(--page);border:1px solid var(--line);border-radius:12px}}
.flow-diagram svg{{display:block;margin:auto;max-width:100%;height:auto}}
.flow-pill{{fill:var(--primary);stroke:var(--primary);stroke-width:1.5}}
.flow-step{{fill:var(--panel);stroke:var(--primary);stroke-width:1.4}}
.flow-decision{{fill:var(--warn-bg);stroke:var(--warn-fg);stroke-width:1.4}}
.flow-txt{{font:600 12px/1.3 system-ui,-apple-system,sans-serif;fill:var(--ink)}}
.flow-txt-pill{{fill:#FFFFFF}}
.flow-edge-lbl{{font:600 11px/1 system-ui,-apple-system,sans-serif;fill:var(--mute)}}

/* TOC & Pager */
.toc{{position:sticky;top:calc(var(--hdr-h) + 20px);max-height:calc(100vh - var(--hdr-h) - 40px);overflow:auto;padding-left:14px;border-left:1px solid var(--line)}}
.toc h4{{margin:0 0 10px;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:var(--mute)}}
.toc a{{display:block;padding:5px 0;font-size:13px;color:var(--mute);text-decoration:none;line-height:1.35}}
.toc a:hover{{color:var(--primary)}}
.toc a.lvl3{{padding-left:12px;font-size:12.5px}}
.pager{{display:flex;justify-content:space-between;gap:12px;margin-top:28px;padding-top:18px;border-top:1px solid var(--line);flex-wrap:wrap}}

/* Overview */
.hero{{background:linear-gradient(125deg,var(--ink),var(--primary));color:#fff;border-radius:16px;padding:clamp(22px,3vw,34px);margin-bottom:22px}}
.hero h1{{margin:0 0 8px;font-size:clamp(24px,3vw,32px);color:#fff}}
.hero p{{margin:0;color:rgba(255,255,255,.88);max-width:740px}}
.stats{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:20px}}
.stat{{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px 14px}}
.stat strong{{display:block;font-size:22px;line-height:1.2}}
.stat span{{font-size:12.5px;opacity:.9}}
.cards{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-bottom:24px}}
.ov-card{{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;text-align:left;cursor:pointer;transition:border-color .12s,box-shadow .12s}}
.ov-card:hover{{border-color:var(--primary);box-shadow:0 4px 16px rgba(46,84,138,.08)}}
.ov-card h3{{margin:0;font-size:15.5px;color:var(--ink)}}
.ov-card p{{margin:0;font-size:13.5px;color:var(--body);flex:1}}
.ov-tag{{align-self:flex-start;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:20px;background:var(--sel);color:var(--primary)}}
.ov-tag.red{{background:var(--att-bg);color:var(--accent)}}
.sec-title{{font-size:18px;margin:24px 0 12px;color:var(--ink)}}
.roles-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}}
.role-box{{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px}}
.role-box strong{{display:block;margin-bottom:6px;color:var(--ink)}}
.role-links{{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}}
.chip{{min-height:36px;padding:4px 11px;border-radius:18px;border:1px solid var(--line);background:var(--page);font:600 12.5px/1 inherit;cursor:pointer;color:var(--primary)}}
.chip:hover{{background:var(--sel);border-color:var(--primary)}}

/* Interactive App Frame */
.app-shell{{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column;height:calc(100vh - var(--hdr-h) - 42px);min-height:600px}}
.app-head{{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--page)}}
.app-head strong{{font-size:14.5px;color:var(--ink)}}
.app-frame{{flex:1;width:100%;border:0;background:#fff}}

/* Lightbox & Toast */
dialog.lightbox{{border:0;border-radius:14px;padding:12px;max-width:94vw;max-height:92vh;background:var(--panel);color:var(--ink)}}
dialog::backdrop{{background:rgba(20,37,66,.65)}}
dialog.lightbox img{{max-width:88vw;max-height:78vh;display:block;margin:auto;border-radius:8px}}
.lb-bar{{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;font-size:13px;color:var(--body)}}
.toast{{position:fixed;bottom:18px;right:18px;z-index:60;background:var(--ink);color:#fff;padding:11px 16px;border-radius:12px;font-size:13.5px;box-shadow:0 8px 24px rgba(0,0,0,.22);max-width:90vw}}

/* Responsive */
.backdrop{{display:none;position:fixed;inset:0;background:rgba(20,37,66,.45);z-index:35}}
@media(max-width:1160px){{.doc-grid{{grid-template-columns:minmax(0,1fr)}}.toc{{display:none}}}}
@media(max-width:960px){{
  #menu-btn{{display:inline-flex}}
  .shell{{grid-template-columns:1fr}}
  .sidebar{{position:fixed;top:0;left:0;bottom:0;height:100vh;width:min(300px,86vw);z-index:40;transform:translateX(-105%);transition:transform .18s ease;box-shadow:8px 0 24px rgba(0,0,0,.18)}}
  .sidebar.open{{transform:translateX(0)}}
  .backdrop.open{{display:block}}
  .stats{{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .search-kbd{{display:none}}
  .brand span{{display:none}}
}}
@media(max-width:520px){{.topbar{{gap:8px}}.tbtn span{{display:none}}.live-pill{{display:none}}}}
</style>
</head>
<body>
<header class="topbar">
  <button id="menu-btn" class="tbtn" type="button" aria-label="Mở danh mục tài liệu" aria-expanded="false">☰</button>
  <a href="#overview" class="brand" id="brand-home">
    <span class="brand-mark" aria-hidden="true">OH</span>
    <span><small>VinUni · Docs P0</small>Opportunity Hub</span>
  </a>
  <span id="live-pill" class="live-pill" hidden>Live · Reload để cập nhật</span>
  <div class="search-wrap" role="search">
    <span class="search-ico" aria-hidden="true">⌕</span>
    <input id="q" type="search" placeholder="Tìm tài liệu, quy tắc (PX, UT, BS…), màn hình…" aria-label="Tìm trong toàn bộ tài liệu">
    <span class="search-kbd" aria-hidden="true">⌘K</span>
    <div id="hits" class="search-pop" hidden role="listbox" aria-label="Kết quả tìm kiếm"></div>
  </div>
  <button id="pal-btn" class="tbtn" type="button" title="Đổi bảng màu Cổ điển / Tươi sáng">🎨 <span>Cổ điển</span></button>
</header>

<div class="backdrop" id="backdrop"></div>
<div class="shell">
  <nav class="sidebar" id="sidebar" aria-label="Danh mục tài liệu P0"></nav>
  <main class="stage" id="stage" tabindex="-1"></main>
</div>

<dialog class="lightbox" id="lb">
  <img id="lb-img" alt="">
  <div class="lb-bar"><span id="lb-cap"></span><button class="tbtn" id="lb-close" type="button">Đóng (Esc)</button></div>
</dialog>

<div id="toast" class="toast" role="status" hidden></div>

<script id="docs-data" type="application/json">{json.dumps(docs_payload, ensure_ascii=False).replace("</", "<\\/")}</script>
<script id="groups-data" type="application/json">{json.dumps(groups, ensure_ascii=False).replace("</", "<\\/")}</script>
<script id="search-data" type="application/json">{json.dumps(search_index, ensure_ascii=False).replace("</", "<\\/")}</script>
<script id="apps-meta" type="application/json">{json.dumps(app_meta, ensure_ascii=False).replace("</", "<\\/")}</script>
<script id="apps-b64" type="application/json">{json.dumps(apps_b64, ensure_ascii=False)}</script>

<script>
let DOCS = JSON.parse(document.getElementById('docs-data').textContent);
let GROUPS = JSON.parse(document.getElementById('groups-data').textContent);
let SEARCH = JSON.parse(document.getElementById('search-data').textContent);
const APP_META = JSON.parse(document.getElementById('apps-meta').textContent);
const APPS_B64 = JSON.parse(document.getElementById('apps-b64').textContent);
let DOC_ORDER = Object.keys(DOCS);
const decodedApps = {{}};
let LIVE = false;
let LAST_SIG = '';
let currentView = 'overview';
let toastTimer = null;

const APPS_NAV = [
  {{id:'app-system', badge:'DS', label:'Thử Design System & 22 trạng thái'}},
  {{id:'app-persona', badge:'UX', label:'Bản đồ Persona & Journey (VI/EN)'}},
];

const $ = s => document.querySelector(s);
const norm = s => s.toLowerCase().normalize('NFD').replace(/\\p{{M}}/gu,'').replaceAll('đ','d');

function notify(msg){{
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.hidden = true, 3200);
}}

function decodeB64Utf8(b64){{
  if(decodedApps[b64]) return decodedApps[b64];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
  return decodedApps[b64] = new TextDecoder('utf-8').decode(bytes);
}}

async function detectLive(){{
  if(location.protocol === 'file:') return false;
  try{{
    const res = await fetch('/api/state', {{cache:'no-store'}});
    if(!res.ok) return false;
    const data = await res.json();
    if(!data.live) return false;
    LIVE = true;
    DOCS = data.docs;
    GROUPS = data.groups;
    SEARCH = data.search;
    DOC_ORDER = Object.keys(DOCS);
    $('#live-pill').hidden = false;
    return true;
  }}catch{{ return false; }}
}}

function renderSidebar(active){{
  let html = `<div class="nav-group"><button type="button" class="nav-item" data-go="overview" aria-current="${{active==='overview'?'page':'false'}}"><span class="nav-badge">★</span><span>Tổng quan thư mục docs</span></button></div>`;
  for(const g of GROUPS){{
    html += `<div class="nav-group"><div class="nav-lbl">${{g.label}}</div>`;
    for(const id of g.ids){{
      const d = DOCS[id];
      if(!d) continue;
      html += `<button type="button" class="nav-item" data-go="${{id}}" aria-current="${{active===id?'page':'false'}}"><span class="nav-badge">${{d.badge}}</span><span>${{d.title}}</span></button>`;
    }}
    html += `</div>`;
  }}
  html += `<div class="nav-group"><div class="nav-lbl">Bản tương tác (Gom chung)</div>`;
  for(const a of APPS_NAV){{
    html += `<button type="button" class="nav-item app-item" data-go="${{a.id}}" aria-current="${{active===a.id?'page':'false'}}"><span class="nav-badge">${{a.badge}}</span><span>${{a.label}}</span></button>`;
  }}
  html += `</div>`;
  $('#sidebar').innerHTML = html;
}}

function renderOverview(){{
  currentView = 'overview';
  $('#stage').className = 'stage';
  $('#stage').innerHTML = `
    <div style="max-width:1120px;margin:auto">
      <section class="hero">
        <h1>Thư viện tài liệu VinUni Opportunity Hub · P0</h1>
        <p>${{LIVE
          ? 'Đang chạy chế độ <strong>Live Viewer (chỉ đọc)</strong>: sửa tệp <code>.md</code> trong trình soạn thảo của bạn rồi bấm <strong>Reload (⌘R / F5)</strong> để xem ngay bản mới nhất.'
          : 'Trang tổng hợp độc lập toàn bộ tài liệu khám phá sản phẩm, quy tắc nghiệp vụ, luồng thao tác, kiến trúc màn hình, thiết kế giao diện, nghiên cứu UX và 4 bản tương tác trong thư mục <strong>docs/</strong>.'}}</p>
        <div class="stats">
          <div class="stat"><strong>${{DOC_ORDER.length}}</strong><span>Tài liệu Markdown trong docs</span></div>
          <div class="stat"><strong>35</strong><span>Quy tắc nghiệp vụ (PX–DC)</span></div>
          <div class="stat"><strong>31 + 12</strong><span>Màn hình &amp; nhóm hộp thoại</span></div>
          <div class="stat"><strong>40</strong><span>Ca nghiệm thu (NT &amp; BS)</span></div>
        </div>
      </section>

      <h2 class="sec-title">4 Công cụ tương tác đã gom chung</h2>
      <div class="cards">
        <button type="button" class="ov-card" data-go="app-system"><span class="ov-tag red">Tương tác · DS</span><h3>Thử Design System &amp; 22 trạng thái</h3><p>Đổi bảng màu Cổ điển / Tươi sáng, thử luồng CH01/CH02/UT01, xem 22 nhãn trạng thái VI/EN và tỷ lệ chữ.</p></button>
        <button type="button" class="ov-card" data-go="app-persona"><span class="ov-tag red">Tương tác · UX</span><h3>Bản đồ Persona &amp; Journey (VI/EN)</h3><p>Khám phá 6 chân dung người dùng, biểu đồ cảm xúc 36 chặng, điểm vướng và hỗ trợ in A3.</p></button>
      </div>

      <h2 class="sec-title">Đọc nhanh theo vai trò</h2>
      <div class="roles-grid">
        <div class="role-box"><strong>Product Owner &amp; Quản lý</strong><span class="meta">Chốt phạm vi P0/P1, KPI 6 tháng và các câu hỏi còn mở.</span><div class="role-links"><button class="chip" data-go="01-prd">01 PRD</button><button class="chip" data-go="02-rules" data-anchor="open">Câu hỏi mở</button></div></div>
        <div class="role-box"><strong>BA &amp; Kiểm thử (QA)</strong><span class="meta">Đối chiếu quy tắc nghiệp vụ, sơ đồ luồng và 40 ca NT/BS.</span><div class="role-links"><button class="chip" data-go="02-rules">02 Quy tắc</button><button class="chip" data-go="03-flows">03 User Flows</button><button class="chip" data-go="01-prd" data-anchor="acceptance">40 ca NT/BS</button></div></div>
        <div class="role-box"><strong>Thiết kế UI/UX</strong><span class="meta">Áp dụng hướng C, bảng màu Cổ điển mặc định và 31 màn hình.</span><div class="role-links"><button class="chip" data-go="05-screens">31 màn hình</button><button class="chip" data-go="06-direction">06 Hướng C</button><button class="chip" data-go="07-system">07 Design System</button></div></div>
        <div class="role-box"><strong>Nghiên cứu thực địa</strong><span class="meta">Kịch bản 35 phút, bảng hỏi 9 câu và 8 cải tiến ưu tiên.</span><div class="role-links"><button class="chip" data-go="ux-overview">Tổng quan UX</button><button class="chip" data-go="ux-field">02 Thực địa</button><button class="chip" data-go="ux-journey">8 cải tiến</button></div></div>
      </div>

      <h2 class="sec-title">Toàn bộ tài liệu (${{DOC_ORDER.length}} tệp .md)</h2>
      <div class="cards">
        ${{DOC_ORDER.map(id=>{{
          const d = DOCS[id];
          return `<button type="button" class="ov-card" data-go="${{id}}"><span class="ov-tag">${{d.file}}</span><h3>${{d.title}}</h3><p>${{d.toc.slice(0,3).map(t=>t.title).join(' · ') || 'Xem chi tiết tài liệu.'}}</p></button>`;
        }}).join('')}}
      </div>
    </div>`;
}}

function renderDoc(id, anchor, preserveScroll=false){{
  currentView = id;
  const d = DOCS[id];
  if(!d) return renderOverview();
  const idx = DOC_ORDER.indexOf(id);
  const prev = idx > 0 ? DOCS[DOC_ORDER[idx-1]] : null;
  const next = idx < DOC_ORDER.length - 1 ? DOCS[DOC_ORDER[idx+1]] : null;
  const tocHtml = d.toc.length > 1
    ? `<aside class="toc" aria-label="Mục lục trang"><h4>Trong tài liệu này</h4>${{d.toc.map(t=>`<a href="#${{id}}:${{t.id}}" data-doc="${{id}}" data-anchor="${{t.id}}" class="${{t.level===3?'lvl3':''}}">${{t.title}}</a>`).join('')}}</aside>`
    : '';
  const modeSwitch = d.app
    ? `<div class="mode-tabs" role="tablist"><button type="button" role="tab" aria-selected="true">Tài liệu đọc</button><button type="button" role="tab" aria-selected="false" data-go="${{d.app}}">Mở bản tương tác ↗</button></div>`
    : '';
  $('#stage').className = 'stage';
  $('#stage').innerHTML = `
    <div class="doc-grid ${{tocHtml?'':'no-toc'}}">
      <article class="doc-card article">
        <div class="doc-bar"><span class="doc-path">docs/${{d.file}}</span><div class="doc-bar-right">${{modeSwitch}}</div></div>
        ${{d.html}}
        <nav class="pager" aria-label="Điều hướng tài liệu trước và sau">
          ${{prev ? `<button type="button" class="tbtn" data-go="${{prev.id}}">← ${{prev.title}}</button>` : '<span></span>'}}
          ${{next ? `<button type="button" class="tbtn primary" data-go="${{next.id}}">${{next.title}} →</button>` : ''}}
        </nav>
      </article>
      ${{tocHtml}}
    </div>`;
  if(!preserveScroll){{
    if(anchor){{
      const target = document.getElementById(anchor);
      if(target) target.scrollIntoView({{behavior:'smooth', block:'start'}});
      else window.scrollTo(0,0);
    }} else {{
      window.scrollTo(0,0);
    }}
  }}
}}

function renderApp(appId){{
  currentView = appId;
  const meta = APP_META[appId];
  if(!meta) return renderOverview();
  const srcdoc = decodeB64Utf8(APPS_B64[appId]);
  $('#stage').className = 'stage app-mode';
  $('#stage').innerHTML = `
    <div class="app-shell">
      <div class="app-head">
        <div><strong>${{meta.title}}</strong> <span class="doc-path" style="margin-left:8px">docs/${{meta.source}}</span></div>
        <div class="mode-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="false" data-go="${{meta.doc}}">← Tài liệu đọc</button>
          <button type="button" role="tab" aria-selected="true">Bản tương tác</button>
        </div>
      </div>
      <iframe class="app-frame" id="app-frame" title="${{meta.title}}"></iframe>
    </div>`;
  $('#app-frame').srcdoc = srcdoc;
  window.scrollTo(0,0);
}}

function routeFromHash(preserveScroll=false){{
  const raw = decodeURIComponent(location.hash.slice(1));
  if(!raw || raw === 'overview'){{ renderSidebar('overview'); renderOverview(); return; }}
  if(APP_META[raw]){{ renderSidebar(raw); renderApp(raw); return; }}
  const [id, anchor] = raw.split(':');
  if(DOCS[id]){{ renderSidebar(id); renderDoc(id, anchor || '', preserveScroll); return; }}
  renderSidebar('overview'); renderOverview();
}}

function navigate(target, anchor=''){{
  closeMenu();
  $('#hits').hidden = true;
  const nextHash = '#' + target + (anchor ? ':' + anchor : '');
  if(location.hash === nextHash) routeFromHash();
  else location.hash = nextHash;
}}

function closeMenu(){{
  $('#sidebar').classList.remove('open');
  $('#backdrop').classList.remove('open');
  $('#menu-btn').setAttribute('aria-expanded','false');
}}

document.addEventListener('click', e => {{
  const zoomImg = e.target.closest('img[data-zoom]');
  if(zoomImg){{
    $('#lb-img').src = zoomImg.getAttribute('src');
    $('#lb-img').alt = zoomImg.alt;
    $('#lb-cap').textContent = zoomImg.alt || zoomImg.getAttribute('src');
    $('#lb').showModal(); return;
  }}
  const zoomLink = e.target.closest('a[data-zoom-src]');
  if(zoomLink){{
    e.preventDefault();
    $('#lb-img').src = zoomLink.dataset.zoomSrc;
    $('#lb-img').alt = zoomLink.dataset.zoomAlt || '';
    $('#lb-cap').textContent = zoomLink.dataset.zoomAlt || zoomLink.dataset.zoomSrc;
    $('#lb').showModal(); return;
  }}
  const docLink = e.target.closest('a[data-doc]');
  if(docLink){{ e.preventDefault(); navigate(docLink.dataset.doc, docLink.dataset.anchor || ''); return; }}
  const appLink = e.target.closest('a[data-app]');
  if(appLink){{ e.preventDefault(); navigate(appLink.dataset.app); return; }}
  const goBtn = e.target.closest('[data-go]');
  if(goBtn){{ navigate(goBtn.dataset.go, goBtn.dataset.anchor || ''); return; }}
  if(!e.target.closest('.search-wrap')) $('#hits').hidden = true;
}});

$('#menu-btn').onclick = () => {{
  const open = !$('#sidebar').classList.contains('open');
  $('#sidebar').classList.toggle('open', open);
  $('#backdrop').classList.toggle('open', open);
  $('#menu-btn').setAttribute('aria-expanded', String(open));
}};
$('#backdrop').onclick = closeMenu;
$('#lb-close').onclick = () => $('#lb').close();
$('#lb').onclick = e => {{ if(e.target === $('#lb')) $('#lb').close(); }};

$('#pal-btn').onclick = () => {{
  const cur = document.documentElement.dataset.palette === 'classic' ? 'fresh' : 'classic';
  document.documentElement.dataset.palette = cur;
  $('#pal-btn span').textContent = cur === 'classic' ? 'Cổ điển' : 'Tươi sáng';
}};

$('#q').oninput = e => {{
  const raw = e.target.value.trim();
  const q = norm(raw);
  const box = $('#hits');
  if(!q){{ box.hidden = true; return; }}
  const matches = [];
  for(const item of SEARCH){{
    const hay = norm(item.title + ' ' + item.file + ' ' + item.text);
    if(hay.indexOf(q) >= 0){{
      const rawIdx = norm(item.text).indexOf(q);
      let snippet = item.text.slice(0, 120);
      if(rawIdx >= 0){{
        const s = Math.max(0, rawIdx - 36);
        snippet = (s > 0 ? '…' : '') + item.text.slice(s, rawIdx + raw.length + 72) + '…';
      }}
      matches.push({{id:item.id, title:item.title, file:item.file, snippet}});
    }}
  }}
  box.innerHTML = matches.length
    ? matches.slice(0, 8).map(m => `<button type="button" class="search-hit" data-go="${{m.id}}"><strong>${{m.title}}</strong><span>${{m.snippet.replaceAll('<','&lt;')}}</span></button>`).join('')
    : `<div style="padding:12px;font-size:13px;color:var(--mute)">Không tìm thấy tài liệu khớp “${{raw.replaceAll('<','&lt;')}}”.</div>`;
  box.hidden = false;
}};

document.addEventListener('keydown', e => {{
  if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){{
    e.preventDefault(); $('#q').focus(); $('#q').select();
  }} else if(e.key === 'Escape'){{
    $('#hits').hidden = true; closeMenu();
  }}
}});

window.addEventListener('hashchange', () => routeFromHash(false));
detectLive().finally(() => routeFromHash(false));
</script>
</body>
</html>"""

    out_path = DOCS / "index.html"
    out_path.write_text(page, encoding="utf-8")
    return out_path


def main() -> None:
    out_path = build_portal()
    docs_payload, _, _ = build_portal_data()
    print(f"Built {out_path} ({out_path.stat().st_size // 1024} KB), {len(docs_payload)} docs + 2 interactive apps.")


if __name__ == "__main__":
    main()
