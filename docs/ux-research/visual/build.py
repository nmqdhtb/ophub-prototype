"""Build a portable research atlas from the persona source and Living Design System."""
from pathlib import Path
import base64, json, re

here = Path(__file__).resolve().parent
ds = here.parents[2] / "design-system"
source = (here.parent / "04-persona.md").read_text()
data = []
for block in (here / "journeys.txt").read_text().strip().split("\n\n"):
    header, *lines = block.splitlines()
    key, name, role, title, icon, vi, en, goal, aim, low, risk, focus = header.split("|")
    section = source.split(f'<a id="{key}"></a>')[1].split('<a id=')[0]
    rows = [x for x in section.splitlines() if re.match(r"^\| [1-6] ·", x)]
    assert len(rows) == len(lines) == 6
    stages = []
    for row, line in zip(rows, lines):
        _, code, action, _, improvement, _ = [x.strip() for x in row.split("|")]
        label, mood, level, pain, english, feeling, act, issue, change = line.split("|")
        stages.append(dict(code=code.split(" · ")[1], level=int(level),
                           texts=[[label, mood, action, pain, improvement],
                                  [english, feeling, act, issue, change]]))
    assert stages[int(low)-1]['level'] == 1
    data.append(dict(key=key, name=name, role=[role,title], icon=icon, context=[vi,en],
                     goal=[goal,aim], low=int(low), risk=[risk,focus], stages=stages))
assert len(data) == 6
css = "\n".join((ds / f).read_text() for f in ("p0.css","components.css"))
css = css.replace("url(Montserrat.ttf)", "url(data:font/ttf;base64," + base64.b64encode((ds / "Montserrat.ttf").read_bytes()).decode() + ")")
js = "\n".join((ds / f).read_text() for f in ("catalog.js","icons.js","components.js"))
page = (here / "layout.html").read_text()
page = page.replace("/*DS*/",css).replace("/*LIB*/",js).replace("/*LICENSE*/",(ds / "Montserrat-OFL.txt").read_text())
page = page.replace("/*DATA*/",json.dumps(data,ensure_ascii=False).replace("<","\\u003c"))
(here.parent / "Persona-Journey.html").write_text(page)

