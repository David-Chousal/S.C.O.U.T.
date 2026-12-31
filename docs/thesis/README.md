# Thesis Working Draft

> **Summary** — The S.C.O.U.T. senior design thesis. **The current text is the LaTeX in [`latex/`](latex/README.md).** The Markdown
> chapters here are older drafts kept as source material. [Thesis Outline](../planning/thesis-outline.md) is the source of truth for
> structure; update it in the same PR if a heading changes.

---

## Current version and status (2026-12-31)

**The structure is the SCU CSEN template's chapters** (decided 2026-12-28) **plus an added Chapter 2, Background and Literature Review**
(decided 2026-12-31, `latex/0150-background.tex`). The earlier 11-chapter files were removed; do not recreate them. Work from an
up-to-date `main`, and update this table in the same PR as any thesis edit.

| Part | LaTeX |
|---|---|
| Abstract, Chapters 1 to 10, Acknowledgments | Drafted by AI writer agents from repo records; needs team review. `TEAM INPUT NEEDED` marks gaps in Chapters 1, 3, 6, 7, 9 and 10: printed in the PDF from Chapter 6 on, source comments only in 1 and 3 |
| Appendix A, parts; Appendix B, drawings; Appendix E, source listings | Added 2026-12-28 |
| Appendix C, calculations | First draft, mechanical only |
| Appendix D, test logs | Log runs to RR-34. The older [Markdown copy](appendix-d-test-procedures-and-logs.md) stops at RR-18 |

**Do not overwrite the repo LaTeX with an Overleaf download**; the two differ and are merged by hand.

**Overleaf holds a second version** with its own Chapter 2, use cases, requirements and risks,
mirrored read-only in [`overleaf/`](overleaf/README.md) since 2026-12-30. See its
[comparison](overleaf/README.md#this-is-not-the-same-text-as-latex) before merging.

**Filling in Chapter 1, User Research and Design:** use the [framework](framework-chapters-1-3.md). It was written before the
Background chapter was added, so its Chapters 2 and 3 are now 3 and 4.

**Requirements:** the [SCU thesis guide](reference/scu-engineering-thesis-guide-2025-11-18.pdf), the [Chapters 1 and 2 assignment and rubric](reference/chapter-1-2-assignment-and-rubric.md) and the [compliance plan](guide-compliance-plan.md) (written on 2026-12-31, before Chapter 2 was added).

## How to write here

- Edit the chapter's `.tex` file in [`latex/`](latex/README.md); keep the template's headings.
- Cite a repo document or a DOI for every factual claim.
- Replace a `TEAM INPUT NEEDED` mark only with what the named person supplied.

## Markdown chapters (older drafts)

File numbers follow the template before the Background chapter was added, so from `02-` on the thesis chapter is one higher.

| File | Thesis chapter |
|---|---|
| [`appendix-c-calculations.md`](appendix-c-calculations.md) | Appendix C: Calculations, models and simulations (first draft) |
| [`appendix-d-test-procedures-and-logs.md`](appendix-d-test-procedures-and-logs.md) | Appendix D: Test procedures, logs and raw data (first draft) |
| [`00-front-matter-and-appendices.md`](00-front-matter-and-appendices.md) | Front matter, references, appendices |
| [`01-introduction.md`](01-introduction.md) | 1 Introduction |
| [`02-user-research.md`](02-user-research.md) | 3 User Research |
| [`03-design-and-rationale.md`](03-design-and-rationale.md) | 4 Design and Rationale |
| [`04-technologies.md`](04-technologies.md) | 5 Technologies |
| [`05-system-evaluation.md`](05-system-evaluation.md) | 6 System Evaluation |
| [`06-implementation-plan.md`](06-implementation-plan.md) | 7 Implementation Plan |
| [`07-constraints-and-standards.md`](07-constraints-and-standards.md) | 8 Constraints and Standards |
| [`08-societal-issues.md`](08-societal-issues.md) | 9 Societal Issues |
| [`09-conclusion.md`](09-conclusion.md) | 10 Conclusion |
