"""Compile the Hub token set with the Python standard library. Run with --check in CI."""
from copy import deepcopy
import argparse
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TYPES = {"dimension": "px", "duration": "s"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def distinct(pairs):
    obj = {}
    for k, v in pairs:
        require(k not in obj, f"Duplicate JSON key: {k}")
        obj[k] = v
    return obj


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"), object_pairs_hook=distinct)


def leaves(node, prefix=""):
    require(isinstance(node, dict) and node, f"Expected group or token: {prefix}")
    if "$value" in node:
        yield prefix, (node["$type"], node["$value"])
        return
    for name, child in node.items():
        require(re.fullmatch("[a-z][a-z0-9-]*", name), f"Invalid name: {name}")
        yield from leaves(child, f"{prefix}.{name}" if prefix else name)


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def literal(kind, v, name):
    if kind == "color":
        require(v["colorSpace"] == "srgb" and v["alpha"] == 1, name)
        rgb = v["components"]
        require(len(rgb) == 3 and all(number(x) and 0 <= x <= 1 for x in rgb), name)
        result = "#" + "".join(f"{round(x * 255):02X}" for x in rgb)
        require(result == v["hex"], f"Hex mismatch: {name}")
        return result
    if kind in TYPES:
        require(v["unit"] == TYPES[kind] and number(v["value"]) and v["value"] >= 0, name)
        return str(v["value"]) + TYPES[kind]
    if kind == "fontFamily":
        require(isinstance(v, str) and re.fullmatch(r"[A-Za-z][A-Za-z -]*", v), name)
        return v if v == "system-ui" else json.dumps(v)
    require(kind == "number" and number(v), name)
    return str(v)


def css_name(key):
    return "--oh-" + key.replace(".", "-")


def compile_tokens(tree):
    nodes = dict(leaves(tree))
    require(len({css_name(k) for k in nodes}) == len(nodes), "CSS name collision")
    data = {}

    def resolve(key, trail=()):
        require(key in nodes and key not in trail, "Missing or cyclic: " + " → ".join((*trail, key)))
        if key in data:
            return data[key]["value"]
        kind, raw = nodes[key]
        ref = None
        if isinstance(raw, str) and raw.startswith("{"):
            require(raw.endswith("}"), key)
            ref = raw[1:-1]
            value = resolve(ref, (*trail, key))
            require(kind == nodes[ref][0], f"Type mismatch: {key}")
        else:
            value = literal(kind, raw, key)
        data[key] = dict(type=kind, value=value, ref=ref, css=css_name(key))
        return value

    for key in nodes:
        resolve(key)
    return data


def luminance(color):
    def linear(v):
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    rgb = [int(color[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return sum(a * linear(b) for a, b in zip((.2126, .7152, .0722), rgb))


def instance_fields():
    """Derive allowed overrides from the component, never from submitted selectors."""
    groups = load("editor-fields.json")
    result = {}
    for slot, (group, vi, en) in load("instances.json").items():
        require(re.fullmatch("[a-z][a-z0-9-]*", slot) and vi and en, slot)
        fields = dict(groups[group])
        if group in ("primary", "accent", "secondary", "outline", "text", "danger"):
            fields.update({k:v for k,v in groups["button"].items() if k != "component.button.radius"})
        for key, spec in fields.items():
            require(key.startswith("component.") and isinstance(spec[-1], dict), key)
            local = "instance."+slot+"."+key.split(".")[-1]
            require(local not in result, local)
            result[local] = [*spec[:-1], {"inherit":key}]
    return result


def expanded(tree, fields):
    # The source contains only actual overrides. Supply aliases in memory for editing.
    stored = tree.get("instance", {})
    slots = {}
    for key, spec in fields.items():
        _, slot, prop = key.split(".")
        ref = spec[-1]["inherit"]
        _, family, name = ref.split(".")
        kind = tree["component"][family][name]["$type"]
        default = {"$type":kind, "$value":"{"+ref+"}"}
        token = stored.get(slot, {}).get(prop, default)
        require(token["$type"] == kind, key)
        val = token["$value"]
        if isinstance(val, str):
            require(val == default["$value"], key)
        elif kind == "dimension":
            require(type(val["value"]) is int and spec[2] <= val["value"] <= spec[3], key)
        slots.setdefault(slot, {})[prop] = dict(token)
    for slot, props in stored.items():
        require(slot in slots and props.keys() <= slots[slot].keys(), slot)
    return {**tree, "instance":slots}


def sparse(tree):
    source = dict(tree)
    overrides = {}
    for slot, props in source.pop("instance").items():
        custom = {name:item for name,item in props.items() if not isinstance(item["$value"], str)}
        if custom:
            overrides[slot] = custom
    if overrides:
        source["instance"] = overrides
    return source


def verify(data, states, scopes):
    ratios = {}
    local_checks = {}
    def pair(fg, bg, minimum=4.5):
        for scope in ({}, *scopes.values()):
            if scope and fg not in scope and bg not in scope:
                continue
            a, b = scope.get(fg, fg), scope.get(bg, bg)
            lo, hi = sorted(luminance(data[k]["value"]) for k in (a, b))
            ratio = (hi + .05) / (lo + .05)
            require(ratio >= minimum, f"{a} on {b}: {ratio:.2f} < {minimum}")
            if scope:
                local_checks[f"{a}/{b}"] = minimum
            else:
                ratios[f"{a}/{b}"] = round(ratio, 2)

    for name in ("main", "body", "secondary", "link", "error"):
        for surface in ("page", "hover", "selected"):
            pair("semantic.text."+name, "semantic.surface."+surface)
    for kind in ("primary", "accent", "secondary", "danger", "outline", "text"):
        label = f"component.button.{kind}-label"
        prefix = "" if kind == "primary" else kind+"-"
        if kind == "text":
            for surface in ("page", "panel"):
                pair(label, "semantic.surface."+surface)
        else:
            fill = {"primary":"fill", "outline":"outline-fill"}.get(kind, kind)
            pair(label, "component.button."+fill)
        for state in ("hover", "pressed"):
            pair(label, "component.button."+prefix+state)
    pair("component.button.outline-border", "component.button.outline-fill", 3)
    pair("component.field.border", "component.field.fill", 3)
    pair("component.field.text", "component.field.fill")
    pair("semantic.text.secondary", "component.field.fill")
    for state in ("active", "default"):
        pair("component.nav."+state, "component.nav.surface")
        pair("component.nav."+state, "semantic.surface.hover")
    pair("component.nav.unread", "component.nav.surface", 3)
    for surface in ("card.surface", "row.surface", "row.hover", "row.selected", "nav.surface"):
        for name in ("main", "body", "secondary", "link"):
            pair("semantic.text."+name, "component."+surface)
    pair("component.button.text-label", "component.card.surface")
    pair("semantic.action.primary", "component.card.surface")
    pair("semantic.action.accent", "component.card.surface")
    pair("semantic.feedback.success.text", "semantic.surface.panel")
    pair("component.button.disabled-text", "component.button.disabled")
    for direction in ("outgoing", "incoming"):
        pair(f"component.chat.{direction}-text", "component.chat."+direction)
    for key in data:
        if key.endswith(".text") and key.startswith(("semantic.feedback.", "semantic.category.")):
            pair(key, key[:-4]+"surface")
    for name in ("control", "focus", "error", "active"):
        pair("semantic.border."+name, "semantic.surface.page", 3)
    pair("component.row.marker", "component.row.selected", 3)
    for name, group in states.items():
        for code, record in group.items():
            require(len(record) == 3 and all(isinstance(x, str) and x.strip() for x in record), code)
            require("semantic.feedback."+record[2]+".text" in data, name+"."+code)
    for key in ("button", "field"):
        require(float(data[f"component.{key}.min-height"]["value"][:-2]) >= 44, key)
    return ratios, local_checks


def stylesheet(data, scopes, classic):
    lines = ["/* Generated by design-system/build.py. Edit p0.tokens.json. */", ":root {"]
    for item in data.values():
        val = f"var({css_name(item['ref'])})" if item["ref"] else item["value"]
        lines.append(f"  {item['css']}: {val};")
    lines.append("}")
    # Resolve aliases on the root so component and instance values inherit the palette.
    lines.append(':root[data-palette="classic"] {')
    for key, item in classic.items():
        val = f"var({css_name(item['ref'])})" if item["ref"] else item["value"]
        lines.append(f"  {item['css']}: {val};")
    lines.append("}")
    for slot, mapping in scopes.items():
        lines.append(f'[data-oh-instance="{slot}"] {{')
        for shared, local in mapping.items():
            lines.append(f"  {css_name(shared)}: var({css_name(local)});")
        lines.append("}")
    for tier in ("tablet", "mobile"):
        size = data[f"semantic.layout.{tier}-max"]["value"]
        lines.append(f"@media (max-width: {size}) {{")
        if tier == "mobile":
            for key in ("page", "detail"):
                for prop in ("size", "line", "weight"):
                    lines.append(f"  :root {{ --oh-semantic-type-{key}-{prop}: var(--oh-semantic-type-{key}-small-{prop}); }}")
            lines.append("  :root { --oh-component-row-thumb: var(--oh-component-row-thumb-small); --oh-component-dialog-padding: var(--oh-component-dialog-padding-small); }")
        lines.append("  :root { --oh-semantic-layout-desktop-inset: var(--oh-semantic-layout-"+tier+"-inset); }")
        if tier == "tablet":
            lines.append("  :root { --oh-semantic-layout-desktop-gap: var(--oh-semantic-layout-tablet-gap); --oh-semantic-layout-desktop-list: var(--oh-semantic-layout-tablet-list); }")
        lines.append("}")
    lines.extend(["@media (prefers-reduced-motion: reduce) {",
                  "  :root { --oh-semantic-motion-feedback: var(--oh-semantic-motion-reduced); --oh-semantic-motion-transition: var(--oh-semantic-motion-reduced); }", "}"])
    return "\n".join(lines) + "\n"


def compile_products(tree):
    local_fields = instance_fields()
    source = expanded(tree, local_fields)
    palette = source.pop("classic")
    data = compile_tokens(source)
    # Only colors may differ. Validate the complete alternative, including editor overrides.
    other = deepcopy(source)
    for key, (kind, raw) in leaves(palette):
        require(kind == "color" and key in data and data[key]["type"] == kind, key)
        require(key not in ("base.color.blue", "base.color.crimson"), key)
        node = other
        for part in key.split("."):
            node = node[part]
        node["$value"] = raw
    classic = compile_tokens(other)
    scopes = {}
    for key, spec in local_fields.items():
        data[key]["parent"] = spec[-1]["inherit"]
        scopes.setdefault(key.split(".")[1], {})[spec[-1]["inherit"]] = key
    states = load("status.json")
    ratios, local_checks = verify(data, states, scopes)
    verify(classic, states, scopes)
    registry = dict(tokens={k:v for k,v in data.items() if k not in local_fields},
                    instanceTokens={k:data[k] for k in local_fields}, instances=load("instances.json"),
                    states=states, contrast=ratios, instanceContrast=local_checks)
    products = {
        "p0.css": stylesheet(data, scopes, {key:classic[key] for key, _ in leaves(palette)}),
        "catalog.js": "// Generated by build.py\nwindow.hubCatalog = " + json.dumps(registry, ensure_ascii=False, indent=2) + ";\n"
    }
    fields = load("editor-fields.json")
    for group in fields.values():
        for key, spec in group.items():
            require(key in data, f"Unknown editor token: {key}")
            if isinstance(spec[-1], dict):
                ref = spec[-1]["inherit"]
                require(ref in data and data[ref]["type"] == data[key]["type"], key)
    products["editor-fields.js"] = "// Generated by build.py\nwindow.hubEditorFields = " + json.dumps(fields, ensure_ascii=False, indent=2) + ";\n"
    return registry, products


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Verify outputs without writing")
    args = parser.parse_args()
    registry, products = compile_products(load("p0.tokens.json"))
    data, states, ratios = registry["tokens"], registry["states"], registry["contrast"]
    for name, content in products.items():
        path = ROOT / name
        if args.check:
            require(path.exists() and path.read_text(encoding="utf-8") == content, f"Rebuild {name}")
        else:
            path.write_text(content, encoding="utf-8")
    print(f"{len(data)} tokens, {len(ratios)} contrast pairs, {sum(map(len, states.values()))} status labels. OK")


if __name__ == "__main__":
    main()
