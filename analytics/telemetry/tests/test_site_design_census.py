"""The public site's raw design-value census (site audit S-05, ADR-0020).

Builds the site's CSS with ``theme.styles()`` and counts every design value written as a literal
instead of a token, by family. A count may fall but never rise: each ceiling below is the count
after the last step of the migration that moved it, recorded in
docs/engineering/site-design-audit-2026-12-09.md section 7.

Token blocks are not counted: a ``:root{…}`` rule (and the generated night ground) is where values are meant to live. Everything
else is, including tokens re-pointed inside a component (the hero's hex literals).
"""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme

# A length or a bare number with its unit, not inside a var() name. 0 (a length or a duration)
# is never a design value.
_LENGTH = re.compile(r"(?<![\w-])-?(?:\d*\.)?\d+(?:px|rem|em|vw|vh|svh|dvh|ch|%)(?![\w-])")
_NUMBER = re.compile(r"(?<![\w.#-])-?(?:\d*\.)?\d+(?![\w.%-])")
_COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")
_DURATION = re.compile(r"(?<![\w.-])(?:\d*\.)?\d+m?s\b")
_WEIGHT = re.compile(r"(?<![\w.-])[1-9]00(?![\w.-])")

_SPACING = re.compile(r"^(?:padding|margin|gap|row-gap|column-gap|inset)(?:-[a-z-]+)?$")
_RADIUS = re.compile(r"^border(?:-[a-z]+)*-radius$")


def _strip_token_blocks(css: str) -> str:
    return re.sub(r'(?::root|\[data-ground="night"\])\{[^{}]*\}', "", css)


def _declarations(css: str):
    """Yield (property, value) for every declaration, and ('@media', condition) for queries."""
    for query in re.findall(r"@media\s*([^{]+)\{", css):
        yield "@media", query
    for body in re.findall(r"\{([^{}]*)\}", css):
        for decl in body.split(";"):
            prop, sep, value = decl.partition(":")
            if sep:
                yield prop.strip().lower(), value.strip()


def _nonzero_lengths(value: str) -> list[str]:
    return [m for m in _LENGTH.findall(value) if float(re.sub(r"[a-z%]+$", "", m)) != 0]


def census(css: str) -> dict[str, int]:
    """Count raw design values by family (the table in site audit section 1)."""
    counts = dict.fromkeys(FAMILIES, 0)
    for prop, value in _declarations(_strip_token_blocks(css)):
        if prop == "@media":
            counts["breakpoint"] += len(re.findall(r"\d+px", value))
            continue
        counts["colour"] += len(_COLOUR.findall(value))
        if prop.startswith("--"):
            continue
        if _SPACING.match(prop):
            counts["spacing"] += len(_nonzero_lengths(value))
        elif prop in ("transition", "animation") or prop.startswith(("transition-", "animation-")):
            counts["duration"] += len([d for d in _DURATION.findall(value)
                                       if float(d.rstrip("ms")) != 0])
        elif prop == "font-weight":
            counts["font-weight"] += len(_WEIGHT.findall(value))
        elif prop == "font-size":
            counts["font-size"] += len(_nonzero_lengths(value))
        elif prop == "letter-spacing":
            counts["letter-spacing"] += len(_nonzero_lengths(value))
        elif _RADIUS.match(prop):
            counts["radius"] += len(_nonzero_lengths(value))
        elif prop == "line-height":
            counts["line-height"] += len(_nonzero_lengths(value)) + len(_NUMBER.findall(value))
        elif prop in ("box-shadow", "text-shadow") and _nonzero_lengths(value):
            counts["shadow"] += 1
    return counts


FAMILIES = ("spacing", "colour", "duration", "font-weight", "font-size", "letter-spacing",
            "radius", "breakpoint", "line-height", "shadow")

# The ceiling for each family. Lower a number when a step removes values; never raise one.
CEILING = {
    "spacing": 0, "colour": 23, "duration": 0, "font-weight": 2, "font-size": 0,
    "letter-spacing": 0, "radius": 11, "breakpoint": 14, "line-height": 0, "shadow": 4,
}


class Census(unittest.TestCase):
    def setUp(self):
        self.counts = census(theme.styles())

    def test_no_family_has_more_raw_values_than_its_ceiling(self):
        for family in FAMILIES:
            with self.subTest(family=family):
                self.assertLessEqual(self.counts[family], CEILING[family],
                                     f"{family}: {self.counts[family]} raw values")

    def test_the_census_counts_a_raw_value_and_skips_a_token(self):
        css = (":root{--space-4:16px}.a{padding:16px var(--space-4);color:#fff;"
               "transition:color 80ms}@media(min-width:640px){.a{margin:0}}")
        counts = census(css)
        self.assertEqual((counts["spacing"], counts["colour"], counts["duration"],
                          counts["breakpoint"]), (1, 1, 1, 1))


if __name__ == "__main__":
    unittest.main()
