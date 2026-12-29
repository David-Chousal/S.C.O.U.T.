# Thesis Working Draft

> **Summary** — The running text of the S.C.O.U.T. senior design thesis, one Markdown file per chapter so it is fast to write,
> search and read. [Thesis Outline](../planning/thesis-outline.md) stays the source of truth for structure; update it in the same PR if
> a heading changes. Export to Word or Overleaf for submission (`.docx` is never committed).

---

**Chapter structure:** the SCU CSEN template chapters in the LaTeX source take priority (decided 2026-12-28; see the
[outline](../planning/thesis-outline.md#chapter-structure-scu-csen-template-decided-2026-12-28)). The chapter files below
follow them; the earlier drafts were moved in on 2026-12-28.

## Current version and status (2026-12-28)

**The correct thesis is the nine SCU CSEN template chapters** (`01-` to `09-` in this folder, compiled from
[`latex/`](latex/README.md)). The earlier 11-chapter files were removed; do not recreate them. Work from an up-to-date `main`.
Update this table in the same PR as any thesis edit.

| Part | LaTeX (2026-12-28) |
|---|---|
| Front matter | Signature and title pages filled in; abstract not written |
| 1 Introduction | Written except Background or Related Work |
| 2 User Research | Template text |
| 3 Design and Rationale | Partial: design environment, mechanical design, flotation rationale |
| 4 Technologies, 5 System Evaluation, 6 Implementation Plan | Template text |
| 7 Constraints and Standards | Partial: environmental and regulatory constraints |
| 8 Societal Issues | Partial: legal and regulatory compliance |
| 9 Conclusion | Template text |
| Appendix C, calculations | First draft, mechanical only |
| Appendix D, test logs | First draft, stops at RR-18 |

**The repo LaTeX is now ahead of Overleaf.** Do not overwrite it with an Overleaf download; merge the two by hand.

**Filling in Chapters 1 to 3:** use the [framework](framework-chapters-1-3.md).

## How to write here

- Write in the chapter file; keep `##` headings exactly as in the template.
- Cite a repo document or a DOI for every factual claim.
- Each chapter lists its source material at the top; pull from there instead of rewriting.
- Mark a section done by replacing `_Draft here._`.

## LaTeX source

The thesis is compiled in Overleaf with the SCU CSEN template. A versioned copy of that source,
with Chapter 1 written, is in [`latex/`](latex/README.md).

## Chapters

| File | Chapter |
|---|---|
| [`appendix-c-calculations.md`](appendix-c-calculations.md) | Appendix C: Calculations, models and simulations (first draft) |
| [`appendix-d-test-procedures-and-logs.md`](appendix-d-test-procedures-and-logs.md) | Appendix D: Test procedures, logs and raw data (first draft) |
| [`00-front-matter-and-appendices.md`](00-front-matter-and-appendices.md) | Front matter, references, appendices |
| [`01-introduction.md`](01-introduction.md) | 1 Introduction |
| [`02-user-research.md`](02-user-research.md) | 2 User Research |
| [`03-design-and-rationale.md`](03-design-and-rationale.md) | 3 Design and Rationale |
| [`04-technologies.md`](04-technologies.md) | 4 Technologies |
| [`05-system-evaluation.md`](05-system-evaluation.md) | 5 System Evaluation |
| [`06-implementation-plan.md`](06-implementation-plan.md) | 6 Implementation Plan |
| [`07-constraints-and-standards.md`](07-constraints-and-standards.md) | 7 Constraints and Standards |
| [`08-societal-issues.md`](08-societal-issues.md) | 8 Societal Issues |
| [`09-conclusion.md`](09-conclusion.md) | 9 Conclusion |
