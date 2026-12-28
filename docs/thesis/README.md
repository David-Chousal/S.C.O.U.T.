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

| Part | Markdown draft | LaTeX (snapshot 2026-10-26) |
|---|---|---|
| Front matter | Not written | Signature and title pages filled in |
| 1 Introduction | Empty | Problem Statement, Objectives, Our Approach written |
| 2 User Research | Empty | Template text |
| 3 Design and Rationale | Partial: design environment, mechanical design, flotation rationale | Template text |
| 4 Technologies | Empty | Template text |
| 5 System Evaluation | Empty | Template text |
| 6 Implementation Plan | Empty | Template text |
| 7 Constraints and Standards | Partial: environmental and regulatory constraints | Template text |
| 8 Societal Issues | Partial: legal and regulatory compliance | Template text |
| 9 Conclusion | Empty | Template text |
| Appendix C, calculations | First draft, mechanical only | Not written |
| Appendix D, test logs | First draft, stops at RR-18 | Not written |
| Appendices A, B, E to H | Not written | Not written |

The Overleaf project may be newer than the repo snapshot; check it before editing Chapter 1.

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
