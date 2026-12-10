"""The site and the console share one token vocabulary (site audit S-01, S-02, S-03, S-07).

A name the console defines means the same value on the site. Pasting console CSS into the site,
or the reverse, must never silently shift a gap or a shadow.
"""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

from telemetry.site import theme

_TOKENS = json.loads((Path(__file__).resolve().parents[3] / "console" / "web" / "design"
                      / "tokens.json").read_text())


def console_values() -> dict[str, str]:
    """Every console token as the site would declare it: colours take the day theme."""
    values = {}
    for family, group in _TOKENS.items():
        if not isinstance(group, dict) or "tokens" not in group:
            continue
        for token in group["tokens"]:
            value = token["value"]
            if isinstance(value, dict):
                value = value["light"]
            if isinstance(value, str) and value.startswith("{") and value.endswith("}"):
                value = f"var(--{value[1:-1]})"
            values[token["name"]] = value
    return values


def site_root() -> dict[str, str]:
    props = {}
    for body in re.findall(r":root\{([^{}]*)\}", theme.styles()):
        props.update(re.findall(r"--([\w-]+):([^;]+)", body))
    return props


class SharedNames(unittest.TestCase):
    def test_a_console_name_on_the_site_has_the_console_value(self):
        console, site = console_values(), site_root()
        for name in sorted(set(console) & set(site)):
            with self.subTest(name=name):
                self.assertEqual(site[name].replace(" ", ""), console[name].replace(" ", ""))


if __name__ == "__main__":
    unittest.main()
