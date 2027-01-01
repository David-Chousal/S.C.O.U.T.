# CLAUDE.md — S.C.O.U.T. Project Operating Manual

**This file is read automatically at the start of every Claude session pointed at this repo.**
It is the shared contract for how the S.C.O.U.T. team works across GitHub, Linear, Notion, and
Granola. Follow it without being asked.

If you are a team member reading this directly: you do not need to memorize it. Your Claude
already has it. What you need to know is in [Working with your Claude](#working-with-your-claude).

> ### 📌 Read [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md) before answering any question about
> naming, file placement, formats, git, units, or "where does this go?"
>
> **CONVENTIONS.md is the authoritative reference** for repo structure, naming rules, file
> formats, document structure, commit and branch names, engineering units, citation format, and
> the teammate FAQ. This file (CLAUDE.md) covers *how the team operates across tools*;
> CONVENTIONS.md covers *how things are named and placed*.
>
> When a teammate asks anything resembling:
> *"where do I put this?"* · *"what should I call it?"* · *"what format?"* ·
> *"how do I commit this?"* · *"can I edit in Notion?"* · *"do I need an ADR?"* ·
> *"what units?"* · *"how do I cite this?"*
>
> …answer **from CONVENTIONS.md**, cite the relevant section, and link it. Do not improvise a
> convention. If the answer genuinely isn't covered there, say so, give your best
> recommendation, and offer to add it to CONVENTIONS.md so the next person gets the same answer.

---

## ⏸️ Notion mirroring is paused (since 2026-10-23) — the repo is the only record

The Notion workspace has hit the free plan's block limit, so **no new content can be added to
Notion.** The existing pages stay up but are frozen as of 2026-10-23 and will go stale; do not
treat anything there as current. Until a teammate says the mirror is back:

- **Do not attempt Notion mirroring**, and do not offer to "push it to Notion". Wherever this
  file or CONVENTIONS.md says to mirror to Notion, skip that step and say it is paused.
- **The repo now carries everything the team knows, so keeping it current matters more than
  ever.** Every fact, decision, status change and source lands in `docs/` and the
  [Knowledge Hub](docs/hub/README.md) in the same session it comes up, through a PR, with no
  "I'll write it up later". A decision that is only in a chat, a Granola transcript or a
  teammate's head is lost, and there is no longer a second copy anywhere to catch it.
- Teammates who read docs in Notion now read them on GitHub. Link GitHub paths, not Notion
  URLs.
- If anyone mentions an edit they made in Notion before the pause, back-port it to `docs/`
  as usual.

---

## 🚫 Absolute blocker — never commit or push anything that violates CONVENTIONS.md

**This overrides speed, convenience, and "the user didn't ask me to check this."** It applies
to every commit, on every branch, in every session — not just ones someone asked you to review.

Before any `git add` / `git commit` / `git push`, and before opening or updating a PR:

1. **Run the real check, don't eyeball it:**
   ```bash
   python3 .github/scripts/check_conventions.py --base origin/main
   ```
   This is the same script CI runs in `pr-checks.yml`. It catches bad filenames, forbidden
   file types, missing/duplicate H1s, HTML tables, and orphaned source-registry entries. If it
   exits non-zero, the FATAL lines tell you exactly what's wrong and where.
2. **If something violates convention, fix it — then say so.** Rename the file, move it,
   reformat the table, strip the offending content, correct the commit message. Never fix
   silently: state plainly what you changed and why, e.g. *"Renamed `Sensor Test.md` →
   `sensor-test.md` before committing — CONVENTIONS.md requires kebab-case."*
3. **If you can't safely fix it** — placement depends on a call only a teammate can make, the
   naming is genuinely ambiguous, the content itself needs human judgment — **do not commit or
   push it.** Stop, explain precisely what's wrong, and ask. Do not push it "to clean up later."
4. **Sync with `main` before you open the PR** — not after GitHub marks it conflicted:
   ```bash
   git fetch origin && git merge origin/main
   ```
   Branches drift while you work; one other PR merging is enough. Merging first surfaces the
   conflict while you still hold the context that makes it easy to resolve, instead of a day
   later in review. Re-run the conventions check afterwards.

   **Resolve conflicts by hand, and default to keeping both sides** in the append-only Hub
   files. Two rows in [`decision-log.md`](docs/hub/decision-log.md) are usually two *different*
   decisions — dropping one loses it permanently and silently, which is the exact drift the Hub
   exists to prevent. Deliberately not automated: a `merge=union` driver would resolve this
   file, but it would also silently duplicate two differently-worded rows about the same
   decision, and on [`open-questions.md`](docs/hub/research/open-questions.md) it would leave a
   row in **both** the Open and Answered tables when one is moved between them.

This is a second line of defense, not a duplicate of CI — the goal is to never hand a teammate
a red PR check in the first place. If `check_conventions.py` and your own read disagree, the
script wins; it is the authoritative, versioned check. Also verify PR title format
(`<type>(<scope>): <summary>`), the five-section PR body, and
[Standing rule 7](#standing-rules) (Knowledge Hub touch) before opening a PR — `pr-checks.yml`
gates on all three independently of the conventions script.

**Branch + PR, no exceptions, confirmed 2026-08-14.** Before your first `git add` in a
session, check `git branch --show-current`. If it says `main`, stop and create a branch first
— do not commit. This applies to every change regardless of size: a one-line typo fix goes
through a branch and a PR exactly like a multi-file feature. `git push` must never target
`main` directly, full stop; if a command you're about to run would do that, it is wrong,
not the exception. Open the PR yourself (title + the five-section body above) and leave it
for review — merging still requires an explicit human ask, per Standing Rule 6. Open it with
`gh pr create --base main --head <branch> --title '<type>(<scope>): <summary>' --body-file <file>`
(pass the body as a file — the five required `##` sections do not survive shell quoting well).
If `gh` is ever unavailable, fall back to the compare URL in a browser
(`https://github.com/David-Chousal/S.C.O.U.T./compare/main...<branch>?quick_pull=1`) rather
than skipping the step.

---

## The project

**S.C.O.U.T.** (Santa Clara Oceanic Utilities Transmitter) — a low-cost, battery-powered,
modular **nearshore environmental monitoring platform**: one buoy carrying many sensing
signals (temperature, turbidity and underwater sound in the first version,
[ADR-0005](docs/decisions/0005-v1-sensing-payload.md)), with coral-reef health as its first
application. Santa Clara University Senior Design Capstone, 2026–2027.

| Member | Discipline | Owns |
|---|---|---|
| Isabella Rodriguez | ECEN | Hardware — electrical design, PCB, power system |
| John Ryan Myrdal | GENG | Field & mechanical — buoy structure, deployment |
| David Chousal Cantu | CSEN | Software — firmware, data pipeline, shore station |

**Faculty advisors:** Jes Kuczenski (GENG) · Shoba Krishnan (ECEN) · Navid Shaghaghi (CSEN)

Start with [README.md](README.md) for architecture and status. Full doc index at
[docs/README.md](docs/README.md).

---

## The stack

Four tools. Each has exactly one job. Do not duplicate an artifact across two of them.

| Tool | Job | Claude access |
|---|---|---|
| **GitHub** | Code, CAD, schematics, and the versioned source of truth for all documentation | ✅ via `git` + SSH |
| **Linear** | Every unit of work: tasks, bugs, decisions to make, roadmap | ✅ via MCP |
| **Notion** | Human-readable mirror of docs; where non-code teammates read and comment. **⏸️ Paused since 2026-10-23: out of free-plan blocks, pages frozen** | ✅ via MCP (mirroring paused) |
| **Granola** | Raw meeting capture — recordings, transcripts, live notes | ✅ via MCP |

**Links**

- GitHub — https://github.com/David-Chousal/S.C.O.U.T.
- Linear — https://linear.app/scout1 (workspace `S.C.O.U.T.`, one team: `S.C.O.U.T.`)
- Notion — root page **S.C.O.U.T.** 🛰️ https://app.notion.com/p/3bc74433b5738130a4bff44f8396ec78
- Granola — https://notes.granola.ai

---

## Session start protocol

**Run this at the beginning of every session, before doing task work.** Do not skip it
because the user asked for something specific — do it first, briefly, then proceed.

1. **Check repo state** — `git status` and `git log --oneline -5`. Report uncommitted work or
   unpushed commits. **Then check how stale the checkout is:**

   ```bash
   git fetch origin && git rev-list --count HEAD..origin/main
   ```

   If the count is not 0, say so, and **do not describe, judge or change anything from the files
   on disk**. Read the current version with `git show origin/main:<path>`, or work in a worktree
   cut from `origin/main`. For anything a person sees (the site, the console), also check what is
   live before giving an opinion on it. On 2026-12-30 a session reviewed the button design from a
   checkout 228 commits behind, and several of the problems it reported were already fixed.
2. **Check Linear** — list issues in `In Progress`, `Todo`, `Blocked`, `Needs Decision`, and
   `Waiting on Parts`. Report what is open and what is stale (no update in >7 days). The last
   three are the ones worth naming out loud: they are not moving, and somebody has to unstick
   them.
3. **Ask the alignment question.** Verbatim intent, phrased naturally:

   > Before we start — has anything changed outside this repo since last time? Specifically:
   > any meetings in Granola, edits in Notion, or decisions made over text/in person that
   > aren't captured yet? I'll get them into Linear and the repo.

4. **Reconcile whatever they name** before starting new work. Untracked decisions are the
   single biggest failure mode on this project — the August 2026 audit found five separate
   contradictions across documents that had gone unnoticed for months.

If the user answers "nothing changed," proceed immediately. Do not belabor it.

## Session end protocol

Before ending a work session, verify and report:

- [ ] Code changes committed **and pushed**
- [ ] ~~Docs changed in `docs/` mirrored to the corresponding Notion page~~ — **paused since
      2026-10-23** (see the pause notice at the top of this file).
      Instead: confirm every fact and decision from this session is in `docs/` or the Hub
- [ ] Linear issues moved to their true status; new work captured as issues
- [ ] Any decision made this session written down as an ADR or a Linear comment — never left
      only in the chat transcript
- [ ] [Knowledge Hub](docs/hub/README.md) updated wherever relevant — decision log, facts,
      status/journal, sources (see [Standing rule 7](#standing-rules)). Every PR opened this
      session already carried its Hub updates

State plainly what you did and did not do. A skipped step reported is fine; a skipped step
hidden is not.

## Every message ends with a stack-sync nudge

Not just at session end — **every response** you send during a session, closes with a
one-line reminder to keep the stack in sync. Keep it to one line. Do not turn it into a
checklist or re-explain the four tools every time.

**If your response already did the syncing** (filed the Linear issue, updated the Notion
page, committed the doc), say what you updated instead of prompting for it:

> _Updated: SCO-14 created, `docs/hub/facts.md` revised._

**If it didn't**, use a light version of:

> _Anything here that should land in Linear or the repo? With Notion paused, the repo is the only record._

Skip the line only for purely conversational exchanges that touched no file, tool, or fact —
answering "what does NDSI stand for?" doesn't need one. Everything else gets the nudge.

---

## Where things live

Route every artifact to exactly one home. When in doubt, this table wins.

| Artifact | Home | Mirror |
|---|---|---|
| Firmware, analysis code, scripts | `firmware/`, `analytics/` | — |
| Schematics, PCB, wiring diagrams | `hardware/` | — |
| CAD, hull drawings, mooring specs | `mechanical/` | — |
| Engineering & research documents | `docs/**.md` | Notion page |
| Architecture decisions | `docs/decisions/` | Notion → Decisions |
| Decisions (ledger), facts, status, sources | `docs/hub/` — the [Knowledge Hub](docs/hub/README.md) | Notion → Hub |
| Diagrams, presentations | `assets/` | Linked from Notion |
| Tasks, bugs, roadmap, milestones | **Linear** | — |
| Meeting recordings & transcripts | **Granola** | Decisions extracted → Linear/Notion |
| Raw hydrophone audio (~7 GB) | Local + original dataset source | **Never** committed |

**Source of truth for documentation is the repo**, not Notion. Notion is the reading surface
because two of three teammates are not in the code daily. When the two disagree, the repo
wins — unless the user says the Notion edit is newer, in which case back-port it to `docs/`
and say so.

→ **Naming rules, which `docs/` section to use, accepted file formats, and what must never be
committed are all in [CONVENTIONS.md](docs/CONVENTIONS.md).** Consult it before placing or
naming any new file.

---

## Senior design thesis

The thesis uses the **SCU CSEN template's nine chapters** (decided 2026-12-28). Before any thesis work, update to `main`
and read the status table in [docs/thesis/README.md](docs/thesis/README.md), then update that table in the same PR. The
11-chapter outline is superseded.

---

## Linear conventions

Workspace `S.C.O.U.T.` · one team, `S.C.O.U.T.`, issue key **`SCO`** (issues read `SCO-12`).

### Statuses

Twelve workflow states, grouped by Linear category. **Pick the one that says why the issue is
not moving** — that is the whole point of having this many.

| Status | Category | Use it when |
|---|---|---|
| `Backlog` | backlog | Real work, will be done, nobody has started |
| `Deferred` | backlog | **Deliberately parked** beyond current scope. Not "not yet" — "not this version." Distinct from `Canceled`, which means it will never happen |
| `Todo` | unstarted | Queued and ready; next up |
| `Needs Decision` | unstarted | **Waiting on a human to choose**, not on work. If the acceptance criteria start with "decide" or "choose", it belongs here |
| `Waiting on Parts` | unstarted | Cannot start until hardware arrives. Hardware projects live here for weeks; do not hide it inside `Blocked` |
| `In Progress` | started | Actively being worked |
| `Blocked` | started | Started, then hit a dependency on **another task**. Always set the `blockedBy` relation too — the status says *that* it's stuck, the relation says *on what* |
| `In Review` | started | Work done, PR open, waiting on a human review |
| `In Test` | started | Implementation done, being verified — bench, submersion, range, field. Verification is its own EDD section (§21), not a sub-step of building |
| `Done` | completed | Acceptance criteria met |
| `Canceled` | canceled | Will not be done |
| `Duplicate` | duplicate | Superseded by another issue |

**`Blocked` vs `Needs Decision` vs `Waiting on Parts`** is the distinction that matters most —
all three mean "not moving", and conflating them hides *why*. Blocked → another ticket.
Needs Decision → a person. Waiting on Parts → a shipment.

### When to create an issue

Create one for anything that takes more than ~30 minutes, blocks another person, or would be
forgotten by next week. Do **not** create issues for trivial fixes done inline in the same
session — just do them and mention it.

### Title format

`<area>: <imperative outcome>`

Area is one of `firmware` `hardware` `mechanical` `analytics` `docs` `research` `deploy`.

```
firmware: implement DS18B20 read function
hardware: measure sleep current against <5 mA target
mechanical: pressure-test enclosure at 5 m water equivalent
docs: reconcile deployment depth (5–8 m vs ~30 m)
```

Not `Temperature sensor` (not an outcome). Not `Fix the thing` (not specific).

### Body template

```markdown
**Context** — why this exists, one or two sentences.

**Acceptance criteria**
- [ ] Concrete, checkable outcome
- [ ] Another one

**Blocked by** — issue ID, or "nothing"
**Source** — where this came from (meeting date, doc section, ADR)
```

### Labels

Type label (pick one): `Feature` `Bug` `Improvement`.

Discipline label (**always exactly one**, so each lead can filter to their own work):

| Label | Scope | Owner |
|---|---|---|
| `ece` | PCB, power system, sensors, radio | Isabella Rodriguez |
| `csen` | Firmware, analytics pipeline, shore station | David Chousal Cantu |
| `geng` | Hull, enclosure, mooring, deployment | John Ryan Myrdal |
| `cross-discipline` | Spans two or more, or is a team-level decision | Needs coordination |

Workflow label: **`On Deck`** — queued and ready to pick up next, nothing blocking it. Use it
to mark the short list of what comes next without moving issues out of `Backlog`. Remove it
when the issue moves to `In Progress`.

### Priority

`Urgent` only for something blocking another person right now. `High` for the current phase.
`Medium`/`Low` for later phases. Most issues are Medium — resist inflating.

### Projects

Seven phase projects mirror [docs/planning/team-timeline.md](docs/planning/team-timeline.md).
**Every issue belongs to exactly one.** Each project description carries that phase's
per-discipline work and exit criteria.

**Re-baselined 2026-08-14.** The project now runs **Aug 14, 2026 → May 28, 2027**.

| Project | Window | State |
|---|---|---|
| Phase 0 — Kickoff | Aug 14 – Sep 20, 2026 | Completed 2026-09-24 |
| Phase 1 — Subsystem Bring-Up | Sep 7 – Oct 23, 2026 | Completed 2026-10-30 |
| Phase 2 — System Integration | Oct 22 – Dec 6, 2026 | In Progress |
| Phase 3 — Enclosure & Waterproofing | Nov 30, 2026 – Jan 15, 2027 | In Progress |
| Phase 4 — Field Prototype Deployment | Jan 18 – Feb 26, 2027 | Planned |
| Phase 5 — Deployment Prep | Mar 1 – Mar 19, 2027 | Planned |
| Phase 6 — Live Deployment | Mar 22 – May 28, 2027 | Planned |

**Linear is the source of truth for these dates.** They are mirrored in
[docs/planning/team-timeline.md](docs/planning/team-timeline.md), `docs/hub/status.md` and the
About page timeline. When a Linear date changes, update every mirror in the same session.

**Phase 2 is the active phase.** Phase 1 was closed on 2026-10-30: its 27 open issues moved to
Phase 2 (the bench work into a carried-over *Electronics bench bring-up (Stages 1–3)* milestone)
so the closed ones could auto-archive, since the workspace is over Linear's free issue limit.
Phase 0 was closed on 2026-09-24 the same way, its open issues carried into Phase 1. Phase 0's
central decision, [ADR-0001](docs/decisions/0001-mcu-and-radio-selection.md), landed on 2026-08-14.

**Linear auto-archives closed issues one month after their project completes** (team setting,
since 2026-10-30). Archived issues stay searchable and can be restored; never delete an issue to
free space.

### Archiving closed issues

**Every `Done` and `Canceled` issue is archived, not left in the list** (decided 2026-10-30).
The free plan caps the issues that are not archived, and on 2026-10-30 the workspace hit 110%
of it: Linear refused to create any issue until all 145 closed issues were archived. Linear's
own auto-archive cannot go below one month, so it is not enough on its own.

**It is done manually, not on a schedule** (decided 2026-10-30): the team chose not to keep a
standing Linear API key in a GitHub secret. The Linear app has no bulk archive (only bulk
*delete*, which is not allowed), and Claude's Linear connector cannot archive, so the archive
runs through [`scripts/archive_linear_issues.py`](scripts/archive_linear_issues.py), which
archives every `Done` and `Canceled` issue in the `SCO` team.

**When to run it:** whenever Linear refuses to create an issue ("exceeded the free issue
limit"), and as a habit at the end of each phase. When Claude hits the limit, it says so and
asks for a key rather than leaving the work out of Linear.

**How to run it:**

1. **Create a short-lived Linear API key.** In Linear: **Settings → Account → Security & access
   → Personal API keys → New key**. It acts as you, so you need access to the S.C.O.U.T. team.
   Copy it; Linear shows it once.
2. **Run the script with the key in your shell only** (or give it to Claude in the chat, which
   runs the same commands). Never commit the key or put it in a file:

   ```bash
   LINEAR_API_KEY=lin_api_... python3 scripts/archive_linear_issues.py --dry-run
   LINEAR_API_KEY=lin_api_... python3 scripts/archive_linear_issues.py
   ```

   The dry run lists what would be archived; the second command archives it.
3. **Revoke the key** in the same Linear settings page when done.

To bring an issue back, open it from search and unarchive it.

### Initiative and milestones

Three layers, adopted 2026-10-19. Each answers a different question, so none duplicates another:

| Layer | Linear object | Holds |
|---|---|---|
| Whole capstone | **One initiative**, "S.C.O.U.T. Capstone 2026–27" | The seven phase projects. Overall health and update feed |
| Phase | **Project** (the table above) | Every issue in that phase. The workspace timeline shows only these seven bars |
| Workstream inside a phase | **Project milestone** | A slice of the phase's issues, e.g. *Electronics bench bring-up (Stages 1–3)* |

- **Do not create sub-projects for a phase.** An issue can belong to only one project, so a
  sub-project would pull its issues out of the phase project and add a bar to the timeline.
  Milestones keep both intact.
- **Every issue in a phase project gets exactly one milestone** of that project. When creating
  an issue, pick the milestone alongside the project. If none fits, add a milestone rather than
  leaving the issue loose.
- Discipline stays on labels, not milestones. A milestone names an outcome
  (*Sensor pod & sealing*), not a person or a discipline.
- **Every milestone has a target date inside its phase window, and the dates are spread out**
  so the timeline shows progress through the phase, not a stack at the end. Milestones are per
  project; all seven phases have a set (Phase 6's are deployment checkpoints with no tickets
  yet). Add or re-date milestones in Linear, which is the source of truth.
- The initiative must be created in the Linear app (**Settings → Initiatives**); Linear's MCP
  tools cannot create one. Milestones can be created and assigned from Claude.

### Status discipline

Move to `In Progress` when work actually starts, not when it is planned. Anything in
`In Progress` for over a week without a comment gets flagged at session start.

**Do not leave an issue in `In Progress` when it is actually stuck.** Move it to `Blocked`,
`Needs Decision`, or `Waiting on Parts` and say what it is waiting on. An issue parked in
`In Progress` looks like someone is working on it, which is how a blocker sits unnoticed for
a month — the exact failure the August 2026 audit found across the documentation.

---

## Notion conventions

> ⏸️ **Paused since 2026-10-23** (free-plan block limit). These conventions apply again when
> mirroring resumes; until then see the pause notice at the top of this file.

Root page **S.C.O.U.T.** 🛰️ with six sections: Overview · Engineering · Research · Analysis ·
Planning · Decisions.

- **Every page mirrors a file in `docs/`.** Do not create a Notion page with no repo
  counterpart. If a doc genuinely belongs only in Notion (a scratch agenda, a shared list),
  put it under Planning and say so on the page.
- **One H1 per page** — Notion uses it as the page title.
- **Summary callout at the top** of every mirrored page, naming the source file.
- **Tables depend on how the content gets there** — the two paths are not the same, and
  treating them as one breaks a table either way:
  - **Pushing through the Notion API** (Claude writing a page directly): convert to **Notion
    table blocks**. The API does not parse pipe syntax, so a pasted pipe table lands as a
    literal block of `|` characters. Converting is Claude's job, not the user's.
  - **Importing or pasting a Markdown file** (a human moving a `docs/` file across): leave the
    **Markdown pipe tables alone** — Notion's importer converts them to real table blocks. Do
    not hand-convert them to HTML `<table>`, which the importer chokes on
    ([CONVENTIONS → Markdown rules](docs/CONVENTIONS.md)).
- **Cross-links between Notion pages use Notion URLs**, not GitHub links — teammates reading
  in Notion should stay in Notion.
- Nothing in Notion is authoritative on its own. If a Notion edit changes a fact, that change
  lands in `docs/` before the session ends.

---

## Granola conventions

Granola captures meetings. It does not store decisions — the team does, elsewhere.

**Before a meeting:** the person calling it drops an agenda in Notion under Planning and links
the relevant Linear issues.

**During:** let Granola record. Do not take parallel notes.

**Within 24 hours — the part that actually matters:**

1. Read the Granola summary.
2. Paste it (or its key points) to Claude.
3. Claude extracts and files:
   - **Decisions** → an ADR in `docs/decisions/` if architectural; otherwise a comment on the
     relevant Linear issue
   - **Action items** → Linear issues, assigned, with the meeting date in **Source**
   - **Open questions** → Linear issues labeled and marked `Backlog`
4. Append a dated entry to [docs/planning/meeting-notes.md](docs/planning/meeting-notes.md)
   with decisions and attendees — not a transcript.

A decision that lives only in a Granola transcript is not a decision. Nobody will find it.

---

## GitHub conventions

### Commits

Conventional commits: `feat|fix|docs|refactor|test|chore(scope): summary`. Scope is the
discipline directory (`firmware`, `analytics`, `docs`, `hardware`, `mechanical`).

Commit messages explain **why**, not what — the diff shows what.

### Branches

Work on a branch named for the Linear issue where practical (`firmware/ds18b20-read`). Never
commit directly to `main` for anything non-trivial.

→ Branch naming, the four-command git workflow for non-daily coders, and the GitHub Desktop
alternative are in [CONVENTIONS.md § Git](docs/CONVENTIONS.md#git-for-people-who-dont-live-in-git).

### Repo gotchas

- **`git push origin main` is blocked** by a local pre-bash hook that reads it as a force
  push. Use plain `git push` (upstream is already tracked).
- **`gh` CLI is installed and authenticated** (since 2026-08-14, token in the macOS keyring
  with `repo` scope). Use it for PRs, CI status, and issues. Git operations still go over SSH.
  Do **not** set `GITHUB_TOKEN` in the environment — `gh` prefers it over the keyring, so a
  stale or placeholder value silently breaks every `gh` command.
- **Check which account `gh` runs as** (`gh api user --jq .login`). The repo belongs to
  `David-Chousal`, which is what David's machine uses as of 2026-12-31; `davidchousal` is a
  separate account with **push, not admin**
  (`gh api repos/David-Chousal/S.C.O.U.T. --jq .permissions` confirms it). With that one, everyday work is
  unaffected — branches, PRs, CI status, issues all work. **Admin-only operations do not**:
  editing branch-protection rulesets, repo settings, or collaborators returns a bare
  `404 Not Found` rather than a permission error, because GitHub hides resources you cannot
  administer. A 404 on a write to something you can read is this, not a missing resource.
  Those changes go through the GitHub web UI signed in as `David-Chousal` — and GitHub will
  additionally demand a password (sudo mode) to save them, which **Claude must never type**;
  hand that step to a human.
- **Never commit `.wav` files** outside `analytics/data/longitudinal/201708_20170801/`. The
  full archive is ~7 GB. `.gitignore` enforces this — do not weaken it.
- Regenerate nothing under `analytics/data/processed/` without saying so; those figures are
  committed deliberately.

### Before committing

Confirm the code actually runs — not just that it imports or typechecks. For the analytics
pipeline that means executing it end to end:

```bash
cd analytics && python run_pipeline.py --audio-dir data/longitudinal/201708_20170801 --output /tmp/check.csv
```

`--audio-dir` is hyphenated like every other analytics flag. The old `--audio_dir` spelling
still works as an alias ([SCO-26](https://linear.app/scout1/issue/SCO-26), 2026-10-23).

---

## Standing rules

1. **Never silently reconcile a contradiction.** Multiple documents disagree on hardware,
   depth, LoRa range, and hydrophone part number. When you find a conflict, surface it and
   record it — do not pick one and move on. See
   [Open facts](docs/hub/facts.md#open-facts-deliberately-not-settled-yet).
2. **Raw audio never goes over LoRa.** This is settled design, not an open question
   ([EDD §10](docs/engineering/engineering-design-document.md)). Bandwidth makes it
   infeasible; the buoy stores audio locally and transmits a **46-byte** packet carrying a
   14-byte acoustic summary of each recording instead
   ([ADR-0010](docs/decisions/0010-acoustic-summary-over-lora.md); 140 B is the payload
   *ceiling*, derived from the send timeout, not the actual size — see
   [`facts.md`](docs/hub/facts.md)).
3. **The MCU/radio choice is settled** ([ADR-0001](docs/decisions/0001-mcu-and-radio-selection.md),
   accepted 2026-08-14): **Feather M0 + RFM95** is the confirmed build platform (Arduino
   SAMD21 core, RadioHead `RH_RF95`); ESP32-C3 + SX1262 is the documented future production
   PCB. Write firmware against the SAMD21 core. The EDD still describes the ESP32-C3 target —
   treat its power budget (§15–17) as production-target analysis, not the Feather build.
4. **Cite sources in docs.** Anything asserting a scientific fact gets a DOI or link.
5. **Report failures plainly.** If tests fail, show the output. If a step was skipped, say so.
6. **Everything reaches `main` through a reviewed PR.** Branch → commit → push the branch →
   open a PR with a conventional title (`<type>(<scope>): <summary>`) and the five-section
   description — **DATE, What Changed and Why, Open questions, Open tasks, Knowledge Hub, each
   as a literal `## ` Markdown heading** (not bold text — `pr-checks.yml`'s `pr-body` check
   parses headings and fails on anything else). Copy the exact template from
   [CONVENTIONS.md → Pull requests](docs/CONVENTIONS.md#pull-requests) rather than
   free-handing the format, then **stop and leave it open for review**. Merge only after a
   human review or when a human explicitly asks you to merge — never on your own initiative,
   and never auto-merge. Never push to `main` directly — it is blocked.
7. **Every PR updates the Knowledge Hub — no exception, wherever relevant.** The
   [Knowledge Hub](docs/hub/README.md) is the always-current surface for what S.C.O.U.T. has decided,
   learned, and where it stands. **Before opening any PR**, check each Hub surface and update the
   ones this PR touches — this is not optional and not a follow-up task:
   - Decided anything? → row in [`decision-log.md`](docs/hub/decision-log.md) (+ an ADR if significant).
   - Changed a canonical value (depth, cost, platform, packet size, part…)? → update
     [`facts.md`](docs/hub/facts.md) **first**, then the docs that cite it.
   - Moved a subsystem's state? → update [`status.md`](docs/hub/status.md) and append a
     [`journal/`](docs/hub/journal/) snapshot.
   - Used or found an external source? → add it to
     [`research/sources.md`](docs/hub/research/sources.md) (PDF to the right library).
   - Answered or raised a research question? → update
     [`research/open-questions.md`](docs/hub/research/open-questions.md).
   - Captured a design-iteration narrative (concepts tried, why, what was learned)? → add a
     row to [`design-notes.md`](docs/hub/design-notes.md), linking to the full write-up.

   The PR's **Open tasks** section must state which Hub surfaces were updated, or explicitly
   "Hub: no relevant surface" if genuinely none apply. The default assumption is that at least
   one applies — a PR that touches nothing in the Hub is the exception, not the rule. A reviewer
   should reject a PR that changed a fact or a decision without updating the Hub.

8. **Every test uses the test record template.** Any test, in any discipline, is written up in
   [`docs/engineering/test-record-template.md`](docs/engineering/test-record-template.md): a
   one-page printable summary, then Part A (plan, with the pass mark written **before** the run),
   Part B (execution log) and Part C (results and decision). File it as
   `<discipline>/test/rr-NN-subject-YYYY-MM-DD.md`, add its row to the
   [risk-reduction register](mechanical/test/risk-reduction-register.md) **and to the
   [Requirements Test Matrix](docs/engineering/requirements-test-matrix.md)**, and link the Linear
   issue. When a teammate says they are about to run, ran, or planned a test, offer to start the
   record, and fill any field they did not record as `Not recorded`, never from inference.
   `check_conventions.py` enforces the structure. Applies to Isabella's bench tests and David's
   firmware tests exactly as it does to John's.

9. **Every PR gets one CodeRabbit review, and Claude answers it.** CodeRabbit reviews each PR
   once, when it opens (`.coderabbit.yaml` turns off re-reviews on every push, since
   2026-11-12); the `coderabbit` job in `pr-checks.yml` passes once any commit of the PR has a
   finished review, and since 2026-12-09 it is informational: it never fails a PR
   ([PR #386](https://github.com/David-Chousal/S.C.O.U.T./pull/386)). After opening a PR, Claude waits for that review (don't poll; check it when
   CI reports), reads every comment, and either fixes the issue or replies on the thread with
   the reason it does not apply, in **one round of fixes**. **Standing instruction from John (2026-11-13): apply everything CodeRabbit asks for, minor and nitpick comments included, without asking first.** Push the fixes to the same branch, re-run `check_conventions.py`, and reply on each thread saying what changed; give a reason instead only when a request is factually wrong. Whenever a new CodeRabbit review appears after a push, handle it the same way. Never resolve a CodeRabbit thread
   without doing one of those. Do not ask for another review after each fix push; that is the
   loop that kept PR #321 in review for hours. Request at most one more pass
   (`@coderabbitai review`), and only when the fixes were large. If the job times out before
   the first review, comment `@coderabbitai review` on the PR and re-run it. CodeRabbit does not replace the human review
   in rule 6. **Do not install Gemini Code Assist**: it was uninstalled on 2026-11-12 because its
   GitHub reviewer needs a Google Cloud project with billing, and the team will not risk a charge.

10. **On a phone, the console opens things in three ways, and no others.** Decided by David on
    2026-12-30 ([decision log](docs/hub/decision-log.md)). Below 640 px, everything that opens
    over a page in `console/web` is one of these:

    | Pattern | Use it for | How to build it |
    |---|---|---|
    | **Sheet from the bottom** (the default) | Forms, information, row menus, More, pickers | `Dialog` or `ActionMenu`, no extra prop |
    | **Full page with Back** | Real content: charts, tables, galleries. Ask Fred is also full screen and keeps its own Close | `Dialog` with `wide` |
    | **Centred box** | Only confirming something destructive or hard to undo: delete, revoke, disconnect, remove, reset | `Dialog` with `confirm`, or `ConfirmKey` |

    - **Never** add a new floating card, corner popover, side drawer or shrunken desktop box on a
      phone, and never open a sheet on top of a sheet. A dropdown inside a sheet stays a popover.
    - Use the shared components in `console/web/src/components/overlays/`; do not hand-build an
      overlay or restyle one for a single screen. Their phone styles live in `overlays.css`.
    - Every sheet scrolls inside itself. A dialog keeps its title pinned. A menu shows only its
      rows, 44 px each with little space around them: no "Actions for X" title, only an
      `aria-label` for screen readers.
    - Check any new or changed overlay at 375 px wide before opening the PR.
    - Dropdowns (`Select`), the date picker, the account menu and Report settings follow this rule
      too. A menu, list or picker that draws itself goes in `MenuSheet`. Inside a sheet, `Select`
      opens as a popover and `RangePicker` in place, so sheets never stack; both do it themselves.
    - Desktop is not covered. Changing this rule takes a new decision from David, logged in the Hub.
11. **Buttons, dropdowns and row menus in the console have one look each, on every page.** Decided
    by David on 2026-12-30 after Settings and Team drifted from the rest of the site more than
    once. Before adding or changing any control in `console/web`, open a page that already has one
    (Fleet, Activity) and match it.

    | Control | The one way | Never |
    |---|---|---|
    | **Button** | `Key` or `ConfirmKey`, compact (24 px; 32 px on touch) on pages, in dialogs and in forms alike. There is no size option. Only the signed-out cards are larger, through `key.css` | A larger button in a dialog or form, or a new size option |
    | **Dialog buttons** | In the `footer`, right-aligned: Cancel, then the main button (`type="submit"` with `form="the form's id"`). A finished dialog has one Done | A submit button in the form's body, or stretched across the dialog |
    | **Text box** | `sc-input`, the same height as the buttons and dropdowns beside it | Its own height on one page |
    | **Dropdown** | `Select`: white, compact, everywhere. In a form's field it fills the width | `<select>`, a grey dropdown, or a second variant |
    | **List filter** | `MultiFilter`: takes any number of choices, each with a checkbox (a tick means pick one), and its label names what it filters ("Type", "People") and never changes, so the key keeps one size; the count takes the icon's place | `Select` as a list filter, or a key whose text is the current choice |
    | **Two or three choices** | `Segmented` | Hand-built toggles |
    | **Tabs** | `TabStrip` with `.sc-tab` buttons: a gray hover box that glides between tabs, and a line that glides to the current one | A hand-built `role="tablist"`, or a line that jumps |
    | **Row menu (⋯)** | `ActionMenu`: a small boxed key at the row's right edge, in line with any other row key such as the trash. With only one action it turns into a plain button by itself, except in a table whose other rows have more (Team), where `alwaysMenu` keeps the column uniform | A menu holding one item anywhere else, bare dots, or its own size on one page |

    - A page's CSS may **place or stretch** a control (width, margin, alignment). It may not
      **redraw** one (height, background, border, font, colour, shadow). Change the shared
      stylesheet instead (`key.css`, `fields.css`, `segmented.css`), so every page changes together.
    - In Settings, the controls in a card's right column share one width (176 px, the full card on a
      phone) and one right edge.
    - `npm run lint` in `console/web` enforces the single dropdown, dialog footers and the no-redraw rule,
      and CI runs it. Do not switch a rule off to get past it; a real exception takes an inline
      disable that says why.
    - Lint cannot see alignment. Before the PR, look at the changed page beside Fleet or Activity on
      desktop and at 375 px. Changing this rule takes a new decision from David, logged in the Hub.

---

## Working with your Claude

For teammates who are not living in this repo daily. You do not need to write code to use any
of this.

**Point Claude at the repo** (open this folder in Claude Code, or clone it first). It reads
this file automatically and knows the whole project.

**If you'd rather read than ask:** [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md) answers where
files go, what to name them, which formats to use, how to commit, what units to write, and has
an FAQ aimed at exactly the questions you're likely to have. You don't have to — Claude will
answer from it — but it's there.

**Then just talk to it.** Useful things to say:

- *"We met this morning, here are the Granola notes: [paste]"* → it files decisions, creates
  Linear issues, updates the meeting log
- *"What's blocking me right now?"* → it checks Linear and tells you
- *"I decided to go with PVC over HDPE because of cost"* → it records the decision where it
  belongs
- *"Update the sensor doc — we're switching to the H2dM"* → it edits the repo and Notion, and
  flags every other doc that mentions the old part
- *"What's out of date?"* → it audits the stack for drift

**What it will ask you at the start of every session:** whether anything changed outside the
repo — meetings, Notion edits, decisions made in person. Answer honestly. That question is the
mechanism that keeps four tools from drifting apart, and it only works if you use it.
