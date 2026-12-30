#!/usr/bin/env python3
"""Copy the Overleaf thesis source into docs/thesis/overleaf/ under the repo's file names.

Overleaf uses snake_case names (0300_design.tex); the repo requires kebab-case (0300-design.tex).
This renames each file and updates the references between them. Nothing else in the text changes.
It never touches docs/thesis/latex/, which the team edits by hand and is a different version.

    git clone https://git.overleaf.com/6ace6c2ad184bdc5b0775f32 /tmp/overleaf-thesis
    python3 scripts/mirror_overleaf_thesis.py /tmp/overleaf-thesis

An unzipped Overleaf "Download source" folder works as well as a clone.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

DEFAULT_TARGET = Path(__file__).resolve().parent.parent / "docs" / "thesis" / "overleaf"
MAIN_FILE = "0010_master.tex"
OVERLEAF_PICTURES = "0000_pictures"
REPO_PICTURES = "pictures"
TEXT_SUFFIXES = {".tex", ".bib"}
# Files that live only in the repo, so a refresh never reports them as stale.
REPO_ONLY = {"README.md", "scout-thesis.pdf"}


def kebab(name: str) -> str:
    """ExampleUseCase_v2.png -> example-use-case-v2.png"""
    spaced = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", "-", name)
    return re.sub(r"[_\s]+", "-", spaced).lower()


def repo_path(relative: Path) -> Path:
    """The repo path of a file, from its path inside the Overleaf project."""
    folders = [REPO_PICTURES if part == OVERLEAF_PICTURES else kebab(part)
               for part in relative.parts[:-1]]
    return Path(*folders, kebab(relative.name))


def rewrite_references(text: str, renames: dict[str, str]) -> str:
    """Point \\include, \\includegraphics and \\addbibresource at the renamed files."""
    names = dict(renames)
    for old, new in renames.items():
        names[old.rsplit(".", 1)[0]] = new.rsplit(".", 1)[0]
    pattern = re.compile(r"(?<=\{)(" + "|".join(
        re.escape(name) for name in sorted(names, key=len, reverse=True)) + r")(?=\})")
    return pattern.sub(lambda match: names[match.group(1)], text)


def mirror(source: Path, target: Path) -> tuple[list[str], list[str]]:
    """Copy source into target. Returns (files that changed, repo files Overleaf no longer has)."""
    files = [path.relative_to(source) for path in sorted(source.rglob("*"))
             if path.is_file() and not any(part.startswith(".")
                                           for part in path.relative_to(source).parts)]
    renames = {path.as_posix(): repo_path(path).as_posix() for path in files}
    if len(set(renames.values())) != len(renames):
        raise ValueError("two Overleaf files map to the same repo name")
    changed = []
    for old, new in renames.items():
        content = (source / old).read_bytes()
        if Path(old).suffix in TEXT_SUFFIXES:
            content = rewrite_references(content.decode("utf-8"), renames).encode("utf-8")
        destination = target / new
        if destination.exists() and destination.read_bytes() == content:
            continue
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(content)
        changed.append(new)
    present = {path.relative_to(target).as_posix() for path in target.rglob("*") if path.is_file()}
    return changed, sorted(present - set(renames.values()) - REPO_ONLY)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("source", type=Path, help="Overleaf clone or unzipped source folder")
    parser.add_argument("--target", type=Path, default=DEFAULT_TARGET)
    args = parser.parse_args()
    if not (args.source / MAIN_FILE).is_file():
        print(f"error: {args.source} has no {MAIN_FILE}; is it the thesis?", file=sys.stderr)
        return 1
    changed, stale = mirror(args.source, args.target)
    print("\n".join(f"updated {name}" for name in changed) or "already up to date")
    for name in stale:
        print(f"no longer in Overleaf, delete by hand if intended: {name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
