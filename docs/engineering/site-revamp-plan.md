# Site Revamp Plan

> **Summary** — The game plan for the public site's next pass, after the console-alignment PR
> ([#405](https://github.com/David-Chousal/S.C.O.U.T./pull/405)): fewer words, real images of
> the real buoy, motion that explains, and a few pages you can play with. It measures the site
> against Linear, Cursor, Rogo, SpaceX and two ocean-hardware companies, records David's
> decisions, and cuts the work into steps.
>
> **Status** — Accepted 2026-12-10: David answered section 5 the same day, recorded in
> [ADR-0021](../decisions/0021-public-site-revamp.md). Built in one PR, step by step (section 4).

---

## 1. Where the site stands

Counted on the built site (PR #405 branch, loopback data), text inside `<main>` only:

| Page | Words | Photographs | Sections |
|---|---|---|---|
| Home | 630 | 11 (hero + 10 in the carousel) | 6 |
| Technology | 1,885 | 5 (CAD sheets) | 11 |
| Science | 1,353 | 1 | 9 |
| About | 726 | 3 | 7 |

Home is already in the references' range. **Technology and Science are the problem**: they
read like the engineering docs they summarise. And every photograph on the site is stock reef
photography (`assets/photos/`): the buoy itself appears only as CAD.

## 2. What the references do

Measured in Chrome on 2026-12-10, home pages unless noted (words are all visible text,
navigation included, so they overstate the body a little):

| Site | Words | Screens tall | Images / videos | What carries the page |
|---|---|---|---|---|
| spacex.com | 299 | 8 | 6 / 2 | One full-bleed photograph or video per screen, one headline, one sentence, one button. A live launch countdown in the header |
| spacex.com/vehicles/starship | 918 | 8 | 18 / 20 | Video in almost every block; a three-row spec table (height, diameter, payload) instead of paragraphs |
| linear.app | 617 | 12 | 20 / 0 (155 SVG) | The product's own UI drawn as the imagery, 34 CSS animations; two-tone headlines (statement in ink, the explanation in grey) |
| cursor.com | 695 | 11 | 19 / 2 | The product in motion; a short changelog as proof of momentum |
| rogo.com | 492 | 14 | 46 / 1 | A serif display headline; headings whose colour fills in as you scroll; product vignettes that assemble on arrival |
| sofarocean.com | 570 | 7 | 40 / 3 | Big network numbers (1.5M, 2.5K+, 25M+) as the proof, real ocean-data maps |
| saildrone.com | 547 | 9 | 22 / 1 | Video of the vehicle at sea; a mono bracketed eyebrow over a caps headline |

What they share, and what S.C.O.U.T. should take:

1. **300–700 words on a page, 7–14 screens tall.** The scroll is long; the reading is short.
   Each screen makes one point.
2. **The real thing is the image.** SpaceX shows rockets, Saildrone its drone at sea, Linear
   its own UI. Stock imagery sets the mood but never makes the case.
3. **Numbers instead of sentences.** A spec table or three large figures replaces a paragraph.
4. **Motion explains.** Things assemble, draw or fill as you arrive; nothing moves to decorate.
5. **One interactive thing per page,** never a page of them.
6. **Proof of life.** A countdown, a changelog, a dated update: the site is visibly moving.

Not to copy: SpaceX's black ground (ADR-0020 §4 keeps one white theme; dark is an image
treatment), Cursor's and Rogo's sales furniture (demo forms, logo walls), and cookie banners
(the site loads nothing third-party).

## 3. The plan

### 3.1 Principles

- **A scene is the unit.** Every section is a *scene*: one visual (photo, video, diagram or
  interactive), an eyebrow, a headline, at most one 40-word line, at most one button. A scene
  with no visual is a spec table or a quote, never a paragraph block.
- **Word budgets.** Home ≤ 450, Buoy ≤ 800, Science ≤ 700, About ≤ 600, an Updates entry ≤ 60. Anything cut moves
  to the engineering docs on GitHub, linked as "The full method →", so nothing is lost.
- **Show the buoy honestly.** There are no S.C.O.U.T. photographs yet, so the buoy is shown by
  its CAD renders and drawings; image-bank photographs (Unsplash, Ocean Image Bank) carry the
  place and the problem. A stock photograph never stands in for the buoy (ADR-0021 §5).
- **One interactive per page,** built on data the repo already has, working without
  JavaScript as a still image.
- **Motion is CSS first.** Scroll-driven animations (`animation-timeline: view()`) behind
  `@supports`, only `transform`, `opacity` and `clip-path`, all off under
  `prefers-reduced-motion`. JavaScript only where an interaction needs it.

### 3.2 Page by page

**Home: "Watching the reef, from the surface" (8 scenes, ≤ 450 words).**

1. Hero: full-bleed image-bank photograph of nearshore reef water (or a muted ocean loop), one
   headline, one line, "See the buoy".
2. The problem in three numbers (reefs lost to heat stress, how often the nearshore is
   measured, what a commercial buoy costs), each counting up once on arrival. Sources cited.
3. What it measures: four signals as icons with a one-line caption each, drawn on arrival.
4. The data path, scroll-scrubbed: sensor → buoy → 46-byte LoRa packet → shore station →
   console, one segment lighting per step (replaces today's static data-path diagram).
5. The nearshore zone: today's carousel, fewer captions.
6. Latest from Updates: the three newest entries as tiles, linking to `/updates/`.
7. Countdown to Hawaii: days to the Phase 6 deployment, from the Linear-sourced timeline.
8. The console band (as now) and the footer.

**Buoy, at `/buoy/` (was Technology; 6 scenes, ≤ 800 words).** `/technology/` forwards here.

1. Exploded view: the CAD parts (`static/img/mechanical/`) separate and settle as you scroll,
   each labelled; a single still for no-JS and reduced motion.
2. Spec table, SpaceX style: draft, mass, battery life target, packet size, range, cost.
3. Stability explorer, promoted to a full-width scene (it exists in `static/explorer/`).
4. **Interactive: the packet.** The 46 bytes as a strip of cells; tap or hover a group to see
   its field, unit and an example value, built from the shore codec's field table so it cannot
   drift.
5. Electronics: one board diagram and four lines; the rest links to the hardware docs.
6. Wave-tank simulation: the OpenFOAM run as a short looping clip (re-rendered at a usable
   resolution; today's snapshots are 700 px).

**Science (5 scenes, ≤ 700 words).**

1. **Interactive: degree heating weeks.** A slider for "how much warmer than normal, for how
   long"; the DHW total and NOAA's alert level update live, with the bleaching photograph
   behind. Uses NOAA's method on illustrative numbers, labelled as such (no buoy data, §9).
2. **Interactive: listen to a reef (if licensed).** A play button on Science plays 10 s of the
   reef recordings the acoustic pipeline was validated on (Sesoko Island, Okinawa, Lin et al.).
   A spectrogram scrolls, the three bands the buoy measures light up, and the 14-byte summary
   the buoy would send fills in. It shows a visitor what S.C.O.U.T. "hears" and why it sends a
   summary, not audio. The recordings are someone else's dataset, so it ships only if their
   licence allows public playback (§5, question 5). Fallback: the same scene as a still
   spectrogram with no audio.
3. Validation: three figures from the Sesoko analysis, not paragraphs.
4. What stays on the buoy (raw audio) and what is sent (the summary): one diagram.
5. References, collapsed.

**About (4 scenes, ≤ 600 words).** Team cards as today (portraits when they are taken),
advisors in one row, the timeline as a horizontal phase strip with "you are here",
the institution line.

**New page: Updates, at `/updates/` (ADR-0021 §4).** About S.C.O.U.T. as a project and a
platform, not one buoy's diary: dated milestones a visitor cares about (a design review, a field
test, a deployment, a partnership), newest first, each a photograph, a headline and at most 60
words. Calm and sparse: no feed widgets, no counters. It gives the site the "proof of life" the
references have.

### 3.3 Motion kit (built once, used everywhere)

| Primitive | Where | How |
|---|---|---|
| Arrival reveal | Every scene | Exists (`.reveal`); keep |
| Heading fill | Scene headlines | Ink sweeps across a muted headline as it enters, `background-clip:text` on a scroll timeline (Rogo) |
| Count-up | Number scenes | Text swap on arrival, once; final value in the HTML for no-JS |
| Line draw | Data path, icons | SVG `stroke-dashoffset` on a view timeline |
| Image wipe | Photos | `clip-path: inset()` opening on arrival |
| Scrubbed sequence | Exploded view, data path | Sticky stage plus a view timeline; reduced motion shows the end state |
| Ambient video | Hero, wave tank | Muted, looping, `playsinline`, poster frame, a pause button, off under reduced motion |

Ambient video and scrubbed sequences were outside ADR-0020 §8; ADR-0021 §1 allows them on these terms.

### 3.4 Photos and video

No S.C.O.U.T. bench or field photographs exist yet (David, 2026-12-10), so:

- **Now: image banks.** Scenes use [Unsplash](https://unsplash.com/license) and
  [Ocean Image Bank](https://oceanimagebank.theoceanagency.org) photographs and, where one
  exists, a short ocean loop, credited on the image and logged in `research/sources.md` with
  the licence. Picks are landscape, at least 2400 px wide, and chosen as a set (light, colour,
  horizon) so the scenes read as one site.
- **The buoy is drawn, not photographed:** CAD renders, the exploded view, the stability
  explorer. A stock photograph is never presented as S.C.O.U.T.
- **Later: S.C.O.U.T.'s own.** When the Phase 4 field deployment (Jan 18 – Feb 26, 2027) and
  Hawaii produce photographs and footage, they replace stock in the Buoy and Updates scenes
  first, then the Home hero.

### 3.5 Budgets and checks

| Measure | Budget |
|---|---|
| Bytes before scroll, any page, 375 px | ≤ 400 KB (Home is 173 KB today) |
| Each video loop | ≤ 2.5 MB (AV1 or H.264), poster ≤ 60 KB |
| JavaScript per interactive | ≤ 15 KB gzip, loaded with `defer`, only on its page |
| Site CSS | 9 KB gzip ceiling today; raise only with a recorded reason |
| LCP / CLS on a local server | ≤ 2.5 s / 0 at 375 and 1440 px |
| Words per page | the budgets in §3.1, checked by a test like the design census |
| Screens | every page at 320, 375, 640, 1024, 1440 px, both reduced and full motion |

Image width variants (the open task from #405) land first, because every scene depends on them.

## 4. Order of work

All steps are built in one PR (David, 2026-12-10), one commit or more per step, with the tests
kept green after each. Steps 2 to 5 can overlap once step 1 lands.

| Step | PR | Depends on | Size |
|---|---|---|---|
| 0 | ADR-0021 and this plan (done in the PR's first commit) | — | S |
| 1 | Foundations: image width variants and `srcset`, video pipeline (encode script, poster, pause control), the scene component, the motion kit, the word-budget test. **Built 2026-12-10** (below) | 0 | L |
| 2 | Home as eight scenes, latest Updates, Hawaii countdown. **Built 2026-12-10** (§4.2); the Updates tiles wait for step 5 | 1 | M |
| 3 | Technology renamed Buoy at `/buoy/` with the forward page; exploded view, spec table, packet interactive, explorer promoted. **Built 2026-12-10** (§4.3) | 1 | L |
| 4 | Science: DHW slider, reef listening (if licensed), figures. **Built 2026-12-10** (§4.6); the audio waits on the licence | 1 | M |
| 5 | About and the phase strip; the Updates page. **Built 2026-12-10** (§4.7), with Home's Updates tiles | 1 | M |
| 6 | S.C.O.U.T.'s own photographs and footage after Phase 4; review against the bar at 1440 and 375 px | Phase 4 photographs | S |

Target: steps 0–3 before the Phase 3 window closes (Jan 15, 2027), step 6 after the field
prototype deployment. Each step gets a Linear issue in the Phase 3 project.

### 4.1 Step 1, as built (2026-12-10)

| Piece | What it is | Checked |
|---|---|---|
| Width variants | `scripts/encode_site_images.py --variants` writes 640/1024/1600 px AVIF and WebP below each photograph's width, drops any copy not smaller than the original, and lists them in `static/img/variants.json`; `picture()` emits `srcset` with `sizes` per use | A 375 px phone takes `*-640.avif` in the carousel (39 KB against 88 KB) and `hero-1024.avif`; re-runs are byte-identical |
| Scene | `components.scene()`: `split` (visual beside text, wraps by its own width, no new breakpoint) or `full` (text over a full-bleed visual, the hero's on-image tokens); refuses a missing visual or a line over 40 words | 1440 and 375 px; no sideways scroll |
| Motion kit | `fx-fill`, `fx-wipe`, `fx-steps` on view timelines ending by `cover 20%`, `fx-count` in `reveal.js`; all rest in their finished state | A full scene's headline is filled once the scene fills the screen (at `cover 30%` it was a third muted) |
| Video loop | `scripts/encode_site_video.py` (AV1 WebM + H.264 MP4 under 2.5 MB, WebP poster under 60 KB); `components.video_loop()` and `loop.js` | Nothing loads before the scene; AV1 plays on screen, pauses off screen; the key toggles with `aria-pressed` and holds 7.58:1 over a white frame |
| Word budget | `test_site_word_budget.py`: ceilings at today's counts (630, 1885, 1353, 726), falling to the budgets as pages land | — |

Budgets touched: the raw CSS ceiling rose from 40 to 44 KB (41.6 KB now); gzip stays under 9 KB
(8.7 KB). It comes back down as steps 2 to 5 delete what scenes replace (David allowed removing
elements such as the carousel where it is tasteful and on these principles, 2026-12-10).

### 4.2 Step 2, as built (2026-12-10)

Home is eight scenes in **245 words** (was 630; budget 450): the hero (its key now "See the
buoy", since the site shows no data), the gap (split scene, coral photograph), four figures from
facts.md (only 5,000 and 46 count up; the cost is labelled a target), the four signals, the data
path in four lines, "Where it works" (a new 2400 px landscape crop of the Noemi Merz master,
93 KB as AVIF), the count to Hawaii (`about.HAWAII_START`, corrected to the day in the browser)
and the console band.

Removed with it, as David allowed: the ten-photo carousel and its deferred loading, the photo
cards, the slot rule on Home (Technology keeps it), and nine card photographs. The credits page
now lists only photographs a visitor can see.

Checked at 375 and 1440 px: no sideways scroll; figures and signals two by two on a phone; only
the hero photograph loads eagerly. **CSS is 43.0 KB raw and 8.9 KB gzip, about 300 bytes under
the gzip ceiling**: steps 3 to 5 must delete at least as much CSS as they add. The Updates tiles
on Home come with the Updates page in step 5.

### 4.3 Step 3, as built (2026-12-10)

**Rename.** The page is Buoy at `/buoy/` in the nav, title, build, links, tests and current
docs; `/technology/` forwards there on the ADR-0020 §10 pattern, keeping the query and hash
(checked: `/technology/#packet` lands on `/buoy/#packet`). Historical journal and decision rows
keep the old name.

**Rebuild, 683 words (was 1,885; budget 800).**
- *Exploded schematic.* The CAD files are dimensioned drawing sheets, not renders, so the
  exploded view is a drawn schematic (antenna, lid, housing, float, sensor pod, mooring), labelled
  "Schematic, not to scale". Parts separate on a view timeline and rest exploded.
- *Spec table* from facts.md, unchanged.
- *The packet.* 46 bytes as a strip, each of 15 fields as wide as its bytes and named on hover or
  focus; the groups are tested against the shore codec's struct format. A 1-byte field is 7 px on
  a phone, so a table of all 15 fields is the equivalent control.
- *Stability explorer* with tighter copy; *John's five drawings* in a grid; *further reading*.
- Not built: the wave-tank loop (plan §3.2 scene 6). The OpenFOAM snapshots are 700 px; it needs
  a re-render before it can be a scene.

**Removed:** the carousel, everywhere (component, `carousel.js`, styles, two breakpoints:
census ceiling 14 → 12), and the old operating-cycle row that said "1 packet / day", stale
against facts.md's three slots. CSS: 43.3 KB raw, 9.0 KB gzip (about 200 bytes under).

**Surfaced, not changed here:** `shore/scout_shore/packet.py`'s module docstring still says the
buoy transmits "once per day"; facts.md has said three slots a day since 2026-10-16.

### 4.4 Buoy, second pass (2026-12-10)

David found the first rebuild barebones next to the references: it opened on a heading on white,
its one visual was a small line drawing, and every section sat on the same white ground. The
second pass follows SpaceX's vehicle pages and Linear's product windows:

| Scene | What it is |
|---|---|
| Hero | Full-screen dark, the buoy drawn large in light lines beside the title (above it on a phone, by a container query) |
| Figures | 2–8 m, 1+ yr (target), 46 B, ~2 km, from facts.md |
| Pinned sequence | The stage holds still while the buoy comes apart one part at a time and its line in the list lights; rests exploded and lit |
| Overview | A short paragraph beside the facts.md spec table, values right-aligned |
| Where it goes | Full-screen photograph: a turtle just under a shallow reef's surface (Jordan Robins, Ocean Image Bank, 200 KB AVIF at 2400 px) |
| The packet | A dark product window; the 46-byte strip with a 0 to 46 B ruler; the 15-field table for phones |
| Stability | The explorer in a light product window |
| The printed parts | John's sheets inverted into blueprints on a dark band |

796 words. Budgets moved, with the reason in `test_performance.py`: CSS 46.3 KB raw and 9.6 KB
gzip, ceilings now 48 KB and 10 KB. They should fall as Science and About drop the sticky-split,
bento and doc-sidebar rules their scenes replace.

Caught in the browser: the narrow-hero rule sat before the base `.blueprint` rule at equal
specificity and lost, so on a phone the drawing ran through the title. Fixed and tested.

### 4.5 Buoy, third pass: the real buoy, from the CAD (2026-12-10)

David kept the packet and stability work but rejected the drawn hero and the six-part schematic:
the page should show the most recent buoy, from the CAD in the repo. Everything drawn is now
rendered from John's STEP files (Test Assembly 10, exported 2026-11-13), meshed with cadquery and
lit in the browser with the site's own three.js. The tooling and the steps to re-run it when the
CAD changes are in [`scripts/buoy-renders/`](../../scripts/buoy-renders/README.md).

| Scene | What changed |
|---|---|
| Hero | A studio render of the TA10 float with the SMA-bulkhead cap, credited to John's CAD; above the title on a phone |
| Pinned sequence | "Four parts, sealed above, sensing below": four real render layers (cap, electronics stack Option C, float, Ribbed pod v9) from one orthographic camera, to scale, sliding together on the scroll |
| The packet | A packet inspector: the CI reference packet (the one `check_packet_contract.py` encodes) as a hex dump in 8-byte rows, a detail pane with each field's byte range, raw bytes and decoded value, arrow-key stepping; it says it is not a reading from the water |
| Stability | The explorer in a window with a metrics footer (its full-screen page was removed later the same day) |

Tests pin the inspector to the shore codec (field sizes, the encoded example, decoded values),
so the page cannot drift from the packet. Not drawn, because not modelled: the antenna whip,
cable glands, the line to the pod and the mooring. 798 words; images 164 KB in all (WebP).

David's review of the third pass (same day) led to three fixes:

- **Hero:** one flat dark ground; the tinted gradient and the glow behind the render read as tacky.
- **The packet window holds one height.** `packet.js` measures every field's detail and keeps the
  pane at the tallest, so the window no longer grows and shrinks as fields are selected.
- **The stability explorer reads in one order** at every width: the designs, the model with a
  toolbar under it (view tools and the G/B key, nothing drawn over the model), the tilt slider and
  Let go right below, then the readout (name, verdict, six numbers, payload), then the curve. A
  wide explorer puts the readout beside the model and runs the curve across the foot. Its layout
  follows its own width (a container query), not the screen's, and a phone-width window tightens
  its padding and sets the method figures as rows.

A second review the same day led to three more changes:

- **The explorer's readout has no date line and no verdict box.** The name heads six numbers; a
  design with no mass budget shows one line saying so.
- **The parts come out of the float.** The float is rendered as two halves cut through its axis,
  and the stack and cap are painted between them, so they rise out of its opening rather than
  appearing from behind it.
- **The sequence on a phone** is one column: the heading, the buoy large, and one line under it
  that changes to the part that is moving. The 260vh pinned scroll (220vh on a phone) applies
  only where the animation runs; with reduced motion, or in a browser without scroll-driven
  animation, the stage is not pinned.

A third review the same day:

- **Less copy.** The hero's render credit and the note under the exploded view are gone (the
  render README and the decision log still say where the images come from).
- **No full-screen explorer.** The "Open full screen" link and its page are deleted; the
  explorer lives only on the Buoy page.
- **The tilt control** is one quiet bar: a mono label, a hairline track that fills to a ring
  thumb, and Let go as a flat outlined key, with the status line smaller beneath.
- **The header.** The wordmark and the phone menu button are a touch smaller. Scrolling down
  fades the header away and any scroll up brings it back. Over a dark hero the header floats
  clear as on Home: the rule now follows the hero (a page whose hero carries the sentinel),
  not the Home page alone, so Buoy gets it too.

- **The stability explorer's Test Assembly 10 is the whole buoy:** its 3D model now carries the cap, the electronics
  stack and the sensor pod beside the float, placed as the exploded view places them. They are drawn only; the
  stability numbers are unchanged (one fixed mass for the whole buoy).

A fourth review the same day:

- **The stability stage looks like the rest of the page.** The site's corner, the parts in the
  renders' materials and studio light (grey float, pale cap, teal electronics, orange pod), a sky
  fading to haze over a deep reflective sea with slow ripples, and the hull below the waterline
  tinted as if submerged. Reduced motion holds the ripples still.
- **Credits have their own page** at `/credits/`: every photograph as a card (where it appears,
  photographer, licence), then the renders, data, 3D library, type and code. No credit sits on
  a photograph any more; the footer links "Credits", and `assets/credits.html` forwards.

A fifth review the same day:

- **A reef under the buoy.** About 120 coral colonies (staghorn, brain and boulder, layered
  tables, finger thickets, sea fans, tube sponges) with pebbles, seagrass and caustics on the
  sand, all generated in the browser, seeded so it is the same reef each visit, and drawn far
  closer than the 2 to 8 m of water the buoy is moored in (the explorer says so).
- **One sun.** The renders' studio panels read as several suns; the scene now has one
  directional sun, its disc in the reflections, and the buoy's shadow on the reef.
- **The readout is one card:** the design's name, its six numbers three across, and a live
  "At this tilt" footer (tilt, lever, moment, and a line in words) in place of "How this design
  was modelled". The card is no taller than the model; on a phone the live readout comes
  right under the tilt.
- **The card holds no blank space:** an "In the water" gauge (the hull's height split at the waterline,
  freeboard and draft to scale) sits above the live footer, and beside the model the six numbers
  share any spare height.
- **A control shows only where it does something.** The payload slider where the simulator
  swept the payload (not Test Assemblies 9 and 10, simulated at one fixed mass), the ballast
  switch only on Assemblies v5 to v7, the designs with the stem. Whatever the card holds, its
  numbers take up the height, so it always ends level with the tilt control. Every slider shares the tilt slider's style, the
  name stays on one line, and beside the card the 3D view stretches, so no white space opens.
- **On a phone the header is clear over a dark hero too**, as on desktop; an open menu brings
  the bar back so its links keep their dark type.

- **The overview is no longer a lone table** (David found it weak): the line sits beside a dial of
  one day on the buoy (a tick for each of the 48 half-hourly wakes, an accent mark at each of
  the three send slots, from facts.md), and the specs become a sheet in four labelled columns
  (In the water, Radio, Sensing, Build). Two dead CSS rules were removed to keep the stylesheet
  inside its budget.
- **The dial, refined:** a watch face of 48 wake dots, haloed send marks, the outer ring drawn in from
  midnight to the time now in UTC (a pointer and then a hand read badly), every half minute); the dots light
  once round the clock on first view, never under reduced motion. No new CSS: it is drawn in
  currentColor with SVG attributes.

### 4.6 Step 4, as built: Science (2026-12-10)

Science is rebuilt as seven scenes in 561 words (budget 700), on the same parts as Buoy: dark
windows, figures drawn in `currentColor`, photographs as full scenes. It shows no buoy data
(ADR-0020 §9): every number is NOAA's method on illustrative values, or a published recording.

1. **Opening photograph.** A reef crowded with fish (Gabriel Barathieu, Ocean Image Bank) under
   the clear header, "Reading a reef from the surface", and one line naming the two signals.
2. **How heat becomes bleaching.** A window with two sliders (how far above the warmest normal
   month, for how many weeks) and the result beside them: degree heating weeks, NOAA's alert
   level as a coloured dot and its meaning, and a marker on a strip of the six alert tiers in
   NOAA's colours. The page renders the starting state (1.5 °C for 6 weeks, 9 °C-weeks, Alert
   Level 2), so it reads without JavaScript; `dhw.js` mirrors the builder's rules, and a test
   holds the two to one table. Below it: "Illustrative numbers on NOAA's method, not a reading
   from the water", and all six levels in a collapsed list.
3. **Bleached, not yet dead.** The bleaching photograph as a full scene, its scrim deepened
   because the white coral sits right under the type.
4. **A reef, in 14 bytes.** A still spectrogram of 20 seconds of the Sesoko reef, drawn from the
   committed recording by `scripts/render_site_spectrogram.py` in the site's colours, with the
   three bands the buoy measures marked over it, and the 14-byte summary in the window's footer.
   The audio does not play: the dataset's licence for public playback is still not in the repo
   (§5, question 5), so this is the plan's fallback. On a phone the image keeps a minimum height
   and crops time, never frequency, so the labels stay legible.
5. **The summary keeps the signal.** Three figures counted up from the committed validation
   results (38 one-minute recordings, 8 monthly sessions, r = 0.993 with the one boat clip set
   aside, as the validation doc reports) beside a scatter of the
   buoy's 14-byte NDSI against the full analysis, with the line where they would agree.
6. **What the data can't tell you yet.** Five limitations, one line each, then the two full
   methods and the references, collapsed.
7. **See it live:** the console and the Buoy page.

A taste pass the same day (David: "highest of standards"): the alert strip lights the current
tier and shades the rest, so it shows where the reef stands, not just a scale; the loose "All
alert levels" list under the window is gone (the slider reaches every level); the result sits
top-aligned with the sliders; the scatter gains axis titles; the three validation figures sit in
one row under the text and scatter, not two-plus-one beside them; and the references and the two
"full method" links join the limitations, so the page no longer ends on an orphaned block. Two
Science-only rules were folded into the shared `.subtle` style to pay for the highlight.

Scene 4 of the plan ("what stays on the buoy and what is sent") is folded into scene 4 here:
the window shows the sound, its footer what is sent. The old Science page's alert table, the
DHW figure and the feature rows are gone, and the CSS that only they (and other retired parts)
used was removed: feature rows, data tables, the sticky split, callouts, figure cards and a few
utilities. That keeps the stylesheet inside its 10 KB gzip budget, which it now meets exactly, so
the next step has to retire CSS before it adds any. The raw ceiling rises from
48 to 50 KB (the gzip budget, the one that costs the visitor, is unchanged). The window frame
moves to the shared components, so Buoy and Science draw it the same way.

### 4.7 Step 5, as built: About and Updates (2026-12-10)

**About** is four scenes in 302 words (budget 600), on the same parts as the other pages:

1. **Opening photograph.** A split shot at Misool, the surface above and a shallow reef flat
   below (Alex Mustard, Ocean Image Bank): "Built by three students, for the reef".
2. **Why.** The question the team took to three NOAA reef researchers, set as a quote, their
   answer in one line, and a short spec sheet (first mission, target cost, autonomy, depth, shore
   link, licence).
3. **The team.** The three cards, then the **three** faculty advisors in one row and the
   institution line. The old page named two advisors; the decision log has recorded Dr. Shoba
   Krishnan as the ECEN advisor since 2026-10-09 (replacing Dr. Hoeseok Yang), so the site was
   out of date, not in dispute.
4. **Roadmap.** The phase strip is drawn as a timeline on one time axis, in `currentColor` like
   the Buoy dial: done phases solid, the phase in progress in the accent, planned ones as
   outlines, and a "Today" mark across the bars, computed when the site is built. The windows
   are Linear's (they overlap where Linear's do) and a test holds them to
   `docs/planning/team-timeline.md`. Phase 2 is still in progress past its 6 December end,
   because its Linear project is; the timeline shows that rather than hiding it.

The side navigation About used (`docnav`, `doc-nav.js`) and the CSS only it, the old timeline rows
and the phase badges used are retired.

**Updates** (`/updates/`, ADR-0021 §4) is a calm list, newest first: each entry an image beside
its date, headline and at most 60 words, at most one a week, ruled apart. Four entries to start,
each a fact recorded in the Hub (the source is kept beside the entry in `pages/updates.py`):
108 of 108 readings received in the bench loss test (5 December), the buoy righting itself and the
housing moving to epoxy (6 November), the 14-byte sound summary (25 October), and the project's
start (14 August). Two use the project's own figures (the Test Assembly 10 render, a slice of the
spectrogram); two use image-bank photographs that do not show the buoy, credited on the Credits
page. Updates joins the header between Science and About.

**Home** gains the plan's scene 6: the three newest entries as tiles, each linking to its place on
the Updates page, between "Built for the nearshore" and the count to Hawaii.

**Science, corrected the same day:** the validation figure was Pearson r = 0.999, which the
validation doc notes is lifted by one boat-noise clip; the page now reports 0.993 with that clip
set aside (the scatter still shows it, and its caption names it), and "They agree" became "They
move together", since the summary is a trend indicator (ADR-0010).

CSS ends at 9.98 KB gzip, about 260 bytes under the budget: the retired About parts paid for the
Updates styles and the tiles.

**The phone menu, the same day** (David: the drop-down was outgrown; after SpaceX, Apple, Linear
and Cursor): a full-screen sheet on the page's ground under the bar, the links in the brand heading
type, left-aligned and ruled apart, arriving in a short stagger, the current page in the accent,
and the page behind held still. It is still the checkbox, with no JavaScript. The header drops its
blur while the sheet is open, because a `backdrop-filter` makes the header the containing block of
a fixed child and would trap the sheet inside the bar. Reduced motion leaves no movement. CSS
is 10.06 KB gzip after it.

**Fred on a phone, the same day** (David did not like it): the teal support bubble becomes a
frosted "Ask Fred" key that steps aside with the header while reading down the page and hides
behind the open menu. The floating card becomes a full-screen sheet rising from the bottom, as the
menu does, with the page behind held still and the notch and home bar respected. The starter
questions are full-width ruled rows. Two real bugs went with it: the 14 px field made iOS zoom
the page on focus (now 16 px), and opening Fred raised the keyboard over the greeting (focus now
goes to the sheet's close key on a phone). Desktop is unchanged.

**Then nothing floats at all** (David: the floating button was still an eyesore): on a phone
Fred's launcher is the header's own chat button, beside the burger and in its ink, as Apple and
Linear keep a second action in the bar. It turns white over a dark hero with the rest of the
header and returns with it on scroll up. The floating key, and the scroll padding that kept
focus clear of it, are removed. CSS is 10.09 KB gzip.

The chat icon is redrawn to the burger's geometry (David: it was out of proportion): a 2-unit
round-capped stroke on a 24-unit grid, a rounded bubble with a short tail, drawn at 24 px on a
phone in the burger's ink, so the two read as a pair. Desktop keeps it at 16 px beside "Fred".

**No scroll effects on a phone** (David: they made the site clunky; the menu's links arriving one
by one too). Below 640 px the site simply scrolls: no fade-ins, heading fills, wipes, lit steps,
hero parallax, pinned Buoy sequence (it rests apart with all four lines), count-ups or dial
sweep, and the header no longer hides on scroll down. It is the reduced-motion path, so every
resting state was already designed. All scroll-driven layers now share one block in
`theme/motion.py` behind `(prefers-reduced-motion:no-preference) and (min-width:640px)`, which
amends ADR-0021 §1 for phones; desktop keeps its motion. The phone menu fades in as one piece over
`--dur-2`, with the header's ground fading with it. CSS is 10.06 KB gzip.

**The menu under a scroll** (David: it broke when scrolling, showed in part and lagged). Two
causes. On hero pages the header's blur eased out over `--dur-3` when the menu opened, and a
`backdrop-filter` that is not `none` makes the header the containing block of a fixed child, so
for that quarter second the sheet was clipped to the 52 px bar and then jumped. And iOS Safari
scrolls the page through `overflow:hidden` on the root, so a swipe on the sheet dragged the page,
moved the toolbars and resized the sheet mid-gesture. Now a phone's bar has no blur at all (solid
once off a hero, still clear over one; also cheaper to repaint while scrolling), the bar is fixed
while the menu is open, the sheet does not pass a scroll on (`overscroll-behavior:contain`), and
`reveal.js` pins the body where it was and puts the page back on close. Checked on Home, Buoy
and About at 375 px: the sheet is full height from the first frame and the page returns to its
place. CSS is 10.08 KB gzip.

### 4.8 Home hero, taste pass (2026-12-11)

David asked for the hero to get the taste the other pages picked up. It already had the right
photograph, scrim and phone layout; what it lacked was the scenes' rhythm. Every scene on About,
Science and Buoy reads as eyebrow, title, one plain line; the hero read as eyebrow, title, a
second caps label, and never said what S.C.O.U.T. is. On a phone its eyebrow also wrapped to
leave "UNIVERSITY" alone on a line. Now the acronym's expansion is the eyebrow, and one line
under the title says it: "A low-cost buoy that watches the health of nearshore reefs, built by
students at Santa Clara University." The line is held to `38ch`, so at 1024 px it ends where the
coral starts, still on the measured shade. `.hero-expand` is retired. Checked at 375, 1024 and
1440 px; CSS is 9.81 KB gzip.

### 4.9 Home: a day on the buoy (2026-12-11)

David found the "What it measures" row generic: four line icons over a title and a sentence,
the pattern every template ships. Mocked alternatives, in order: callouts on the buoy render,
a photograph per signal, ruled type, cutting the section, a 24-hour chart and a large-type
statement. He chose the chart. It replaces both the signal cards and the "How it works" steps
with one section, "A day on the buoy": three rows on a shared 24-hour axis in UTC, a tick for
each sensor wake every 30 minutes, a mark for each 60 s audio clip at 00:00, 08:00 and 16:00,
and a dot for each 46-byte packet ten minutes later. Every mark is a scheduled event from
`facts.md` and `config.h`, never a reading, so ADR-0020 §9 holds; clips and packets are drawn
wider than their true length so they can be seen. Narrow, measured on the chart itself, each
label sits above its strip. The hover that dimmed the other rows was dropped to stay under the
CSS budget, along with three unused rules (`.narrow`, `.divider`, `.flush`). CSS is 10.0 KB gzip.

### 4.10 Home, taste pass on the rest (2026-12-11)

Three fixes after walking Home at 1440 and 375 px:

- **The figures no longer repeat the chart.** "46 B per reading" and "3 transmissions a day" sat
  directly above the day chart that draws both. They are replaced by "1+ yr unattended, the
  target" and "2 lithium D cells, no solar panel" (`facts.md`), so the band says how long the
  buoy lasts and on what.
- **One "See the buoy".** The chart's link repeated the hero's button; it is now "What a packet
  carries", to the Buoy page's packet section.
- **One ending.** The page closed on a centred count to Hawaii and then a left-set console band:
  two endings in two alignments. They are now one left-set section, the count first and the
  console below a rule.

### 4.11 About, taste pass (2026-12-11)

- **Discipline tags take the console's corner.** The CSEN, GENG and ECEN tags on the team cards
  were fully round pills; they now use `--radius-sm` and the tag's tighter padding, like the
  site's `code` chips (David: the pills "do not follow our design guidelines").
- **The roadmap is rebuilt on Home's strip chart** (David: "that schedule looks really really
  bad"). The first drawing set mono labels over loose capsules, with a today line broken at
  every row. Now each phase is a row: its name, then number, Linear window and state in words
  ("done", "now", "planned"), and its window as a square-ended bar on a shared month grid. Done
  bars are muted, the phase in progress is the accent, planned ones are the light hairline grey,
  and one accent line marks today through every row, dated under the axis. It spans the
  section's full width instead of a 30rem column. Home's chart and the roadmap share one helper
  (`components.chart_strip`) and one set of `chart-*` rules.
- **The affiliation line under the advisors is gone**; the hero already says Santa Clara and the
  capstone.
- **The feature card is retired.** `.card`, `.cards`, `.kicker`, `.hoverable`, `.card-glyph`,
  `components.feature_card` and the line-icon glyphs were drawn by no page once Home's signal
  row left; removing them paid for the roadmap. CSS is 9.98 KB gzip.
- **The current phase follows the calendar, not Linear's project state** (David, same day: "the
  current phase is the one we're on, the previous should be done"). Phase 2's window closed on
  6 December while Linear still had it in progress, so its bar stopped short of today. Now the
  phase in progress is the latest one whose window has started; every earlier phase is done and
  every later one planned (`about.phase_states`). On 11 December that is Phase 3, enclosure and
  waterproofing. A gap between windows keeps the last phase current; before kickoff nothing is
  in progress, and after 28 May 2027 everything is done.

### 4.12 Updates: ten more entries (2026-12-11)

David: the page is right, but it needs "significantly more updates". It grows from four entries
to fourteen, one for each week from mid-August to mid-November where the Hub records a real
milestone, each under 60 words and sourced in `pages/updates.py`: the sensor choice (and why not
dissolved oxygen), the stress tests, the leaking housing, the drop test, the buoy that would
have floated upside down, battery-only power, the single printed float, the first power-up, the
first turbidity readings and the first full bench run. Weeks with nothing public (38, 48, 50)
are skipped, and a business-strategy item was left out. Images are S.C.O.U.T.'s own figures
where one fits (four renders cropped from the 18-iteration grid, the August stress plot, two of
John's drawings set white on black) and three more Ocean Image Bank photographs already held in
`assets/photos/`, credited on the Credits page. The list is now sorted by date in code, so an
entry can be added anywhere.

The jump from "One printed float" (14 October, the mushroom render) to the 6 November entry
(the Test Assembly 10 render) read as an unexplained redesign (David). What happened between was
missing: the redesign was printed in two shapes, the mushroom and a straight-sided float; in salt
water the straight one matched the model and the mushroom rode high and was set aside (RR-21);
the straight one then righted itself (RR-29). The 14 October entry now names both shapes, and the
6 November entry, retitled "Two floats in the water, one kept", tells the comparison over a
render of the mushroom beside Test Assembly 10. It does not claim Test Assembly 10 descends from
the tested float, only that every later design keeps straight sides, which the renders show.

### 4.13 Science, taste pass (2026-12-11)

Science already followed the scene pattern (photo hero, the heat-stress window, the bleaching
scene, the 14-byte window, the check against the full analysis, the limitations). Its last
defaults are fixed:

- **References and Buoy's two "more" panels are labelled disclosures**, not the browser's
  triangle: the summary is the site's mono label ("References · 6") with a + that becomes a −
  when open, and it reaches the touch size on a coarse pointer. One `.how-details` rule serves
  all three.
- **The two "full method" links sit in one row with arrows**, as every other text link on the
  site does, and "The results, clip by clip" gains its arrow.
- **The scatter's caption is left-set**, the only centred body text the page had.
- **The arrow icon is defined once** (`assets.ARROW`), not copied into each page.
- **The 6-column "bento" grid is retired.** Its only use was Home's console row, now a flex
  row; that paid for the disclosure rules and removed one breakpoint.

## 5. Decisions (David, 2026-12-10)

| # | Question | Answer | Recorded |
|---|---|---|---|
| 1 | Allow muted looping video and scroll-scrubbed sequences? | Yes, amend ADR-0020 | ADR-0021 §1 |
| 2 | Allow full-bleed dark photo scenes inside the white site? | Yes | ADR-0021 §2 |
| 3 | Word budgets, with cut text moving to the GitHub docs? | Yes | ADR-0021 §3 |
| 4 | A dated log page? | Yes, but tasteful and general: about the project and platform, not one buoy | ADR-0021 §4 (named Updates †) |
| 5 | Play a clip of the Sesoko reef recordings? | **Open.** David asked what the clip would be for; the scene is described in §3.2 (Science, scene 2). It also needs the dataset's licence, which is not in the repo | — |
| 6 | Who takes bench photographs? | None exist yet; use image banks (Unsplash, Ocean Image Bank) for now | ADR-0021 §5 |
| 7 | Rename Technology? | **Buoy**, and the URL changes to match (`/buoy/`) | ADR-0021 §6 |

† Proposed while writing ADR-0021; confirmed in this PR's review.

## 6. References

Measured 2026-12-10 in Chrome at 1568 × 784: [spacex.com](https://www.spacex.com),
[spacex.com Starship](https://www.spacex.com/vehicles/starship/),
[linear.app](https://linear.app/homepage), [cursor.com](https://cursor.com),
[rogo.com](https://rogo.com), [sofarocean.com](https://www.sofarocean.com),
[saildrone.com](https://www.saildrone.com). Contract:
[ADR-0020](../decisions/0020-public-site-design-contract.md). Previous pass:
[site design audit](site-design-audit-2026-12-09.md).
