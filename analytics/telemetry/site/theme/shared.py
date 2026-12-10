"""Every token in console/web/design/tokens.json, declared on the site's :root (ADR-0020 §1).

scripts/export_console_tokens.py writes that file from ``tokens.py``, so the site and the console
read one vocabulary from one source: the console's own tokens and the ones the site adds
(``tokens.SHARED``). The site has one theme, so colours and shadows take their day value; the font stacks are the
file's type families.
"""

from __future__ import annotations

import json
from pathlib import Path

TOKENS_JSON = Path(__file__).resolve().parents[4] / "console" / "web" / "design" / "tokens.json"
_FAMILIES = ("color", "shadow", "typeScale", "track", "spacing", "stroke", "radius", "size",
             "motion", "zIndex")


def _value(token: dict) -> str:
    value = token["value"]
    if isinstance(value, dict):
        value = value["light"]
    return f"var(--{value[1:-1]})" if value.startswith("{") and value.endswith("}") else value


def declarations(doc: dict) -> str:
    tokens = "".join(f"--{t['name']}:{_value(t)};" for family in _FAMILIES
                     for t in doc[family]["tokens"])
    # The site self-hosts the faces under their own names, so the stacks are used as written.
    fonts = "".join(f"--font-{key}:{stack};" for key, stack in doc["type"]["families"].items())
    return tokens + fonts


CSS = ("\n/* ── Shared tokens (console/web/design/tokens.json) ── */\n"
       f":root{{{declarations(json.loads(TOKENS_JSON.read_text()))}}}\n")
