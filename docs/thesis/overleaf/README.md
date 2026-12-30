# Thesis Overleaf Mirror

> **Summary** — A read-only mirror of the S.C.O.U.T. thesis exactly as it stands in Overleaf, so
> every teammate can see it without an Overleaf account.
> **To read it, open [`scout-thesis.pdf`](scout-thesis.pdf)** (45 pages).
> Edit it in Overleaf (project `580_INTER`), not here: the next refresh overwrites this folder.
> Last refreshed 2026-12-30.

---

## This is not the same text as `latex/`

Two versions of the thesis exist, and neither contains all of the other. Until 2026-12-30 the repo
only held an October copy of Overleaf, so the later Overleaf work was not visible here when the
chapters in [`latex/`](../latex/README.md) were drafted on 2026-12-28.

| Section | Overleaf (this folder) | Repo ([`latex/`](../latex/README.md)) |
|---|---|---|
| 1 Introduction | Written; 1.2 Background is template text | Written, including 1.2 |
| 2 User Research | Written: methods, four stakeholder groups, five user stories, each with a paragraph | Written: methods, stakeholder table, six one-line user stories |
| 3.1 Design, 3.11 Rationale | Template text | Written |
| 3.2 to 3.4 Use cases | Five use cases and a use case diagram | Six different use cases and a diagram |
| 3.5 to 3.8 Class, sequence, state, component diagrams | The template's examples | Project diagrams |
| 3.9, 3.10 Requirements | Seven functional, eight non-functional | Its own functional and non-functional tables |
| 6 Implementation Plan | Gantt chart and seven risks written out; 6.2 is template text | Phase table, chart, sprints, risk table, budget, roles |
| Abstract, 4, 5, 7 to 9, appendices | Template text | Drafted |

Which one the team submits, and how the two get merged, is not decided. It is tracked in the
[open questions](../../hub/research/open-questions.md). Do not copy one folder over the other.

## Known mismatches

Copied as they stand in Overleaf, so they need fixing there:

- **Packet size.** 1.4 says the radio summary is 44 bytes; FR2 in 3.9 says 46, which matches
  [`facts.md`](../../hub/facts.md) (44-byte body plus a 2-byte CRC).
- **Pressure test.** Risk R1 in 6.3 says 5 m of water; the test protocol says at least 8 m. The
  conflict is recorded in the
  [Requirements Test Matrix](../../engineering/requirements-test-matrix.md#gaps-and-conflicts).

## Refreshing the mirror

This is a copy, not a live link, so it goes stale when Overleaf changes. To refresh it:

1. Get the source. Either clone it (`git clone https://git.overleaf.com/6ace6c2ad184bdc5b0775f32`,
   which needs access to the project and your own Overleaf Git token), or download the source zip
   from Overleaf and unzip it.
2. From the repo root, run the script below with that folder. It renames the files to the repo's
   kebab-case names (`0300_design.tex` becomes `0300-design.tex`), updates the references between
   them, and lists what changed. The text is otherwise untouched.
3. Download the PDF from Overleaf over `scout-thesis.pdf`, update the date and tables in this
   file, and open a PR.

```bash
python3 scripts/mirror_overleaf_thesis.py path/to/overleaf-folder
```

Never commit an Overleaf token: this repo is public.
