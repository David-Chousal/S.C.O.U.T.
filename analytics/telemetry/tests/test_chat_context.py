"""What the public site's assistant (Fred) is told must match the canonical facts."""

import re
import tempfile
import unittest
from pathlib import Path

from telemetry.site import build

_REPO = Path(__file__).resolve().parents[3]


def _context() -> str:
    with tempfile.TemporaryDirectory() as tmp:
        build._write_chat_context(Path(tmp))
        return (Path(tmp) / "chat-context.txt").read_text(encoding="utf-8")


class ChatContext(unittest.TestCase):
    def test_the_brief_comes_first_and_is_never_cut(self):
        brief = (_REPO / build._CHAT_BRIEF).read_text(encoding="utf-8")
        context = _context()
        self.assertIn(brief, context)
        self.assertLess(context.index(brief), context.index("docs/hub/facts.md ====="))

    def test_the_context_stays_inside_the_rate_limit_cap(self):
        self.assertLess(len(_context()), build._CHAT_CONTEXT_CAP + 500)

    def test_the_brief_gives_the_power_source_facts_gives(self):
        facts = (_REPO / "docs" / "hub" / "facts.md").read_text(encoding="utf-8")
        row = re.search(r"^\| Battery chemistry \(deployment\) \|(.*)$", facts, re.M).group(1)
        brief = (_REPO / build._CHAT_BRIEF).read_text(encoding="utf-8")
        for text in (row, brief):
            self.assertIn("two primary lithium D cells", text)
        self.assertIn("There is no solar panel", brief)

    def test_the_prompt_does_not_call_the_buoy_solar_powered(self):
        worker = (_REPO / "chatbot" / "worker.js").read_text(encoding="utf-8")
        self.assertNotIn("solar", worker.lower())

    def test_superseded_plans_are_not_in_the_knowledge(self):
        for stale in ("docs/overview/mvp-system-overview.md",
                      "docs/decisions/0002-lifepo4-charging-path.md"):
            with self.subTest(doc=stale):
                self.assertNotIn(stale, build._CHAT_DOCS)


if __name__ == "__main__":
    unittest.main()
