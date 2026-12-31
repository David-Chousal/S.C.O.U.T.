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


# ADR-0020 §3, as the contract states each value.
_ADR_0020 = {
    "type-brand-display": "500 clamp(48px, 31.1px + 4.51vw, 96px)/1.05 var(--font-sans)",
    "type-brand-title": "500 clamp(40px, 31.5px + 2.25vw, 64px)/1.1 var(--font-sans)",
    "type-brand-heading": "500 clamp(28px, 23.8px + 1.13vw, 40px)/1.2 var(--font-sans)",
    "type-lead": "400 18px/28px var(--font-sans)", "type-prose": "400 16px/24px var(--font-sans)",
    "track-brand-display": "-0.03em", "track-brand-title": "-0.025em",
    "space-16": "64px", "space-24": "96px",
    "space-section": "clamp(var(--space-12), 31.1px + 4.51vw, var(--space-24))",
    "content-wide": "1280px", "measure": "64ch", "control-lg": "40px",
    "shadow-float": "0 1px 2px rgba(43,37,32,.06), 0 8px 24px -12px rgba(43,37,32,.16)",
    "dur-arrive": "480ms",
}


class SharedNames(unittest.TestCase):
    def test_adr_0020_tokens_are_in_the_shared_file_with_their_contract_values(self):
        console = console_values()
        for name, value in _ADR_0020.items():
            with self.subTest(name=name):
                self.assertEqual(console.get(name), value)

    def test_the_image_treatment_colours_are_shared_and_the_same_in_both_themes(self):
        colours = {t["name"]: t["value"] for t in _TOKENS["color"]["tokens"]}
        for name in ("on-image", "on-image-muted", "scrim-image"):
            with self.subTest(name=name):
                self.assertEqual(colours[name]["light"], colours[name]["dark"])

    def test_every_console_name_is_declared_on_the_site_unless_it_is_console_only(self):
        console_only = {token["name"] for group in _TOKENS.values() if isinstance(group, dict)
                        for token in group.get("tokens", []) if token.get("scope") == "console"}
        missing = set(console_values()) - set(site_root())
        self.assertEqual(missing, console_only)

    def test_a_console_name_on_the_site_has_the_console_value(self):
        console, site = console_values(), site_root()
        for name in sorted(set(console) & set(site)):
            with self.subTest(name=name):
                self.assertEqual(site[name].replace(" ", ""), console[name].replace(" ", ""))


class OneVocabulary(unittest.TestCase):
    def test_every_variable_a_rule_reads_is_declared(self):
        css = theme.styles()
        declared = set(re.findall(r"(?<![\w-])--([\w-]+):", css))
        self.assertEqual(sorted(set(re.findall(r"var\(--([\w-]+)", css)) - declared), [])

    def test_the_site_declares_no_name_outside_the_shared_file(self):
        # Step 16: every site-only name is gone. A rule may re-point a shared name locally (the
        # hero over its photograph); it may not invent one.
        console = set(console_values()) | {"font-sans", "font-mono"}
        declared = set(re.findall(r"(?<![\w-])--([\w-]+):", theme.styles()))
        self.assertEqual(sorted(declared - console), [])



class Exporter(unittest.TestCase):
    def test_the_exporter_runs_when_tokens_json_cannot_be_read(self):
        """The exporter writes tokens.json, so importing the theme must not read it first
        (CodeRabbit, PR #405). Run in a fresh interpreter where reading the file fails."""
        import subprocess
        import sys
        repo = Path(__file__).resolve().parents[3]
        probe = (
            "import pathlib, runpy\n"
            "real = pathlib.Path.read_text\n"
            "def guarded(self, *a, **k):\n"
            "    if self.name == 'tokens.json':\n"
            "        raise FileNotFoundError(self)\n"
            "    return real(self, *a, **k)\n"
            "pathlib.Path.read_text = guarded\n"
            "mod = runpy.run_path('scripts/export_console_tokens.py')\n"
            "assert '\"tokens\"' in mod['render']()\n"
        )
        run = subprocess.run([sys.executable, "-c", probe], cwd=repo, capture_output=True,
                             text=True, check=False)
        self.assertEqual(run.returncode, 0, run.stderr)

    def test_the_site_css_still_reads_the_shared_file(self):
        from telemetry.site.theme import shared
        self.assertIn(theme._minify(shared.declarations(_TOKENS)).rstrip(";"), theme.styles())


if __name__ == "__main__":
    unittest.main()
