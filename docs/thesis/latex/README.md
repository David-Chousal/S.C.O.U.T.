# Thesis LaTeX Source (Overleaf)

> **Summary** — The current text of the S.C.O.U.T. thesis, in the SCU CSEN senior design template. It started as a snapshot of the
> Overleaf project (`580_INTER`, owned by Michael Schimpf) on 2026-10-26 and has been edited here since, so **it differs from Overleaf**, whose
> own text is mirrored in [`../overleaf/`](../overleaf/README.md). Do not copy one over the other.

---

## Status (2026-12-31)

Every chapter is drafted from repository records and needs team review; the
[thesis README](../README.md) has the status by part. Chapter 2, Background and Literature Review
(`0150-background.tex`), is an addition to the template. Gaps only the team can fill are marked `TEAM INPUT NEEDED`.

Which version is submitted, this one or Overleaf's, and who merges them is an
[open question](../../hub/research/open-questions.md).

## What is in it

| File | Contents |
|---|---|
| `0010-master.tex` | Main file: packages, authors, title, degrees, signatures, chapter list |
| `0050-abstract.tex` … `1200-appendices.tex` | One file per chapter, in thesis order |
| `1205-appendix-a.tex` … `1230-appendix-e.tex` | Appendices A to E: parts, drawings, calculations, test logs, source listings |
| `1150-references.bib` | Bibliography, compiled with biblatex (IEEE style, `sorting=none`, Biber) |
| `scu-thesis.cls` | SCU thesis class (unchanged from the template) |
| `tikz-uml.sty` | UML drawing package used by the design chapter (unchanged, v1.0) |
| `pictures/` | Figures and drawings used in the chapters, and the template's two example diagrams |

## Names differ from Overleaf

Repo convention requires kebab-case file names, so the files were renamed on the way in and the
references inside them updated to match.

| Overleaf | Repo |
|---|---|
| `0010_master.tex` (and every `NNNN_name.tex`) | `0010-master.tex` (`NNNN-name.tex`) |
| `1150_references.bib` | `1150-references.bib` |
| `0000_pictures/ExampleUseCaseDiagram.png` | `pictures/example-use-case-diagram.png` |
| `0000_pictures/ExampleSequenceDiagram.jpg` | `pictures/example-sequence-diagram.jpg` |

To bring in later Overleaf work, refresh the [mirror](../overleaf/README.md#refreshing-the-mirror),
which applies the same renames, then merge by hand from there.

## Building it

Upload the folder to Overleaf, or build locally with `latexmk -pdf 0010-master.tex` (needs Biber).
On Overleaf's free plan a cold compile can time out because Biber adds passes; compiling a few
chapters at a time with `\includeonly{...}` warms the cache first.
