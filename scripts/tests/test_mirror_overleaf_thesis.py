"""Tests for scripts/mirror_overleaf_thesis.py."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import mirror_overleaf_thesis as mirror_script


class MirrorTest(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.source = Path(folder.name) / "overleaf"
        self.target = Path(folder.name) / "repo"
        (self.source / "0000_pictures").mkdir(parents=True)
        (self.source / ".git").mkdir()
        (self.source / ".git" / "config").write_text("x")
        (self.source / "0000_pictures" / "ExampleDiagram.png").write_bytes(b"\x89PNG")
        (self.source / "1150_references.bib").write_text("@misc{a_b,}")
        (self.source / "0010_master.tex").write_text(
            "\\addbibresource{1150_references.bib}\n\\include{0300_design}\n")
        (self.source / "0300_design.tex").write_text(
            "\\includegraphics{0000_pictures/ExampleDiagram.png} \\ref{fig:use_case}\n")
        self.target.mkdir()

    def test_renames_files_and_the_references_between_them(self) -> None:
        mirror_script.mirror(self.source, self.target)

        self.assertEqual((self.target / "0010-master.tex").read_text(),
                         "\\addbibresource{1150-references.bib}\n\\include{0300-design}\n")
        self.assertTrue((self.target / "pictures" / "example-diagram.png").exists())

    def test_leaves_labels_with_underscores_alone(self) -> None:
        mirror_script.mirror(self.source, self.target)

        self.assertEqual((self.target / "0300-design.tex").read_text(),
                         "\\includegraphics{pictures/example-diagram.png} \\ref{fig:use_case}\n")

    def test_skips_git_metadata(self) -> None:
        changed, _ = mirror_script.mirror(self.source, self.target)

        self.assertFalse([name for name in changed if "git" in name])

    def test_second_run_changes_nothing(self) -> None:
        mirror_script.mirror(self.source, self.target)

        self.assertEqual(mirror_script.mirror(self.source, self.target), ([], []))

    def test_reports_files_overleaf_no_longer_has(self) -> None:
        (self.target / "0999-old.tex").write_text("x")
        (self.target / "README.md").write_text("x")

        _, stale = mirror_script.mirror(self.source, self.target)

        self.assertEqual(stale, ["0999-old.tex"])


if __name__ == "__main__":
    unittest.main()
