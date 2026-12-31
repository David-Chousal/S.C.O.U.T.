# ADR-0021 — Public Site Revamp: Scenes, Media and the Buoy Page

- **Status:** 🟢 Accepted 2026-12-10 (David), decisions 1 to 6. Items marked † were proposed by
  Claude while writing this ADR and are confirmed in the review of the PR that carries it.
- **Update 2026-12-31:** built and live (PR [#406](https://github.com/David-Chousal/S.C.O.U.T./pull/406), 2026-12-10). Changed since: phones get no
  scroll effects (PR [#414](https://github.com/David-Chousal/S.C.O.U.T./pull/414), 2026-12-11), and photo credits sit on `/credits/`, not on the images
- **Date raised:** 2026-12-10 (David Chousal Cantu)
- **Owner:** CS lead (David Chousal Cantu)
- **Amends:** [ADR-0020](0020-public-site-design-contract.md) §4 (ground), §8 (motion) and §11
  (the bar). Everything else in ADR-0020 stands, §9 (no buoy data or status) included.
- **Plan:** [Site revamp plan](../engineering/site-revamp-plan.md)

> **Summary** — The public site moves from pages of prose to *scenes*: one picture, one
> headline, one line. Looping video and scroll-scrubbed sequences are allowed, full-bleed dark
> photo scenes are allowed inside the white site, each page gets a word budget, a general
> Updates page is added, image-bank photographs stand in until S.C.O.U.T. has its own, and the
> Technology page becomes **Buoy** at `/buoy/`.

---

## Context

ADR-0020 aligned the site with the console's design system. Measured afterwards, the site's
pages still read like the engineering docs they summarise: Technology holds 1,885 words and
Science 1,353, while the references David named (Linear, Cursor, Rogo, SpaceX) carry 300 to 700
words on a page that is 7 to 14 screens tall, one point per screen, with the real product as the
image and motion that explains ([plan §1–2](../engineering/site-revamp-plan.md)). Two ADR-0020
rules stand in the way of that: §8 lets nothing animate forever, which rules out a looping hero
video, and §4 keeps one white ground, which read strictly rules out SpaceX's dark photo scenes.

## Decision

### 1. Looping media and scrubbed sequences (amends ADR-0020 §8)

- A muted, looping video is allowed in a scene. It is self-hosted, `playsinline`, carries a
  poster frame, has a visible pause control (WCAG 2.2.2), pauses when off-screen, and shows only
  the poster under `prefers-reduced-motion`. One loop weighs at most 2.5 MB.
- A scroll-scrubbed sequence (an exploded view, the data path lighting up) is allowed. It moves
  only with the scroll, uses `transform`, `opacity` or `clip-path`, sits behind
  `@supports (animation-timeline: view())`, and shows its end state without support or under
  reduced motion.
- Everything else in §8 stands: decorative CSS never loops forever, interaction uses the
  console's durations, arrival motion uses `--dur-arrive`.

### 2. Dark scenes (amends ADR-0020 §4)

A full-bleed photograph or video scene may be dark, with its text on the `--on-image` tokens and
a measured scrim, as ADR-0020 already allows for text over a photograph. The page ground stays
white, a dark scene never spans a whole page, and the site still has no dark mode.

### 3. Scenes and word budgets

- The unit of a page is a scene: one visual (photograph, video, diagram or interactive), an
  eyebrow, a headline, at most one line of about 40 words, at most one button. A scene without
  a visual is a spec table or a quote, never a block of paragraphs.
- Word budgets inside `<main>`: Home 450, Buoy 800, Science 700, About 600, an Updates entry 60.
  A test counts them the way the design census counts raw values.
- Text cut from a page moves to the engineering docs on GitHub and is linked from the scene it
  left, so nothing is lost.

### 4. An Updates page, general and tasteful

David agreed to a dated log with one condition: it is about S.C.O.U.T. as a project and a
platform, not a diary of one buoy, because the site is a marketing site and today's buoy is one
product of it.

- † Named **Updates**, at `/updates/`, newest first: a photograph, a headline and at most 60
  words per entry, at most one entry a week.
- Entries are milestones a visitor cares about (a design review passed, a field test, a
  deployment, a partnership, a paper), written for the public, not test records reposted.
- It shows no buoy data and no buoy status (ADR-0020 §9 stands).

### 5. Photographs until S.C.O.U.T. has its own

- No bench or field photographs exist yet. Scenes use licensed photographs from image banks,
  [Unsplash](https://unsplash.com/license) and [Ocean Image Bank](https://oceanimagebank.theoceanagency.org),
  credited on the image and recorded in `research/sources.md` with their licence, as the current
  reef photographs are.
- † A stock photograph never stands in for the S.C.O.U.T. buoy or its parts: no other buoy, float
  or device is captioned or framed as ours. Until real photographs exist the buoy is shown by its
  CAD renders and drawings. Stock imagery carries the place and the problem, the reef, the
  coast, the water.
- When S.C.O.U.T. photographs and footage exist (Phase 4 field deployment, then Hawaii), they
  replace stock in the scenes about the buoy first.

### 6. Technology becomes Buoy

- The page is named **Buoy** everywhere: navigation, `<title>`, heading, footer, internal links,
  the chat assistant's knowledge, tests and docs. Its URL becomes `/buoy/`.
- `/technology/` becomes a forward page to `/buoy/` on the ADR-0020 §10 pattern: an inline
  `location.replace()` that keeps the hash, a `meta refresh` fallback, `rel="canonical"` and
  `noindex`.

### 7. The bar (amends ADR-0020 §11)

† Rogo (rogo.com), which David named alongside Linear, Cursor and SpaceX, joins the bar for
display type and headline motion tied to the scroll. Sofar Ocean and Saildrone are read as
domain references (ocean hardware shown honestly), not as the bar.

## Alternatives rejected

- **Keep ADR-0020 §8 as written and use stills only:** the hero and the wave-tank simulation are
  the two places motion carries information a still cannot.
- **A dark theme, SpaceX-style:** a second theme on a site that just consolidated to one.
- **Trim prose without budgets:** the August 2026 audit and this one both found pages growing
  back; a counted budget holds.
- **A per-buoy field log:** too narrow for a marketing site (David).
- **Stock photographs of other buoys as placeholders:** would show the public a device that is
  not ours.
- **Keep `/technology/` and rename only the label:** David asked for the name and the URL to
  agree.

## Consequences

- The revamp is built in the steps of [plan §4](../engineering/site-revamp-plan.md), in one PR,
  starting with the media and motion foundations.
- Video adds bytes the site has never carried. The budgets in plan §3.5 bound them, and video
  loads only near the screen.
- Renaming the page touches the nav, tests, the chat knowledge and docs that link
  `/technology/`; old links keep working through the forward page.
- Open: whether a short clip of the Sesoko reef recordings may be played on the site depends on
  the dataset's licence, which is not recorded in the repo (plan §5).

## References

- [Site revamp plan](../engineering/site-revamp-plan.md): measurements of the current site and
  the references, page-by-page scenes, motion kit, budgets, order of work.
- [ADR-0020](0020-public-site-design-contract.md), [site design audit](../engineering/site-design-audit-2026-12-09.md).
- W3C, WCAG 2.2, Success Criterion 2.2.2 *Pause, Stop, Hide*.
  [w3.org](https://www.w3.org/TR/WCAG22/#pause-stop-hide)
