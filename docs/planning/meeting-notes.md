# Team Meeting Notes

> **Summary** — Running notes from team design meetings, beginning with the 2026-05-08 component brainstorm.
>
> **Source document** — `Meeting Notes_.docx`

---

**Attendees** — John Myrdal · Isabella Rodriguez · David Chousal Cantu

---

**5/8/2026**

**Brainstorming and First Steps:**

## STATIONARY NEARSHORE DATA COLLECTING BUOY COMPONENTS

### Hardware

- Thermistor

- Oxygen Level Sensor

- Hydrophone/Sonar?

- Accelorometer/IMU

- CPU

- Long Distance Radio

### Power Generation & Management

> A battery alone won't last long if we are doing signal processing or long-distance transmission.

- **Solar Panels & Mounts:** Flexible or rigid panels are standard. We’ll need a **Solar Charge Controller (MPPT)** to efficiently charge the battery.

- **Power Management System (PMS):** A dedicated board to handle "sleep cycles." We want the CPU to wake up, sample, transmit, and go back to sleep to save power.

- **Real-Time Clock (RTC):** If our CPU is in deep sleep, we need an ultra-low-power RTC to "wake" the system for scheduled data dumps.

### Software

- Off-board data center / database for data analysis

- Signal processing software (Continuously transmitting or periodic data dump? Look into energy/computing costs)

- Data processing software - Traditional or neural network.

### Software & Data Strategy

- **On-board Logging (SD Card):** Always have a "black box" backup. If the radio fails, we want the data saved locally for when the buoy is recovered

- **Watchdog Timer (WDT):** A hardware or software "dead man's switch." If our code freezes due to a bug, the WDT will force a hard reboot.

- **State of Health (SoH) Telemetry:** Don't just send oxygen levels; send battery voltage, internal temperature, and humidity. This tells us if our buoy is "dying" before it actually does.

### Communications & Navigation

- **LoRa** technology provides reliable, low-power ship-to-shore communication over seawater, bypassing the need for cellular or satellite coverage. *(Correction, 2026-08-14: the "15–20+ km" figure noted here was optimistic. The RFM95 does ~2 km line-of-sight with a tuned antenna per the Adafruit range FAQ; real over-saltwater range is expected to be lower and will be measured in Phase 4.)*

### Marine Safety & Legal Requirements

> To prevent our buoy from being a "hazard to navigation" (and to stop ships from potentially hitting it), we need specific hardware:

- **Navigation Light:** A yellow flashing LED (required by Coast Guard/IALA regulations for "Special Marks").

- **Radar Reflector:** A passive metal shape that makes our buoy visible on a ship’s radar.

- **AIS (Automatic Identification System):** A transponder that broadcasts its position to nearby ships (highly recommended for high-traffic areas).

### Structure 

- Floatation device

- Electronic hardware & transmitter housing

- Sensor housing

- Ballast

- Anchor/subsea securing system

### Structural Durability & Maintenance

> The ocean is a "universal solvent." We need to protect the buoy from the elements.

- **Biofouling Protection:** Sensors (especially the O2 sensor) will be covered in algae within weeks. Look into **copper mesh** or **mechanical wipers** for the sensor faces.

- **Sacrificial Anodes:** Zinc or aluminum blocks bolted to the metal frame to prevent "Galvanic Corrosion" from eating our structural components.

- **Desiccant Packs:** Even a "sealed" housing will have humidity. Use silica gel packets inside to prevent condensation on our electronics.

- **Mooring Hardware:** We listed "Anchor," but let’s not forget **swivels** (to prevent the rope from tangling as the buoy spins) and **shackles** with seizing wire.

---

## 2026-08-17 — SCOUT Weekly

**Attendees:** David Chousal Cantu (CSEN) · John Ryan Myrdal (GENG) · Navid Shaghaghi (advisor)
**Absent:** Isabella Rodriguez (ECEN) — the three open Phase 0 hardware decisions were not
taken as a result.

### Decisions

| Decision | Record |
|---|---|
| **V1 sensing payload closed** — temperature, turbidity, hydrophone. **Dissolved oxygen excluded**: NOAA has largely stopped using it for reef monitoring because a point reading is too locally sensitive to represent reef-wide health. Returns only as a stretch, via the lab's existing infrared DO sensor | [ADR-0005](../decisions/0005-v1-sensing-payload.md), [SCO-11](https://linear.app/scout1/issue/SCO-11) |
| **Two temperature measurements** — external waterproof probe for water; a separate cheap internal temp + humidity sensor for State of Health, where a humidity rise in a sealed bay means a leak | [SCO-60](https://linear.app/scout1/issue/SCO-60) |
| **Flotation = wedge system + expanding foam**, bolted and epoxied to a central chassis. Mechanical interlocks were prototyped and dropped for bolting. FEA minimum safety factor **25** against a threshold of 4 | [SCO-48](https://linear.app/scout1/issue/SCO-48) |
| **Wiring moves to modular snap connectors** — each module mates as it stacks; cables remain only where something leaves the chassis | [SCO-61](https://linear.app/scout1/issue/SCO-61) |
| **The chat assistant will be renamed** — "Fred" came from a British colonial-army scout. Replacement to honour a coral-reef scientist or reef-bioacoustics pioneer | [SCO-65](https://linear.app/scout1/issue/SCO-65) |

### Reported

- **Electronics housing printed and sealed** — O-ring seal held a water test with no ingress.
  Bay opens via six heat-set screws, under a minute.
- **Housing diameter already fits every component except possibly the battery**; height is
  deliberately dynamic. **The battery and solar panel — not the PCB — set the lower bound on
  volume**, so those are the blocking dimensions from ECE.
- Hurricane on the Hawaii side took out power and internet; John worked offline through it.

### Raised

- **GPS and lid-open tamper detection** for a buoy left unattended for a year — a tamper event
  probably needs an out-of-band transmission rather than waiting for the daily packet
  ([SCO-62](https://linear.app/scout1/issue/SCO-62)).
- **Acoustic tamper/impact detection** using the hydrophone already on board — deferred, since
  a lid switch answers the same question for pennies, but boat-strike detection has no cheap
  equivalent ([SCO-67](https://linear.app/scout1/issue/SCO-67)).
- **Large lab 3D printer is offline** after a power-supply swap. It is the only machine that
  can print full-scale sections ([SCO-63](https://linear.app/scout1/issue/SCO-63)).
- **Build material still open** — PETG vs ABS vs ASA, with SLA and nylon worth comparing.
  Agreed to print one sample per material ([SCO-64](https://linear.app/scout1/issue/SCO-64)).

### Flagged — unresolved

**The printed O-ring result conflicts with the recorded decision.** [SCO-55](https://linear.app/scout1/issue/SCO-55)
was closed the same day with *"O-rings will be purchased off-the-shelf… printed parts are
porous along layer lines."* John's printed ring then held a water test. He qualified it
himself — *"I clamped it really hard, though"* — and the test was not the qualifying one: the
decision rests on a **5 m water-equivalent pressure test** and long-duration compression set,
neither of which a static ambient immersion exercises. Recorded rather than reconciled; needs
a two-minute call next week.

### Next steps

| Action | Owner |
|---|---|
| **Battery + solar panel dimensions, then board envelope** — the blocking inputs for housing geometry | Isabella |
| Three open Phase 0 decisions: charging path, hydrophone part number (due Aug 28) | Isabella |
| Diagnose the large lab printer; document bed sizes across all available machines | John Ryan |
| Add mechanical and systems tasks to Linear as they come up | John Ryan |
| Website design pass; hardware testing blocked until back on campus | David |

---

## 2026-08-24 — SCOUT Weekly

**Attendees:** John Ryan Myrdal (GENG) · David Chousal Cantu (CSEN) · Isabella Rodriguez (ECEN)
· Navid Shaghaghi (advisor)

Raw transcript's speaker labels were an anonymized "Me"/"Them" throughout (Granola/Zoom
diarization gap, not a name issue on our end) — attribution below is inferred from content and
should be corrected if wrong.

### Decisions

- **Staged sensor power control**: V1 ships with sensors always-on (simplest path to a working
  end-to-end system); per-sensor transistor switching is a deliberate **V2** step, not a blocker
  for initial bring-up. Isabella and David agreed explicitly ("the switch is like V2" / "yeah, I
  agree") ([SCO-87](https://linear.app/scout1/issue/SCO-87)).
- **Buy, don't build, for now**: Rev A bring-up uses an off-the-shelf Feather M0, not a custom
  board — reaffirms [ADR-0001](../decisions/0001-mcu-and-radio-selection.md), doesn't change it.
  A custom board remains a possible future-phase goal, explicitly not now.
- **Team intends to form an LLC** around SCOUT for IP protection, independent of whether
  anything commercial ever comes of it — protects the IP even once the capstone report is
  public via the school library. Strong verbal agreement ("I think we should do it, definitely");
  John will send state-comparison info and handle incorporation
  ([SCO-90](https://linear.app/scout1/issue/SCO-90)). **Not yet executed** — no state chosen, no
  paperwork filed.

### Reported

- **Isabella — Rev A schematic**: KiCad schematic done for the Feather M0, battery, and the two
  currently-schematic'd sensors (DS18B20 temperature, SEN0189 turbidity) — reviewed against
  datasheets, not yet physically tested. Deliberately left out the solar panel and hydrophone
  (both still open — power budget and part choice, respectively). Changed the battery/charging
  approach from what the EDD originally specified, matching the LiPo + external bq25185 charger
  path already documented in [ADR-0002's counterpart PR](https://github.com/David-Chousal/S.C.O.U.T./pull/102).
- **Isabella/David — base station**: still deciding the shore-station node architecture — open
  question is whether it needs concurrent LoRa+WiFi (would need an ESP32-S3 class part) or can
  do it sequentially (M0 + a separate WiFi module is enough)
  ([SCO-86](https://linear.app/scout1/issue/SCO-86)).
- **John — mass/buoyancy model**: confirmed live on the call that the printed shell alone (not
  counting foam) already exceeds the buoyancy needed — matches the
  [2026-08-24 weigh-in work](../hub/design-notes.md) landing the same day. Plan is to shrink the
  floatation design rather than keep the current oversized margin
  ([SCO-48](https://linear.app/scout1/issue/SCO-48) comment).
- **John — waterproofing tests**: reported the same two bench tests written up in
  [`mechanical/test/waterproofing-submersion-test-2026-08-24.md`](../../mechanical/test/waterproofing-submersion-test-2026-08-24.md) —
  electronics housing water-resistant, not waterproof (expected); sensor pod passed with "a
  really horrible" printed O-ring. Isabella/Navid asked the right follow-up — *at what
  pressure?* — this was an ambient bench test, not a pressure test. John committed to a pool
  drop test (targeting the ~5 m equivalent) before returning to campus.
- **John — CAD**: building a tentative electronics mounting plate to size required housing
  volume, pending Isabella's confirmed component list (battery + boards) — Isabella asked to
  verify that list directly with her rather than trust an AI-summarized version, citing past
  incorrect merges ([SCO-70](https://linear.app/scout1/issue/SCO-70) comment). Also mentioned
  switching primary CAD modeling work to **Fusion 360** ("because it's just better") — not yet
  reconciled against [`mechanical/cad/README.md`](../../mechanical/cad/README.md)'s stated single
  shared Onshape document as the native source; flagged in `facts.md`, not resolved here.
  Getting a third 3D printer; may print the full chassis as a single large print.

### Raised

- **Base-station architecture** — see Reported above; genuinely undecided, not just unstated
  ([SCO-86](https://linear.app/scout1/issue/SCO-86)).
- **CAD native-source tool** — Onshape (documented) vs. Fusion 360 (what John described using
  live on the call) — not reconciled.
- **Funding mechanics** — confirmed workable: buy through Navid's lab now (parts become lab
  property until reimbursed), re-request once official Senior Design funding opens. Depends on
  Navid's lab absorbing the interim cost.

### Flagged — unresolved

**The printed-O-ring-vs-SCO-55-decision tension from the 2026-08-17 meeting is still open —
two weeks running.** That entry flagged a printed O-ring passing a water test against the
recorded off-the-shelf-only decision and said it "needs a two-minute call next week." That call
didn't happen; instead, John ran a related (not the same) bench test this week, again with
printed O-rings, again for practical reasons (speed, not a deliberate comparison — see
[`facts.md`](../hub/facts.md#mechanical--deployment)). The underlying question — does the
off-the-shelf-O-ring decision hold up, or should it be revisited given two now-passing printed
O-ring results — still hasn't gotten its own conversation.

### Next steps

| Action | Owner |
|---|---|
| Assemble Rev A bring-up order cart (M0, sensors, wiring), share total cost | Isabella |
| Order Rev A parts through lab funding | Isabella ([SCO-88](https://linear.app/scout1/issue/SCO-88)) |
| Continue base-station architecture research (S3 vs M0+M0+WiFi) | David |
| Confirm exact component list (battery, boards) with John directly | Isabella |
| Build electronics mounting plate once component list confirmed | John Ryan |
| Pressure-test the sensor housing (pool drop, ~5 m target) before returning to campus | John Ryan |
| McMaster order for heat-set inserts/fasteners — check campus garage stock first | John Ryan ([SCO-89](https://linear.app/scout1/issue/SCO-89)) |
| Have the still-open printed-O-ring vs. SCO-55 conversation — second week flagged | Team |
| Reconcile CAD native-source documentation (Onshape vs. Fusion 360) | John Ryan |
| Talk to advisor (Maria, per John's referral) about overall project guidance | Isabella |
| Send LLC state-comparison info to the team | John Ryan ([SCO-90](https://linear.app/scout1/issue/SCO-90)) |

---

## 2026-08-31 — SCOUT Weekly

**Attendees:** John Ryan Myrdal (GENG) · David Chousal Cantu (CSEN) · Navid Shaghaghi (advisor)

**Absent:** Isabella Rodriguez (ECEN) — her open hardware decisions were the meeting's main
unblocked-work topic, discussed without her.

Raw transcript's speaker labels were an anonymized "Me"/"Them" throughout (Granola/Zoom
diarization gap) — attribution below is inferred from content and should be corrected if wrong.

### Decisions

- **Meeting cadence**: next week (Labor Day) skipped; team reconvenes **2026-09-14**. That is
  the last meeting before the quarter starts, and is meant to set the standing meeting schedule
  and finalize what John Ryan brings to campus. The two-week gap was chosen deliberately to give
  Isabella time to make her hardware decisions and get parts ordered and tested.
- **Patent the system as a whole**, not individual components. David's market research had
  concluded there was little patent potential; Navid reframed it — the filing target is the
  integrated system ("nobody else has made a floating buoy that monitors coral… you just need
  one thing that's different"), not any subsystem
  ([SCO-95](https://linear.app/scout1/issue/SCO-95)).
- **Not pursuing defense/military applications.** The hydrophone capability was noted as
  attractive to that market and the team explicitly declined the angle ("we'll leave that to
  you"). Recorded because it constrains the commercialization path, not because anything was
  built differently.
- **Business model direction**: a public **paid** API for raw data access, plus a dashboard
  aggregating all deployed buoys. "Public" here means anyone can buy access, not free. LLC and
  IP to be established before next summer, ahead of applying to the BBA startup program.
- **Anchor plan reaffirmed**: tie to pre-existing piles; do not drill into the sea floor
  ([ADR-0004](../decisions/0004-reef-safe-anchoring-and-mooring.md) holds).

### Reported

- **John Ryan — mechanical design essentially complete.** A full-panel FEA run covered every
  critical force scenario the team could construct, including anchor strike, whale impact, and
  low-probability twist cases. Headline result: **the metal shackle fails before the buoy
  does** — the structure is significantly overbuilt. Flotation foam is polyurethane-based and
  fully waterproof; expectation is it absorbs a projectile rather than allowing a clean
  puncture, though that is unverified
  ([SCO-73](https://linear.app/scout1/issue/SCO-73), [SCO-71](https://linear.app/scout1/issue/SCO-71)).
- **John Ryan — turbidity pod housing redesigned from scratch** after the earlier leak, using
  industrial marine standards throughout. Now standardized to O-ring sizes with a proper static
  face seal, and engraved with team initials, "SCOUT", "Electronics Housing", and the rated
  depth. Seal quality by eye is good; **face groove depth is not yet confirmed** and the O-ring
  squeeze still needs to be validated into the 15–30% window
  ([SCO-91](https://linear.app/scout1/issue/SCO-91)).
- **John Ryan — printing and travel plan**: flotation wedges printed before travel and carried
  in luggage; bamboo printer staying home, large filament supply travelling instead. The chassis
  is a single ~35-hour print he may run on an industrial printer at work over Labor Day — if it
  succeeds, buoy assembly drops to roughly ten minutes
  ([SCO-93](https://linear.app/scout1/issue/SCO-93)). STEP files can be sent to David to print
  locally if extra capacity is needed. **Target: hardware assembled and buoy ready by October.**
- **David — software track functionally complete for Phase 1 and now parts-limited.** Analytics
  and pipeline work is done and tested against dummy data; firmware drivers
  ([SCO-25](https://linear.app/scout1/issue/SCO-25)) and the real LoRa receiver
  ([SCO-24](https://linear.app/scout1/issue/SCO-24)) are written and waiting on hardware. Only
  two open items are not hardware-blocked: measurement units
  ([SCO-13](https://linear.app/scout1/issue/SCO-13)) and the "Fred" rename
  ([SCO-65](https://linear.app/scout1/issue/SCO-65)).
- **Navid — senior design lab expectations**: the lab runs as weekly milestones (hazards form,
  budget, writing sections). An Overleaf LaTeX template will be shared with the three team
  members, Navid, and the lab TA. Writing starts early and sections will evolve — the point is
  to force steady progress rather than a final-week scramble. John Ryan will handle GE-specific
  extras such as lifecycle analysis. Consensus that the team is significantly ahead of a typical
  senior design team at this stage.

### Raised

- **Corrosion strategy** — Navid raised that salt will attack every exposed fastener over a
  year-long deployment; worst case the buoy has to be drilled apart to service it. Agreed
  approach: all-stainless hardware, plus an epoxy / polyurethane / silicone plug poured over
  exposed bolt heads, with 3D-printed containment walls to hold the pour. Dig out the plug to
  service. Purpose is **salt exclusion**, explicitly not biofouling
  ([SCO-92](https://linear.app/scout1/issue/SCO-92)).
- **Threaded-insert technique** — Navid suggested pausing the print, dropping the insert in, and
  resuming, so the plastic encloses the insert rather than being remelted around it. Avoids the
  off-axis heat-set failure mode; he has lab samples to show. John Ryan interested but wary
  ([SCO-94](https://linear.app/scout1/issue/SCO-94)).
- **LoRa range and the candidate test site** — the ~2 km line-of-sight figure is spec, not
  measured ([SCO-14](https://linear.app/scout1/issue/SCO-14)). A likely test site is well off
  shore; John Ryan took the action to measure the actual distance
  ([SCO-96](https://linear.app/scout1/issue/SCO-96)). Fallback if out of range: **hop the signal
  through a large pre-existing buoy already moored on-site**, which conveniently also solves
  mooring at that site. Failing that, more onboard memory and physical retrieval.
- **Sharp-impact and projectile cases were not modelled** in the FEA panel. Worth computing the
  puncture threshold as a report statistic ([SCO-71](https://linear.app/scout1/issue/SCO-71)).
- **Hawaii deployment timing** confirmed as **spring break**, matching Phase 6.

### Flagged — unresolved

**The biofouling mitigation decision appears to have been reversed, and the reversal has not
been ratified.** [SCO-15](https://linear.app/scout1/issue/SCO-15) is `Done` and
[`status.md`](../hub/status.md) records the outcome as the **Sea Hawk Smart Solution
antifouling coating**, chosen 2026-08-18. On this call the team reached the opposite position:
anti-barnacle paint ruled out, because a coating effective enough to stop growth would harm the
reef — "if it's super resistant, it's going to kill the reef, which is super counterproductive."
The stated preference is now to let natural growth occur, with John Ryan citing prior work on
3D-printed surfaces that actively attract coral growth and interest in making the buoy part of
the reef ecosystem.

Three readings are possible and nobody picked one: the coating decision stands and this was
informal musing; the decision is genuinely reversed and needs a decision-log row plus
corrections to `status.md`; or both hold at different scopes (coating on sensor optics, natural
growth on the hull). **The coating is on the purchase list, so this should not sit.** Flagged on
[SCO-15](https://linear.app/scout1/issue/SCO-15) rather than silently reconciled.

> **Resolved 2026-09-08** (John): the coating decision stands — first reading. Stay with an
> antifouling coating, do not revert to natural growth. Recorded in
> [decision-log.md](../hub/decision-log.md) and [facts.md](../hub/facts.md#mechanical--deployment).

**Phase 0's end date drifted without a decision.** David noticed the Linear project now runs to
2026-09-20 rather than Sep 4 and asked John Ryan directly whether he had extended it; John Ryan
said it was unintentional and he had not touched the phase dates. Nobody chose the new date. It
was shrugged off on the call ("we're still at phase zero anyway") but it means the mirrored
correction in [PR #116](https://github.com/David-Chousal/S.C.O.U.T./pull/116) is codifying an
accident — resetting Linear back to Sep 4 is equally defensible. Also note Sep 20 now overlaps
Phase 1, which starts Sep 7.

**The printed-O-ring vs. [SCO-55](https://linear.app/scout1/issue/SCO-55) tension has aged out
rather than been resolved.** Flagged in both the 2026-08-17 and 2026-08-24 entries as needing a
short call that never happened. The housing has since been remodelled around off-the-shelf
O-ring sizes ([SCO-91](https://linear.app/scout1/issue/SCO-91)), which arguably settles it in
practice — but no one said so explicitly, and the record still shows an open question.

### Next steps

| Action | Owner |
|---|---|
| Communicate the two-week window to Isabella over chat — decisions + parts list needed | David · Navid |
| Deliver the final electronics component list and dimensions by 2026-09-14 | Isabella ([SCO-70](https://linear.app/scout1/issue/SCO-70)) |
| Close the open hardware decisions — charging path, hydrophone part, base-station node | Isabella ([SCO-10](https://linear.app/scout1/issue/SCO-10), [SCO-8](https://linear.app/scout1/issue/SCO-8), [SCO-86](https://linear.app/scout1/issue/SCO-86)) |
| Buy Rev A parts against lab funding once the list arrives | Navid ([SCO-88](https://linear.app/scout1/issue/SCO-88)) |
| Attempt the chassis print on the work industrial printer over Labor Day | John Ryan ([SCO-93](https://linear.app/scout1/issue/SCO-93)) |
| Confirm or replace the "Fred" name before the next meeting | John Ryan ([SCO-65](https://linear.app/scout1/issue/SCO-65)) |
| Decide on-board measurement units | David ([SCO-13](https://linear.app/scout1/issue/SCO-13)) |
| Confirm face groove depth and validate O-ring squeeze on the remodelled housing | John Ryan ([SCO-91](https://linear.app/scout1/issue/SCO-91)) |
| Measure shore-to-site distance for the candidate Hawaii test location | John Ryan ([SCO-96](https://linear.app/scout1/issue/SCO-96)) |
| ~~Resolve the biofouling coating reversal — ratify or revert~~ ✅ 2026-09-08: coating stands, no revert | Team ([SCO-15](https://linear.app/scout1/issue/SCO-15)) |
| Settle whether Phase 0 ends Sep 4 or Sep 20 | Team ([PR #116](https://github.com/David-Chousal/S.C.O.U.T./pull/116)) |

---

## 2026-09-24 — SCOUT Weekly (in the lab, with Navid)

**Attendees:** John Ryan Myrdal (GENG) · Isabella Rodriguez (ECEN) · David Chousal Cantu (CSEN)
· Navid Shaghaghi (advisor)

Granola listed only David as a participant — an in-person capture artifact, not the real
attendance. Speaker labels were the usual anonymized "Me"/"Them", so attribution below is
inferred from content and should be corrected if wrong.

### Decisions

- **Base-station MCU changes from the Feather M0 to a Feather S3 (ESP32-based), with a separate
  LoRa module.** This resolves [SCO-86](https://linear.app/scout1/issue/SCO-86), which had been
  open since 2026-08-24. Navid's reasoning, from hitting the same wall on another project: the
  M0 is Arduino-based and therefore **single-threaded**, so it cannot listen to LoRa and Wi-Fi
  at the same time — it "goes deaf on every API call." The S3 carries FreeRTOS and is
  multi-threaded. It is also **cheaper (~\$20 vs ~\$30)** precisely because it ships without a
  LoRa radio, so a separate LoRa module is added.
  **The Scout buoys are unchanged and stay on the Feather M0** — single-threaded is fine for a
  sense-log-transmit duty cycle with no concurrent link.
- **"Fred" is kept as the chat assistant's name**, closing
  [SCO-65](https://linear.app/scout1/issue/SCO-65). The original objection was the namesake
  (Frederick Russell Burnham, a colonial-era scout). The team's conclusion: the name does not
  need a namesake at all — *"at the end of the day it doesn't have to have a sort of grand
  meaning to it. Fred is just funny."* The rename is off the table, not deferred.
- **Parts for the Scout and the shore station are ordered together, as one order.** The staged
  Rev A bring-up order ([SCO-88](https://linear.app/scout1/issue/SCO-88)) is **cancelled** and
  replaced by a single order for a complete first prototype. Reason: the Scout cannot be tested
  without the shore station, because the buoy is transmit-only and there is no cloud path — with
  only one end built, no data is ever received. Isabella: *"I already missed one deadline"* on
  the staged approach.
- **Starlink is explicitly rejected** as a backhaul option, raised as a joke and then recorded
  deliberately. The principle: the system must not depend on any single commercial technology,
  and there is a surveillance/privacy dimension worth stating. Navid flagged this as belonging
  in the report's **social implications** section, not just the design rationale.
- **Weekly team meeting moves to Fridays 18:00–18:30**, extending to 19:00 when Sammy (a former
  SCU mechanical engineer, now in biotech) is there and can be consulted. Chosen partly because
  it sits far from the Tuesday advisor meetings, keeping the two conversations separate.
- **Cable glands are sourced, not purchased.** Navid produced a bag of 100–200 in the lab with
  multiple sizes available in the drawer. This closes what David called *"one of my high
  priority"* items and removes a purchase from the BOM — at \$4–6 each outside bulk, a
  non-trivial saving.
- **Sleep/wake scheduling will reuse Navid's existing protocol** from the lab's other deployed
  projects rather than being written from scratch.

### Reported

- **John Ryan — printing.** A print failed on bed adhesion (*"it's just not sticking to the
  plate"*); fix is blue painter's tape plus a glue stick. Strategy agreed: **start printing the
  parts that will not change** — chassis, electronics housing, top — and hold the circuit
  housing until electronics are final, since it may need resizing. With printer usage optimized
  the estimate is **one full system per week**.
- **John Ryan — Prusa XL access.** The garage holds a Prusa XL large enough to print the whole
  buoy in one piece, but it is in a restricted section needing a grad student to open it (JP or
  Mac were named). Worth chasing: it collapses a multi-part assembly into a single print.
- **John Ryan — sensor pod.** The dry chamber has been grown to **52 mm**; the export to the
  repo is outstanding.
- **John Ryan — electronics housing.** The first print's face-seal clamp showed **O-ring
  tolerance issues**. Sequence agreed: buy O-rings first (Home Depot), verify the fit, *then*
  reprint — not reprint blind.
- **Isabella — electronics finalization.** Rather than ordering parts piecemeal, she is taking
  the whole design to **Shoba** next week for a full review (hydrophone, power system, solar
  efficiency), with **Dr. Yang** after. A calendar invite goes out as optional for the team.
- **David — budget.** The senior design budget is due next week, roughly **\$500 per person**
  approved. Approach agreed: submit high, with buffer and backup components (spare boards)
  included, since the ceiling is approved rather than itemized.
- **Navid — dashboard.** Catherine has built an agricultural IoT dashboard (React.js front end,
  SQL back end) that is largely done and worth borrowing from; there is also a Flutter/Dart repo
  in the lab's GitHub org, readable if you know Java.
- **Permitting — Dr. Bartley replied.** The team must **handle its own permitting** for the
  Hawaii deployment. This answers [SCO-99](https://linear.app/scout1/issue/SCO-99) in the
  direction that costs the most: the site is not covered by an existing authorization the team
  can join, so the DLNR/DAR, DLNR/OCCL and USACE tracks are all live.

### Raised

- **How many complete units?** Consensus: **two** — enough to demonstrate that two buoys talk to
  one base station, not just that one works. Ambition beyond that: build extras, and **leave some
  deployed in Hawaii** over spring break rather than carrying them home.
- **A smaller reef-specific variant.** The current buoy is deliberately oversized to carry extra
  payload — that is the "Scout" premise, a platform rather than a single-purpose instrument. A
  stripped-down reef-only version with less flotation is possible as a second configuration.
- **Per-unit naming.** Each Scout gets its own name, the way ships do — Star Trek ships were
  floated. Not decided, and distinct from the (now closed) chat-assistant naming question.
- **Thursday 11:00 hardware meeting** — open invite to sit in. Same chassis, different
  application, and that team is restarting its base station off the back of this same S3
  discovery.
- **After-21:00 lab access** requires a permission form submitted in advance; card access is
  disabled otherwise.

### Flagged — unresolved

**The Shoba review could reopen decisions the project has already built on.** Isabella was
direct about the risk — *"I am shaking in my boots a little bit for her to just be like, wait,
we're gonna start over"* — and about her intended framing: half the project already depends on
the parts chosen, so the ask is **efficiency help on the solar/power path**, not a blank-sheet
redesign. The team's own position, stated on the call, is that the **microcontroller should stay
the same** and that a marginally better part is not a reason to change a spec everything else
was built around.

This is worth watching rather than resolving now: if the review does move a settled part, it
lands against `facts.md` and ADR-0001, and the reasoning needs recording either way.

**Whether the budget can be spent on items not explicitly listed** was asked and answered only
approximately (*"I think it's like a request to a certain system"*). Worth confirming in lab
before the submission, since the answer shapes how much detail the submitted list needs.

### Next steps

| Action | Owner |
|---|---|
| Take the full electronics design to Shoba; Dr. Yang after | Isabella |
| Order everything for one complete Scout **and** shore station, in one order | Isabella |
| Submit the senior design budget (high, with buffer and spares) | David |
| Start permitting — DAR, OCCL, USACE — now that Dr. Bartley confirmed it is on us | John Ryan |
| Print the parts that will not change; hold the circuit housing | John Ryan |
| Get grad-student access to the Prusa XL in the garage | John Ryan |
| Export the 52 mm sensor-pod dry chamber to the repo | John Ryan |
| Buy O-rings, verify the face-seal clamp fit, then reprint | John Ryan |
| Engrave the FCC ID label on the top lid beside the SCOUT marking | John Ryan ([SCO-103](https://linear.app/scout1/issue/SCO-103)) |
| Add context to the corrosion strategy and push the docs | John Ryan ([SCO-92](https://linear.app/scout1/issue/SCO-92)) |
| Reslice the lean V5 wedge bottom and propagate the new mass | John Ryan |
| Talk to Catherine about the dashboard before building one | David |
| Confirm whether budget money can buy unlisted items | David |

---

## 2026-09-30 — First joint advisor meeting (GENG + ECEN)

**Attendees:** John Ryan Myrdal (GENG) · Isabella Rodriguez (ECEN) · Jes Kuczenski (advisor) ·
Hoeseok Yang (ECEN advisor). David was absent (class conflict).

Granola listed only John as a participant, and its action-item list attributed Isabella's
electronics items to John. Attribution below is corrected from the transcript. Speaker labels
were not reliable, so which advisor said what is inferred from content. John confirmed
(2026-10-01) that the mechanical, cost and testing points below came from **Jes Kuczenski**.
Granola's summary also says the structure is "PLA". The build material is **PETG**
(decision 2026-09-08), and nobody in the transcript names a material.

### Decisions

- **This joint meeting replaces the tentative Tuesday advisor slot.** It is now the one weekly
  meeting with both advisors. The department manager is arranging a standing room. The Friday
  meeting with Navid is unchanged.

### Reported

- **Isabella — power.** She met Shoba and Dr. Wolfe that morning. Their first step: get the
  sensors and measure peak and active current per state, then build the power budget. Both
  suggested solar **may not be needed**: a multi-year primary lithium cell (the smoke/gas-detector
  type) could be swapped at each service visit. Open, not decided
  ([SCO-10](https://linear.app/scout1/issue/SCO-10)). The hydrophone is the largest load and the
  most expensive sensor ([SCO-8](https://linear.app/scout1/issue/SCO-8)). Numbers go to Shoba on
  Friday 2026-10-02 ([SCO-116](https://linear.app/scout1/issue/SCO-116)). Parts are to be ordered
  in the next two weeks, before the end-of-quarter slowdown
  ([SCO-115](https://linear.app/scout1/issue/SCO-115)).
- **Shore station.** A previous senior design group of Navid's built a near-identical ESP32 + LoRa
  station, and its parts list is available ([SCO-24](https://linear.app/scout1/issue/SCO-24)).
- **John — mechanical.** The v5 chassis was printing during the meeting, so the first full
  assembly follows. He walked through the self-righting ballast arm and said the ballast "likely
  will not be lead" ([SCO-136](https://linear.app/scout1/issue/SCO-136)).
- **Timeline.** Electronics and mechanical prototype by winter break; winter quarter for
  integrated testing; Hawaii over spring break. The team is considering building 2–3 units for
  parallel testing.

### Advisor feedback

- **Benchmarks before tests (Jes).** Not "100% waterproof" but "waterproof for X hours at Y depth";
  temperature "within ±1 °C". Pull the ranges from the ENGR 110 requirements
  ([SCO-139](https://linear.app/scout1/issue/SCO-139)).
- **Layered testing (Jes).** Looks-like and works-like prototypes, each with its own protocol, and
  manufacturing is part of what gets tested ([SCO-140](https://linear.app/scout1/issue/SCO-140)).
  Start now with cheap tests: printed capsules with a paper-towel moisture indicator, at several
  wall counts, in salt water at the right salinity and temperature
  ([SCO-141](https://linear.app/scout1/issue/SCO-141)).
- **Schedule risk (Yang).** Have a plan B and C. Pool access is likely obtainable, and a local
  backup site is wanted ([SCO-143](https://linear.app/scout1/issue/SCO-143)).
- **Exterior cable routing is "a big deal" (Jes).** Also plan for routing down through the rod, or two cables instead of one
  ([SCO-144](https://linear.app/scout1/issue/SCO-144)).
- **Reprint only what changes (Jes).** The buoy's size may hold while the electronics layout
  changes, so design it so only the center section reprints
  ([SCO-146](https://linear.app/scout1/issue/SCO-146)).
- **Design for permitting (Jes).** "You could build the best sensor in the world", but it is
  worthless if it can't be permitted. John's housing-off-a-boat-or-pier idea fits this
  ([SCO-147](https://linear.app/scout1/issue/SCO-147)).
- **Alternatives analysis (Jes).** Gather options, decide what fits your goals, move forward.
  That requires the goals written down first
  ([SCO-149](https://linear.app/scout1/issue/SCO-149)).
- **Manufacturability and local sourcing (Jes).** Her other GENG team targets ~100 units a
  year out of SCU, so if others are to rebuild Scout, manufacturing must be nailed down
  ([SCO-148](https://linear.app/scout1/issue/SCO-148)). Off-the-shelf where possible; design so a changed
  electronics layout doesn't mean reprinting the whole buoy; ask what is available in Hawaii or
  Mexico without McMaster (bamboo was raised). The advisor also suggested a modular multi-depth
  probe rod, which would reopen
  [ADR-0003](../decisions/0003-single-point-sensing.md) ([SCO-145](https://linear.app/scout1/issue/SCO-145)).
- **LoRa (Yang).** A known pain point. He offered help and suggested consulting Maryam. He
  asked what happens when the link drops (already answered: SD logging plus card merge,
  decision 2026-09-10).

### Action items

| Item | Owner |
|---|---|
| Power budget with measured sensor currents, to Shoba 2026-10-02 | Isabella ([SCO-116](https://linear.app/scout1/issue/SCO-116)) |
| Place the combined parts order within two weeks | Isabella ([SCO-115](https://linear.app/scout1/issue/SCO-115)) |
| Inventory spare sensors and boards (Yang's lab, other labs) | Isabella ([SCO-142](https://linear.app/scout1/issue/SCO-142)) |
| Define benchmarked MVP requirements from ENGR 110 | John ([SCO-139](https://linear.app/scout1/issue/SCO-139)) |
| Map the test protocol and unit counts at the Friday Navid meeting | John ([SCO-140](https://linear.app/scout1/issue/SCO-140)) |
| Start saltwater capsule leak tests this weekend | John ([SCO-141](https://linear.app/scout1/issue/SCO-141)) |
| Center-only reprint, float-free config, manufacturability review, alternatives analysis | John ([SCO-146](https://linear.app/scout1/issue/SCO-146)–[SCO-149](https://linear.app/scout1/issue/SCO-149)) |
| Invite David to the weekly advisor meeting | Isabella / John |
| Reach out to Maryam about LoRa | Isabella |

---

## 2026-10-07 — Joint advisor meeting (GENG + ECEN)

**Attendees:** Isabella Rodriguez (ECEN) · John Ryan Myrdal (GENG) · Shoba Krishnan (ECEN advisor) ·
Jes Kuczenski (GENG advisor). David was on the invite but not present; items for him below were
discussed in his absence.

Source: Isabella's Granola note ([meeting a9bbd50d](https://notes.granola.ai/d/a9bbd50d-29f5-4c4c-afee-f1f684ca42af);
team members need it shared from Granola to open it). The summary does not reliably attribute
remarks to individual advisors, so advice below is credited to "the advisors" unless clear.

### Decisions

- **Battery-only, no solar.** Dropping solar removes weight, maintenance and fouling risk (birds,
  barnacles). The standby power budget gives about 1 year + 3 months on one D cell; **two cells**
  are planned for margin ([ADR-0007](../decisions/0007-primary-cell-power-source.md),
  [SCO-10](https://linear.app/scout1/issue/SCO-10)).
- **All sensors run at one voltage** (3.3 V) to keep the circuit simple.
- **Direction: a custom PCB** that brings every sensor connection to one board, with swappable
  headers instead of soldered-in sensors. About $30–40, ordered domestically to avoid delays.
- **Isabella and David do not share hardware.** Order duplicates (a second Feather M0 and a second
  shore station) so electronics and firmware work run in parallel. Any borrowed M0 must be the
  exact same version, since pinouts and power can differ.
- **Shore station is wall-powered** for now; USB-C charging is a stretch goal for off-grid sites
  (Hawaii, Mexico).

### Reported

- **Design.** The buoy is intentionally oversized; 8–9 iterations exist and a buoyancy calculator
  is being built to compare them. It will shrink now that solar is gone. Cavities get expanding
  flotation foam, so flotation needs no extra waterproofing.
- **Parts.** The Adafruit order (~$140) ships from New York and arrives in 4–7 business days
  ([SCO-115](https://linear.app/scout1/issue/SCO-115)).
- **Hydrophone** (~$200) is held until funding is confirmed ([SCO-8](https://linear.app/scout1/issue/SCO-8)).
- **Deployment.** Shallow reef, Hawaii in spring; a pier near coral where a team member previously
  worked is a candidate, Mexico is also considered. Permits via DLNR; University of Hawaii and NOAA
  research-station contacts are being explored ([SCO-100](https://linear.app/scout1/issue/SCO-100),
  [SCO-164](https://linear.app/scout1/issue/SCO-164)). NOAA contact: Hannah Barkley.
- **Maintenance target:** leave it deployed for a year; NOAA considers 3-month maintenance excessive.

### Advisor feedback

- **Every sensor gets its own circuit review** — connectors, pull-ups, capacitors, surge
  protection. Example: the DS18B20 is 1-Wire and needs a pull-up; it does not just plug into the M0.
  Read each datasheet and app note before assuming plug-and-play.
- **Test one sensor at a time, then together.** Send each sensor's data to a receiver, average
  several readings, add a timestamp, then send all sensors as one packet. Sensors often conflict
  when combined.
- **Data packet schema** is David's; confirm it is in the shared repo.
- **Calibration protocol** needed for the first deployment (zero the baseline readings).
- **Biofouling.** Barnacle growth adds weight and can sink the buoy. Sharkskin-textured surfaces
  were raised as a biomimicry option; drop a material sample in the ocean now to watch real fouling.

### Lab access

- Rooms **4017, 4018, 4019**. 4019 has lockers for parts; 4018 has larger cabinets (request one
  for the buoy enclosure). Power supplies and equipment can be checked out.
- Find a room for the sensor-test tank; the 4th-floor terrace was suggested as an outdoor test area.
- 3D-printing filament: request department supply and replace what is used.

### Action items

| Item | Owner | Due |
|---|---|---|
| List every sensor and draw a block diagram for each (inputs, outputs, protocol, connection to the M0) | Isabella | 2026-10-14 |
| Read datasheets and app notes for every ordered sensor (pull-ups, connectors, protocol) | Isabella | 2026-10-14 |
| Draft the sensor test protocol (one at a time, then as a packet, with averaging and timestamps) | Isabella | 2026-10-14 |
| Research sealed marine battery options used in similar deployments (form factor, connector) | Isabella | 2026-10-14 |
| Submit the budget, including the PCB (~$30–40), marine sealant and remaining sensors | Team | Next week |
| Email David (lab staff, **not** David Chousal Cantu) to request access to rooms 4017–4019 and a parts locker | Isabella | — |
| Complete lab safety training and send confirmation (required for room access) | Isabella | — |
| Confirm the data packet encoding/decoding schema is in the repo | David | — |

---

## 2026-10-09 — SCOUT Weekly (with Navid, on Zoom)

**Attendees:** Isabella Rodriguez (ECEN) · John Ryan Myrdal (GENG) · Navid Shaghaghi (advisor).
David was absent. Isabella left at 6:30 PM.

Source: two Granola notes from the same call
([weekly](https://notes.granola.ai/d/7900375a-9907-47a9-bcac-69e1ceb12675),
[Zoom](https://notes.granola.ai/d/b00fc3ad-8038-4fb0-a9da-403f1924ff3b)). Much of the call
was spent sorting out two different Zoom links.

### Decisions

- **Dr. Shoba Krishnan is now the ECEN advisor, replacing Dr. Hoeseok Yang.** She is hands-on:
  she gave Isabella assignments due Wednesday 2026-10-14 and offered lab access.
- **The budget request asks high.** Each student gets $500 by default. The team will ask for
  about **$3,500** and expects to settle near $2,500. The draft includes spares (e.g. 5 Feather
  M0s, 6 temperature probes) and is about $3,200, because the club may receive only ~30% of
  what it asks. One team member is the finance contact for the submission and for Jes.

### Reported

- **Parts.** Most are ordered; the turbidity sensor is now the 3.3 V version, matching the
  other sensors. Still missing: batteries and the hydrophone. Lab work starts the weekend after
  the parts arrive ([SCO-115](https://linear.app/scout1/issue/SCO-115),
  [Purchase Log](purchase-log.md)).
- **Funding** is expected in **November**, earlier than the usual January for most groups. Jes
  is helping to speed things up and already pushed through a $40 filament order.
- **Hydrophone** purchase waits for funding ([SCO-8](https://linear.app/scout1/issue/SCO-8)).
- **PCB** is a longer-term goal; Shoba sees it as inevitable once the sensors are proven.
- **Lab access** is confirmed through Shoba; lockers and roof/terrace space are available.
- **Mechanical.** The electronics housing is complete and waterproof. The turbidity sensor
  housing still leaks at the gasket (version 12); a fix is being tested this weekend.
- **Hardware timeline.** Breadboard prototype around Thanksgiving, then a full team lab review.
- **Granola sharing.** Wednesday's notes did not show up for the team; the transcript was
  shared as a document instead.

### Flagged — check before relying on it

- **"Still missing solar panels"** in the Granola note conflicts with the battery-only decision
  (2026-10-07, [ADR-0007](../decisions/0007-primary-cell-power-source.md)). Treated as a
  transcription error unless someone confirms solar is back.
- **Hydrophone voltage.** The note recommends regulating *down* from a larger battery rather than
  boosting. The current plan is the 3.5 mm plug-in-power hydrophone on the 3.3 V rail
  ([SCO-8](https://linear.app/scout1/issue/SCO-8)); settle this with Shoba.
- **Dates.** The note says parts arrive "Thursday" (Adafruit's estimate is 2026-10-13 to
  2026-10-16) and the budget is due "Monday the 18th", but 2026-10-18 is a Sunday. Confirm the
  real due date.
- **Winter deadline.** It is unclear whether Shoba knows the MVP deadline (target 2026-12-04,
  hard limit 2026-12-11).

### Action items

| Item | Owner | Due |
|---|---|---|
| Finish Shoba's assignments (sensor block diagrams, datasheets, test protocol, marine batteries) | Isabella | 2026-10-14 |
| Tuesday office hours with Shoba: agree a step-by-step timeline against the winter deadline | Isabella | 2026-10-13 |
| Add component spares to the budget spreadsheet before submission | Isabella | Before the budget deadline |
| Send the preliminary budget to the team for review | Finance contact | Before the budget deadline |
| Fix the turbidity sensor housing gasket leak; ask Isabella if still leaking | John Ryan | This weekend |
| Catch David up on the meeting | Isabella | — |

## 2026-10-14 — Advisor meeting (GENG + ECEN)

**Attendees:** John Myrdal, Isabella Rodriguez, Shoba Krishnan, Jes Kuczenski.

### Decisions and direction

- **Integration documents.** Advisors recommend each person document their component as a black
  box: what it needs from others, what it provides, in shared units (voltages, pin outs, specs).
  Specs must be in writing, not left to conversation
  ([SCO-188](https://linear.app/scout1/issue/SCO-188)).
- **System block diagram.** The only version dates from the initial package. It should show every
  inter-block interface and be refreshed regularly; it also feeds the thesis technical chapter
  ([SCO-187](https://linear.app/scout1/issue/SCO-187)).
- **Documentation depth.** Data sheets sit about 15 folder levels deep and should be easier to
  reach ([SCO-188](https://linear.app/scout1/issue/SCO-188)).
- **Buoy redesign.** With solar dropped, the buoy becomes smaller: one print with separate
  cavities, cutting several hundred dollars from the budget. PETG order incoming; a packaging
  harness follows once dimensions are final ([SCO-190](https://linear.app/scout1/issue/SCO-190)).
- **Turbidity sensor.** The team agreed to order it, plus extras
  ([SCO-189](https://linear.app/scout1/issue/SCO-189)).
- **Ballast material (decided the same day, outside the meeting).** Not lead; material open
  ([SCO-136](https://linear.app/scout1/issue/SCO-136)).
- **Test site.** Advisors prefer a site reachable in about two hours (Monterey Bay Aquarium reef
  tank, via an advisor's contact) over Hawaii for a first deployment. Hawaii stays the live target
  or contingency ([SCO-191](https://linear.app/scout1/issue/SCO-191)).

### Discussion

- **Permitting.** Anchored vs tethered is the key ambiguity. Tethering to a boat or a NOAA buoy
  is much easier, but a three-month window may count as the more permanent tier. A NOAA buoy
  contact was consulted. Emails start after the meeting
  ([SCO-185](https://linear.app/scout1/issue/SCO-185)).
- **Firmware.** David is pushing code often against the shared pin outs. Advisors urged meeting
  in person occasionally.
- **Waterproofing tests.** Leaks continue but the data is useful; electronics integration should
  improve outcomes.
- **Lab.** Weekend and Epic Lab access already exist. A possible soldering session Sunday.

### Action items

| Item | Owner |
|---|---|
| Update and share the system block diagram | John ([SCO-187](https://linear.app/scout1/issue/SCO-187)) |
| Email the lab request: a locker and workspace in the makerspace basin, copy Shoba, mention weekend access | John ([SCO-192](https://linear.app/scout1/issue/SCO-192)) |
| Email the permitting options list to the team | John ([SCO-185](https://linear.app/scout1/issue/SCO-185)) |
| Order the turbidity sensor | Isabella ([SCO-189](https://linear.app/scout1/issue/SCO-189)) |
| Comment on the Week 3 report that time estimates were omitted and will appear in Week 4 | John ([SCO-193](https://linear.app/scout1/issue/SCO-193)) |
| Possible soldering work session this Sunday (advisor has soldering stations; confirm who can attend) | Isabella / John |
| Shoba to reply to the lab request and point to the larger cabinet for the buoy enclosure | Shoba |
| Resolve the decision-log merge with PR #170 (keep both sides) | John / Claude |

---

## 2026-10-16 — Lab session (in person, with visitors)

**Attendees:** David Chousal Cantu, a teammate who presented the mechanical and permitting work,
Navid Shaghaghi (advisor), and two visiting industry engineers who offered general help. The Granola
transcript has no speaker labels, so attributions below are to roles, not names.

Source: Granola transcript pasted to Claude. Most of the call was introductions and social
conversation; only the project content is recorded here.

### Decisions and direction

- **Transmit count becomes user-configurable.** The 3-slots-a-day plan (decided 2026-10-16,
  [SCO-196](https://linear.app/scout1/issue/SCO-196)) stays the maximum, but a user should choose
  1, 2 or 3 from the dashboard, with a prediction of the battery-life effect
  ([SCO-198](https://linear.app/scout1/issue/SCO-198)). Not built: it needs a way to get a
  setting to the buoy, which is transmit-only today.
- **Over-the-air firmware updates proposed by Navid — decided "go" by David the same day**
  ([ADR-0008](../decisions/0008-over-the-air-firmware-updates.md)). Navid suggested the shore station
  push new firmware to the buoy over LoRa, staged on the SD card and loaded by a bootloader, so
  nobody needs a boat to reflash it. David agreed to start this week. It conflicts with the
  transmit-only buoy, the FCC Review Brief's receive-only shore assumption, and the power budget,
  so those costs are written into the ADR ([SCO-197](https://linear.app/scout1/issue/SCO-197)).
- **Shore station architecture confirmed** (already decided in
  [SCO-86](https://linear.app/scout1/issue/SCO-86)): ESP32-S3 Feather plus a LoRa FeatherWing,
  pushing to the dashboard over WiFi, running FreeRTOS. Buoy stack: Feather M0 + Adalogger.

### Reported

- **Parts.** The battery and Isabella's ordered components have arrived; David confirmed afterwards
  that every line on the invoice arrived ([SCO-115](https://linear.app/scout1/issue/SCO-115)). An
  advisor was unsure the Adalogger FeatherWing had been ordered; it is on invoice 3758294
  ([Purchase Log](purchase-log.md)).
- **Radio link.** David is testing transmit and receive on two spare Feather M0 RFM95s from his
  roommate; early results look fine ([SCO-155](https://linear.app/scout1/issue/SCO-155)). Sleep and
  watchdog paths wait for the Adalogger (RTC + SD).
- **Mechanical.** The buoy is sealed. A new, lighter, smaller print with a lid holds a
  three-compartment insert inside the pressure housing: batteries, electronics, desiccant.
  Whether each compartment is itself waterproof is TBD. The buoyancy and stability simulation
  shows it floats, does not tip, and lands upright if capsized; the earlier ballast arm is no
  longer needed ([SCO-190](https://linear.app/scout1/issue/SCO-190)).
- **Permitting.** Hawaii permitting for an anchored buoy may be too much (a full package, then a
  3-month to 1-year wait). Plan stays tethered, not anchored, to a dock, pier or another buoy, for
  about a week; Monterey and Santa Cruz contacts are in progress for closer tests. Consistent with
  the Path B choice already recorded ([Deployment Strategy](deployment-strategy.md),
  [SCO-185](https://linear.app/scout1/issue/SCO-185)).

### Action items

| Item | Owner |
|---|---|
| Design the over-the-air protocol (listen windows, chunking, authentication, rollback) | David ([SCO-197](https://linear.app/scout1/issue/SCO-197)) |
| Record the link-test config and RSSI results | David ([SCO-155](https://linear.app/scout1/issue/SCO-155)) |
| Print the new buoy body and insert | Mechanical ([SCO-190](https://linear.app/scout1/issue/SCO-190)) |
| Send the team the tethering caveats research | Teammate (permitting) |

---

## 2026-10-16 — SCOUT Weekly

**Attendees:** John Ryan Myrdal (GENG) · David Chousal Cantu (CSEN) · Navid Shaghaghi (advisor)

**Absent:** Isabella Rodriguez (ECEN) was not among the listed participants.

Raw transcript's speaker labels were an anonymized "Me"/"Them". Speakers below are inferred from content: David on repo
automation, John on the buoy and permitting. The Granola auto-summary had the code-ownership roles reversed; the transcript has
David as code owner for software and John for mechanical.

### Decisions

- **Repo process (David presenting).** One monorepo with code owners per discipline. Branch protection is not on, because the repo
  is not on GitHub Pro, so merges to `main` are gated by PR checks plus the rules in CLAUDE.md (no merge until a human does it). Navid
  noted the decision write-ups are ADRs and that Claude responds well to the term. Already in place: ADRs in `docs/decisions/`.
- **Permitting route.** Anchoring is out (an anchor damages coral). Tether to a dock, pier or another buoy, with caveats on the
  buoy case. Hawaii stays the reef-data site; Monterey and Santa Cruz contacts are in progress for a closer systems test. Logged in the
  [decision log](../hub/decision-log.md) and [Deployment Strategy](deployment-strategy.md).
- **Buoy design (John).** Moving to a lighter, smaller buoy with a lid and a three-compartment package (batteries, electronics,
  desiccant) inside the tube; per-compartment waterproofing is TBD. The first buoy is sealed and nearly done and is kept as a spare
  (use it, build more). The buoyancy and stability simulation was demoed: it floats, does not tip, and self-rights.

### Reported, not verified

- NOAA permitting wait of **3 months to 1 year after a full submission**. No package can be submitted yet because the design keeps
  changing. (Repo had "weeks to months"; see below.)
- 4 kg of filament obtained from the general engineering department; next version to print soon.
- Navid's advice: treat a 3D-printed hull as a composite; PETG or ABS alone cannot be trusted to hold water, so it is all sealed.
- Sammy (mechanical engineer, former lab member) offered as a resource for mechanical questions and 3D printing.

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Permit wait 3 months to 1 year | [Hawaii permitting](../research/hawaii-deployment-permitting.md) said weeks to months; annotated, not replaced |
| Linear states: design, progress, implementation, blocked, in review, post-deploy | Twelve states in CLAUDE.md (Backlog to Done) |
| Three compartments: batteries, electronics, desiccant | Packaging option C ([packaging README](../../mechanical/cad/electronics-housing/packaging/README.md)) dropped the desiccant slab |

### Action items

| Item | Owner |
|---|---|
| Update CLAUDE.md to use the ADR format explicitly | David ([SCO-200](https://linear.app/scout1/issue/SCO-200)) |
| Send Navid the permitting and tethering research | John ([SCO-199](https://linear.app/scout1/issue/SCO-199)) |
| Confirm the 4 kg filament is PETG and enough, then close | John ([SCO-167](https://linear.app/scout1/issue/SCO-167)) |
| Print the new buoy | John |


---

## 2026-10-21 — Advisor meeting (GENG + ECEN)

**Attendees:** John Myrdal, Isabella Rodriguez, Shoba Krishnan, Jes Kuczenski.

The transcript's speaker labels are anonymized, so advice below is attributed to "the advisors", not to one person. Where the
Granola summary and the transcript differ, the transcript is followed.

### Decisions and direction

- **Marina permitting route.** John is contacting the Santa Cruz and Monterey marinas: hanging the buoy from a marina's private dock
  needs the marina's approval and a Coast Guard notification instead of the longer permit processes. Monterey has no tropical
  reef coral, so part of the test still has to go to Hawaii. Extends the 2026-10-16 path B
  ([SCO-195](https://linear.app/scout1/issue/SCO-195)).
- **PETG turbidity pod is waterproof without a coating** (John, after months of PLA failures). The advisors want it quantified.
  See [`sensor-housing-petg-pass-2026-10-21.md`](../../mechanical/test/sensor-housing-petg-pass-2026-10-21.md) once PR #195 merges.
- **Buoy redesign shown:** solar-free, smaller, cheaper, printable at full scale; a mushroom-shaped float and a second shape, both
  float in a bucket; custom G-code infill makes many sealed chambers so a puncture floods only one; the electronics housing slides
  into the float.
- **Advisor guidance, not yet adopted as team decisions:** name a team lead (rotating is fine); break tasks into chunks of 4 to 6 hours
  at most, each with a clear definition of done; avoid unrealistic timelines; scope creep is the main risk, so test more and
  redesign less; know when a design is good enough.

### Discussion

- **MBARI contact.** Email through the site has not reached anyone. Try LinkedIn alumni and the SCU Bronco Exchange. Jes offered to
  ask a contact the next morning who at MBARI can connect the team; the team needs a contract-level connection only.
- **Humidity.** The internal humidity/temperature sensor is on order; the advisors want an alert when humidity gets high and a
  calibration curve made by adding known amounts of water ("water showed up" is not enough).
- **Ingress test.** Weigh a PETG sample, submerge it with and without coating, reweigh after 10 to 20 days. Small samples are fine;
  extrapolate by surface area. John has a kitchen scale.
- **Thesis.** Problem statement, introduction and background are due Sunday or Monday. Write up calculations, permit research and
  design rationale now. The appendix is a file folder with its own table of contents; the story and impact go in the body. Alternatives
  analyses only for decisions that changed the design (solar removal is the example): criteria, options, ranking, decision,
  justification, impact. Needs concept, context, iteration, result, impact.
- **System diagrams.** An overview exists and Isabella has a detailed per-subsystem one; email the overview to the advisors.
- **CDR** is in finals week, on a Monday, presented to classmates not on the project. Date to confirm.
- **California vs Hawaii.** Document the differences (temperature, waves, salinity, animals) as justified test assumptions; harsher
  California waves are a useful limit.
- **Hazard form.** Corrections needed before the advisor signs (see Action items).
- **Team schedule.** Integration starts next week; the team is meeting more often than weekly. A full-team lunch with David today to
  set availability and a lab schedule.

### Action items

| Item | Owner |
|---|---|
| Find an MBARI contact via LinkedIn alumni, Bronco Exchange and Jes's referral | John ([SCO-203](https://linear.app/scout1/issue/SCO-203)) |
| Start the PETG weigh-in/weigh-out ingress test | John ([SCO-141](https://linear.app/scout1/issue/SCO-141)) |
| Draft the problem statement, introduction and background | John ([SCO-206](https://linear.app/scout1/issue/SCO-206)) |
| Move calculations, permit research and rationale into the thesis | John ([SCO-207](https://linear.app/scout1/issue/SCO-207)) |
| Write the solar-removal alternatives analysis | John ([SCO-208](https://linear.app/scout1/issue/SCO-208)) |
| Decide on a team lead | Team ([SCO-209](https://linear.app/scout1/issue/SCO-209)) |
| List California vs Hawaii differences | John ([SCO-210](https://linear.app/scout1/issue/SCO-210)) |
| Fix the hazard form (copy-paste error, spell out EHS, ventilation, bin leaks, battery disposal) and get the signature | John ([SCO-211](https://linear.app/scout1/issue/SCO-211)) |
| Humidity calibration curve | Isabella ([SCO-204](https://linear.app/scout1/issue/SCO-204)) |
| Humidity alert in firmware | David ([SCO-205](https://linear.app/scout1/issue/SCO-205)) |
| Email the system diagram overview to the advisors | John ([SCO-187](https://linear.app/scout1/issue/SCO-187)) |
| Jes asks his MBARI contact for an internal referral | Jes |

---

## 2026-10-21 — Team lunch

**Attendees:** John Myrdal (GENG), David Chousal Cantu (CSEN), Isabella Rodriguez (ECEN).

Informal lunch after the advisor meeting. Speaker labels in the transcript are anonymized, so some owners below are inferred. Venting about
the advisors' feedback and side remarks are left out; the project content is here.

### Decisions and direction

- **Batteries.** The original D-cell order was back-ordered; a larger cell of the same chemistry was ordered instead. Two in parallel
  give redundancy, and the budget already closes for 12 months on one cell. The cell part number was not given
  ([SCO-158](https://linear.app/scout1/issue/SCO-158), [SCO-163](https://linear.app/scout1/issue/SCO-163)).
- **Hydrophone audio amplifier: reuse an earlier thesis group's circuit** instead of redesigning it; Shoba is asking Jes for the contact
  and a lab contact also has a design ([SCO-216](https://linear.app/scout1/issue/SCO-216)). The hydrophone purchase waits on funding.
- **A temperature and humidity sensor goes inside the electronics housing** (already ordered; see
  [SCO-60](https://linear.app/scout1/issue/SCO-60), [SCO-204](https://linear.app/scout1/issue/SCO-204)).
- **Team lead:** discussed, not decided. The lean was a lead per meeting or topic plus a one-page printed timeline for the advisors
  ([SCO-209](https://linear.app/scout1/issue/SCO-209), still Needs Decision).
- **Test documentation:** every bench test, pass or fail, is documented in a PR with decisions, failures and fixes.

### Status reported

- **Electronics (Isabella):** system design and power done and approved by Shoba; schematic built in KiCad, breadboard layout generated, bill of
  materials ready, none pushed yet. All parts in hand except the turbidity sensor (arriving next week) and the hydrophone. Hydrophone data
  sheets are thin, so it needs physical tests.
- **Firmware (David):** the sleep, wake, sense, log, transmit loop, watchdog, RTC wake and retry/error logging are in. Some pin numbers in code are
  placeholders until wiring is locked; a one-line change each once documented.
- **Dashboard (David):** a digital design system (colors, button states, stat tiles, graphs, alerts) and a gated login dashboard in progress.
- **Mechanical (John):** housing design is complete except the cable gland diameter ([SCO-68](https://linear.app/scout1/issue/SCO-68)).
- **Shore station:** a Feather with a LoRa wing, wall powered; it also transmits (ADR-0008).

### Plan

| When | What |
|---|---|
| Sat Oct 24 | Optional coffee and work session to sync and delegate electronics tasks |
| Sun Oct 25 | Lab session: temperature sensor on the Feather M0, link between two Feathers, then add parts one at a time |
| By Halloween | All sensors except the hydrophone in hand, initial tests underway; Phase 1 issues resolved by Saturday |
| About Nov 15 | All sensors connected |
| After Thanksgiving | Software loaded, 48 h bench run; Phase 2 ends Dec 6 |
| After finals | Four days of cleanup before the break; return in January ready to deploy |

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Granola summary: a "72-byte payload". In the transcript the speaker said 72 bits, corrected to 72 bytes, and later 30 bytes | [facts.md](../hub/facts.md): the daily packet is 30 bytes (82 B is the budget ceiling). **Resolved 2026-10-21 (John): 30 bytes is right; the Granola summary was wrong.** No change to facts.md |
| Float soak and battery endurance: "7-month extrapolation" (transcript: "seven month") | [SCO-159](https://linear.app/scout1/issue/SCO-159): at least a 12-month extrapolation |
| Phase 2 milestone list includes a fluorometer as deferred scope | Fluorometer ([SCO-18](https://linear.app/scout1/issue/SCO-18)) is Deferred; the team says it should not be in scope |

### Action items

| Item | Owner |
|---|---|
| Push the KiCad schematic, breadboard layout and bill of materials to `hardware/`, with the pin assignments documented | Isabella ([SCO-156](https://linear.app/scout1/issue/SCO-156)) |
| Simplified block diagram: sensor name and M0 connection only | Isabella ([SCO-187](https://linear.app/scout1/issue/SCO-187)) |
| Resolve or close the open Phase 1 issues by Saturday | Each owner ([SCO-157](https://linear.app/scout1/issue/SCO-157)) |
| Reuse the earlier team's amplifier design | Isabella ([SCO-216](https://linear.app/scout1/issue/SCO-216)) |
| Confirm budget status and hydrophone funding with Jes; confirm the new D-cell part | Team ([SCO-158](https://linear.app/scout1/issue/SCO-158)) |
| One-page milestone and timeline handout for Wednesday | Owner not decided ([SCO-218](https://linear.app/scout1/issue/SCO-218)) |
| Weekly report skill that builds a Sunday PDF | Owner not decided ([SCO-217](https://linear.app/scout1/issue/SCO-217)) |

---

## 2026-10-23 — SCOUT Weekly

**Attendees:** David Chousal Cantu (CSEN), John Ryan Myrdal (GENG), Isabella Rodriguez (ECEN), Navid Shaghaghi (advisor).

Only project content is recorded here. In the transcript, David is labelled "Me"; some other speaker labels are mixed up, so a few
owners below are inferred from what was said.

### Decisions and direction

- **Housing temperature is logged, not alerted on.** Humidity is the leak signal. The SHT40's temperature comes with the humidity reading,
  and it changes with duty cycle in a sealed box, so it is kept in the log and revisited only if calibration shows it matters (Navid,
  Isabella; [SCO-204](https://linear.app/scout1/issue/SCO-204)). The firmware already behaves this way ([SCO-205](https://linear.app/scout1/issue/SCO-205)).
- **Thesis is kept in Markdown and LaTeX with the same content.** John's running draft in [`docs/thesis/`](../thesis/README.md)
  stays; David mirrors it into LaTeX for submission ([SCO-228](https://linear.app/scout1/issue/SCO-228)).
- **The site keeps the buoy history as numbered versions.** The earlier buoy stays as V0 rather than being replaced. John's
  iteration simulator goes on the site ([SCO-229](https://linear.app/scout1/issue/SCO-229)).
- **Batteries ordered before Thanksgiving, with time for ground shipping** (lithium cells cannot fly). The hydrophone order still waits
  on funding from Jes ([SCO-158](https://linear.app/scout1/issue/SCO-158)).
- **Hydrophone amplifier, two options, not decided** ([SCO-216](https://linear.app/scout1/issue/SCO-216)). Option A is Dr. Wolfe's KiCad
  design from an earlier underwater-hydrophone project. It filters noise before the gain stage, and he is sending it to Isabella, who
  leans toward it. Option B is the purchased part from Jes's earlier thesis. Navid's point: filter before amplifying, or the noise is amplified too.

### Status reported

- **Electronics (Isabella):** circuit design is done. The block diagram has four sheets: sheet 1 shows all three disciplines on one page,
  and a detailed electrical sheet has been checked by Shoba with Dr. Wolfe's input. Any further changes will come from bench measurements. Every part is in except the
  turbidity sensor, which is delayed at Mouser (due 10-22, may slip into the week of 10-26;
  [SCO-189](https://linear.app/scout1/issue/SCO-189) moved to Waiting on Parts), and the hydrophone. Most sensor interfaces are plain pull-ups.
  The team has a lab locker and key. Bench order: temperature first (heat tests with a hair dryer, then send and receive on the M0), then the
  housing humidity/temperature sensor, then turbidity when it arrives. Isabella is also building an electronics simulator, possibly for the site.
- **Lab support:** Shoba leaves around 2026-11-20, which leaves about three weeks of bench work with her. Dr. Wolfe and two ECEN TAs remain
  ([SCO-232](https://linear.app/scout1/issue/SCO-232)).
- **Mechanical (John):** a new buoy shape, close to a mushroom profile, is designed to save filament and improve stability. Empty it is
  unstable; with the payload it is expected to be stable, and that is not tested yet ([SCO-230](https://linear.app/scout1/issue/SCO-230)).
  No foam: a custom G-code honeycomb infill with lengthwise air channels gives the buoyancy. John reports it is stronger than the large
  buoy and costs about $15 in filament; the large buoy cost more once foam and structural parts are counted. He has switched to the right
  filament and reports the printed housings pass his waterproof tests. The turbidity sensor pods work and get resized once the sensor arrives.
  There are 11 complete CAD iterations in his simulator.
- **Firmware and analytics (David):** waiting on electrical. The analytics side assumes waveform files already exist; how the buoy captures
  and stores hydrophone audio is not designed yet ([SCO-231](https://linear.app/scout1/issue/SCO-231)).
- **Permitting (John):** a Monterey marina replied with a formal process and a $500 fee; other marinas are being checked. The funding request
  asked for twice the standard allowance plus $500 ([SCO-195](https://linear.app/scout1/issue/SCO-195)). The hazard form was revised with Jes and is meant to become
  the team's overall form ([SCO-211](https://linear.app/scout1/issue/SCO-211)). For Hawaii the dock route still looks simplest. John is there over spring break,
  and the plan is to snorkel the hydrophone down next to the reef and photograph it with a waterproof 360° camera.

### Plan

| When | What |
|---|---|
| Sun Oct 25 | Isabella in the lab: temperature sensor tests, M0 send and receive |
| Mon/Tue before Wed advisor meeting | Isabella and John prepare handouts ([SCO-218](https://linear.app/scout1/issue/SCO-218)) |
| Before Thanksgiving | Order batteries; all sensors on the bench |
| After Thanksgiving | System assembled; 48 h run, then a one-week run; waterproofing tests in parallel |
| After finals | Isabella stays about a week longer for testing |

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Turbidity sensor is on order at Mouser and delayed | [2026-10-23 journal](../hub/journal/2026-10-23.md) and [SCO-189](https://linear.app/scout1/issue/SCO-189): the Grove sensor has not been ordered |
| Batteries are not ordered yet | 2026-10-21 team lunch (above): a larger cell of the same chemistry was ordered after the D-cell back-order |
| David described the hydrophone data as "zip it and send it over". Clarified 2026-10-25: he meant derived acoustic data in the LoRa packet, not raw audio | The as-built packet carries only an `audio_present` flag ([data schema](../engineering/data-schema.md)); all acoustic indices are computed on shore from the SD card, because the M0's 32 KB SRAM cannot analyse audio ([firmware README](../../firmware/README.md)). Raw audio never goes over LoRa (Standing rule 2). Whether to add derived acoustic values is open in [SCO-231](https://linear.app/scout1/issue/SCO-231). **Since settled:** [ADR-0010](../decisions/0010-acoustic-summary-over-lora.md) (2026-10-25) sends a 14-byte summary per recording, built in software in [SCO-233](https://linear.app/scout1/issue/SCO-233) |
| "Waterproofing is done" | [SCO-108](https://linear.app/scout1/issue/SCO-108) is In Test and [SCO-141](https://linear.app/scout1/issue/SCO-141) saltwater leak tests are Todo; no test log in the repo yet |

### Action items

| Item | Owner |
|---|---|
| Temperature sensor bench tests, then housing humidity sensor | Isabella ([SCO-152](https://linear.app/scout1/issue/SCO-152), [SCO-204](https://linear.app/scout1/issue/SCO-204)) |
| Choose the hydrophone amplifier (Dr. Wolfe's design or the purchased part) | Isabella ([SCO-216](https://linear.app/scout1/issue/SCO-216)) |
| Get Shoba's bench assignment list and give her the team's dates | Isabella ([SCO-232](https://linear.app/scout1/issue/SCO-232)) |
| Order batteries before Thanksgiving; confirm whether a cell was already ordered | Isabella ([SCO-158](https://linear.app/scout1/issue/SCO-158)) |
| Mirror the thesis into LaTeX | David ([SCO-228](https://linear.app/scout1/issue/SCO-228)) |
| Design the hydrophone capture path to the SD card | David ([SCO-231](https://linear.app/scout1/issue/SCO-231)) |
| Float-test the mushroom-profile buoy with payload; record the large vs small buoy cost | John ([SCO-230](https://linear.app/scout1/issue/SCO-230)) |
| Put the buoy simulator and versioned buoy history on the site | John ([SCO-229](https://linear.app/scout1/issue/SCO-229)) |
| Keep looking for a marina host | John ([SCO-195](https://linear.app/scout1/issue/SCO-195)) |

## 2026-10-28 — S.C.O.U.T Sr. Design GENG & ECEN meeting

**Attendees** — John Ryan Myrdal · Isabella Rodriguez · Shoba Krishnan · Jes Kuczenski (David was not there). Source: Granola
([transcript and notes](https://notes.granola.ai/t/8f7548d7-6097-4581-87a6-70f3695eb470)).

### Decisions and direction

- **Every sensor gets a one-page test protocol with explicit acceptance criteria** (is there a reading, is it reasonable, how it is checked
  against a reference). The temperature sensor's protocol is written first and is the template for the rest ([SCO-258](https://linear.app/scout1/issue/SCO-258), [SCO-221](https://linear.app/scout1/issue/SCO-221)).
- **Goal for the week: at least one sensor working.** Temperature first: hot water cooling to room temperature, tracked over time and spot-checked
  against a digital thermometer ([SCO-259](https://linear.app/scout1/issue/SCO-259)). Draft protocol to Shoba and Jes within a day or two.
- **Order the antenna and hydrophone this week through the department.** Send the links to Shoba; the department fronts the cost and is repaid when the
  grant money arrives ([SCO-158](https://linear.app/scout1/issue/SCO-158)).
- **The mooring load goes through the float, not the electronics housing** (already logged 2026-10-28): the V1 tests hang the buoy from a dock, and creep
  could reduce the housing's O-ring clamp compression. The housing is also over-designed for the hung tests.

### Status reported

- **Isabella (electronics):** has 24/7 lab access. Headers and chips soldered and both boards assembled (buoy and shore station); the temperature probe wiring was
  reviewed with Dr. Wolfe. Nothing powered yet; first power-up and temperature reading next. The leak sensor is assembled, with an enclosed humidity test next week.
- **David (software, reported by John):** receiver console built and password protected; live data pipeline tested against the website; radio tests of packet size
  limits and three transmissions a day. Naved's LoRa protocol is not integrated yet. The hydrophone work is collaborative; the filter was trained on a large public
  reef-sound dataset.
- **John (mechanical):** two buoy versions, one self-rights and is the likely final form; uncoated PETG showed no weight gain in soak tests; the turbidity pod
  housing is done and the sensor is expected next week; desiccant layer in the housing; the buoyancy simulator runs from the STEP files.
- **Permitting (John):** marina permits cost about $250 to review and $250+ plus insurance to deploy; Hawaii-based marinas look easier. Shoba offered to forward a
  blurb to her NOAA contacts and a San Diego underwater-robotics company, and the Monterey Bay Aquarium reef tank was raised as the cheap option.

### Plan

| When | What |
|---|---|
| Wed Oct 28 to Thu Oct 29 | Isabella sends the temperature test protocol to Shoba and Jes |
| Fri Oct 30 | Antenna and hydrophone ordered through the department; blurb to Shoba |
| Wed Nov 4 | Next advisor meeting; Isabella's physical demo in the lab (advisors may come) |
| Fri Nov 6, 6 PM (proposed) | System diagram walkthrough for Shoba and Jes, all three team members, with demos; Shoba cannot meet Oct 30 |
| After Nov 18 | Shoba is away (reachable by Zoom); Dr. Wolfe supports the team next quarter |

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Order the antenna and hydrophone this week | [SCO-158](https://linear.app/scout1/issue/SCO-158) gates the audio and housing orders on Stage 2 sleep current, the hydrophone part decision and the lid design. Isabella to say which gates still apply |
| The hydrophone amplifier is in Ben's earlier thesis | [Open question](../hub/research/open-questions.md) names the purchased part from Jes's earlier thesis. Same circuit or two? |
| The simulator is "up to date on past four iterations" of about 12 | The registry holds 17 section views; only the v5/v6/v7 assemblies had solver numbers until the mushroom was added (2026-10-28, branch not yet merged) |
| Shoba away "after November 18" | Garbled in the transcript; Granola's summary states it. Confirm the date |

### Action items

| Item | Owner |
|---|---|
| Temperature sensor test protocol to Shoba and Jes | Isabella ([SCO-258](https://linear.app/scout1/issue/SCO-258)) |
| Run the temperature test and demo it in the lab Nov 4 | Isabella ([SCO-259](https://linear.app/scout1/issue/SCO-259)) |
| Order antenna and hydrophone through the department | Isabella ([SCO-158](https://linear.app/scout1/issue/SCO-158)) |
| Track down Ben's thesis and amplifier circuit | Isabella ([SCO-216](https://linear.app/scout1/issue/SCO-216)) |
| Write the deployment blurb for Shoba to forward | John ([SCO-261](https://linear.app/scout1/issue/SCO-261)) |
| Send the Friday system-diagram review invite and present it | John ([SCO-260](https://linear.app/scout1/issue/SCO-260)) |
| Apply for Environmental Engineering storage space for the tub | John ([SCO-262](https://linear.app/scout1/issue/SCO-262)) |
| Write up the coral and snapping-shrimp noise profile for the filter | David ([SCO-263](https://linear.app/scout1/issue/SCO-263)) |
| Hazard form signature; School of Engineering to collect forms | John ([SCO-211](https://linear.app/scout1/issue/SCO-211)) |

## 2026-10-30 — S.C.O.U.T. weekly meeting

**Attendees** — David Chousal Cantu · John Ryan Myrdal · Isabella Rodriguez (first 15 minutes) · Navid Shaghaghi. Source: Granola
([transcript and notes](https://notes.granola.ai/t/22ae96fa-068b-4acd-8595-6777f510ee22)).

### Decisions and direction

- **Next week's MVP is one LoRa hop:** the sensor unit sends to the shore station, which is plugged into a laptop over USB. No WiFi. David and Isabella
  integrate on Thu Nov 5, before Shoba's Friday visit; David's backend comes after the link works ([SCO-155](https://linear.app/scout1/issue/SCO-155)).
- **On campus the shore station uses a phone hotspot, not BroncoFi.** The campus firewall would need the device whitelisted. Navid: test the hotspot
  beforehand, not on the day ([SCO-237](https://linear.app/scout1/issue/SCO-237)).
- **The console device token stays compiled into the shore firmware for now** (from the git-ignored `shore_secrets.h`); a secret manager is deferred.
- **The hydrophone is ordered through the department.** Shoba approved; the department admin (Cathy) places it and the cost moves from the senior design
  budget when those funds arrive. Isabella orders Mon Nov 2 ([SCO-158](https://linear.app/scout1/issue/SCO-158)).
- **Shoba's whole-team meeting takes the Fri Nov 6 weekly slot**, since John is travelling to a conference that week ([SCO-260](https://linear.app/scout1/issue/SCO-260)).

### Status reported

- **Isabella (electronics):** M0 + Adalogger and the shore station (LoRa FeatherWing + ESP32-S3) assembled. Temperature and leak (SHT40 humidity and
  temperature) sensors soldered, with heat shrink on the probe leads, tested in a cup of water and passing; data read on her laptop over USB; both
  temperature readings calibrated. Shore station not yet tested. Mouser order arrived today with the turbidity sensor. Aims for all three sensors working
  by end of next week. Test protocols drafted and sent to Shoba (not yet reviewed); Wednesday's advisor meeting wants a temperature demo with cups of water.
- **John (mechanical):** both buoys fully printed and current; electronics housing printed, cap printing (the oversized box will shrink once the electronics
  are final). Buoyancy simulator live on the website; one bug needs STEP files re-uploaded. Permitting: Monterey charges $250 to review and $250 to proceed;
  about 30 cold emails out, Shoba asking boat owners she knows.
- **David (software):** demoed the team console: fleet and station management, buoys added by ID, admin roles for the team, audit log, dark mode, UTC
  throughout. A station gets a one-time device token to paste into the firmware. Stack: React front end, Workers back end on Cloudflare's free plan.

### Questions Navid raised

- **Two buoys and two shore stations:** a broadcast heard by both stations could be double counted. David called deduplication not yet built and fine for one
  buoy and one station. See the contradiction below ([SCO-290](https://linear.app/scout1/issue/SCO-290)).
- **Free-plan limits:** will Cloudflare's free tier limit access once a lot of data arrives? He suggested a dedicated database (MySQL; David raised Supabase) ([SCO-291](https://linear.app/scout1/issue/SCO-291)).
- **Simulator usability:** not intuitive for non-engineers; needs labels and context. John agreed to fix it, David offered to help
  ([SCO-229](https://linear.app/scout1/issue/SCO-229), reopened).
- **Santa Cruz as a test site:** John has access to a yacht club there and can ask members in person ([SCO-195](https://linear.app/scout1/issue/SCO-195)).

### Plan

| When | What |
|---|---|
| Mon Nov 2 | Hydrophone ordered; Isabella at Shoba's office hours about the protocols; turbidity wiring starts |
| Before Thu Nov 5 | Hotspot tested with the shore station |
| Wed Nov 4 | Advisor meeting; temperature demo |
| Thu Nov 5 | David + Isabella: LoRa one hop, sensor unit to shore station over USB |
| Fri Nov 6 | Shoba meets the team in the weekly slot; John travelling |
| Week of Nov 9 | John at the conference, on Zoom (Fri Nov 13 meeting) |

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Console storage is Cloudflare Workers + KV | Workers + **D1** (`console/wrangler.toml`, [ADR-0012](../decisions/0012-authenticated-console.md)) |
| Deduplication is not built yet | The console stores readings with `INSERT OR IGNORE` on `(buoy_id, record_seq, timestamp_utc)` (decision log 2026-10-30), so a second station's copy should be dropped. Never tested with two stations, and which station heard a reading is not recorded |
| Shoba's meeting replaces John's slot on Nov 6 | [SCO-260](https://linear.app/scout1/issue/SCO-260) wants all three members there, with John presenting |
| "ESEN department" (Granola summary) | Probably ECEN; to confirm |

### Action items

| Item | Owner |
|---|---|
| Resend the GitHub and Linear invites to Navid and tell him to check spam | David ([SCO-289](https://linear.app/scout1/issue/SCO-289)) |
| Test the phone hotspot with the shore station before Thursday | David ([SCO-237](https://linear.app/scout1/issue/SCO-237)) |
| LoRa one hop, sensor unit to shore station over USB, Thu Nov 5 | David + Isabella ([SCO-155](https://linear.app/scout1/issue/SCO-155)) |
| Order the hydrophone Monday | Isabella ([SCO-158](https://linear.app/scout1/issue/SCO-158)) |
| Push the testing protocols and merge them with John's version; file the temperature and leak test records | Isabella ([SCO-258](https://linear.app/scout1/issue/SCO-258), [SCO-259](https://linear.app/scout1/issue/SCO-259)) |
| Make the buoyancy simulator understandable to non-engineers | John, David helping ([SCO-229](https://linear.app/scout1/issue/SCO-229)) |
| Ask the Santa Cruz yacht club about a test site | John ([SCO-195](https://linear.app/scout1/issue/SCO-195)) |
| Test two stations uploading the same reading; size data against the D1 free plan | David ([SCO-290](https://linear.app/scout1/issue/SCO-290), [SCO-291](https://linear.app/scout1/issue/SCO-291)) |

---

## 2026-11-04 — S.C.O.U.T. Sr. Design GENG & ECEN advisor meeting

**Attendees** — John Ryan Myrdal · Isabella Rodriguez · Shoba Krishnan · Jes Kuczenski. David Chousal Cantu was not present; his work was reported by
John and Isabella. Source: Granola ([transcript and notes](https://notes.granola.ai/t/4dbf3b38-ff46-4dad-8a47-adb9661862fc)). The transcript is auto-generated and
partly garbled; only points that are clear in it are recorded.

### Demo: temperature sensor

- Isabella ran the sensor on the local website built on David's software, which shows the live reading and a marked event log instead of raw Arduino output.
  Marked events: air, then ice water. The log saves to the repo.
- In ice water the reading settled near, but not at, 0 °C because the input water was warmer than ice-cold. In air it read within the second decimal of a digital
  thermometer; in water it agreed with a regular thermometer.
- Datasheet accuracy is ±0.5 to ±1.5 °C (stated in the meeting). Isabella's position: adequate for the MVP because the use case is shallow coral-reef water and
  pattern recognition across channels, not absolute ocean temperature. A later deployment would carry three probes at different depths that cross-check each
  other (the sponsor, transcribed "Noah" and presumably NOAA, wants multi-depth data).
- Advisors asked how the sensor is calibrated, whether it drifts, and how often it needs recalibrating. Answer: it will drift as marine growth builds up; the
  rate can only be learned by leaving sensors in salt water, and recalibration frequency follows from that.

### Feedback and direction from the advisors

- **Calibration curve:** use four known reference points (the ice point is one) and test two sensors side by side to see how far they differ.
- **Justify the accuracy in writing:** the claim that shallow water swings in temperature (rain runoff, strong currents) needs cited data in the thesis and
  presentation. A more accurate probe and its cost go in as a future-upgrade recommendation.
- **Cost tiers belong in the thesis:** the turbidity sensor is about $30; a comparable next-tier sensor is about $2,400. Frame cost against what the sponsor would accept
  (the sponsor target of under $30k a unit was mentioned), not against what the team calls cheap.
- **Measure power now:** build a station that logs battery draw over a 3-minute measure-and-transmit cycle; before the winter break, leave it running for the
  two-week gap and compare against the power analysis. David's LoRa tests could log power passively.
- **Battery plan (John):** single-cell baseline from Thanksgiving to winter break, two cells over the break. Projected: two cells guarantee about a year; one cell's
  pessimistic case is about 11.5 months. Neither is tested.
- **Website and marketing:** describe how the system works but do not publish wiring diagrams or pinouts; put detailed documentation behind locked pages.
  Presentations are recorded for education only and judges are bound not to share. Add a 3D interactive viewer for each buoy iteration; the electrical visuals are
  due this weekend. Advisors framed claims as what could be stated definitively on a product page (for example, guarantee six months rather than a year).
- **Colour:** yellow is the nautical norm and eases permitting in some jurisdictions; it also matches the SCU mustard yellow. A yellow-on-black logo variant was
  discussed; nothing decided.
- **IP and an LLC:** an LLC was discussed as low cost and protective. Free IP advice is available through Bronco Ventures and the law school. Not decided.
- **Deployment recommendations:** the thesis or website could add sensor depth guidance and units per reef (a sketch map), and eventually a user manual.

### Status reported

- **Isabella (electronics):** temperature sensor demonstrated; turbidity sensor arrived Friday, work starts Tuesday Nov 10 after two midterms; one sensor per week,
  then shrink to perfboard and a custom PCB shaped to the housing. Funding letters from the department are expected by early next week at the latest, each carrying
  an activity code that must appear on every purchase.
- **John (mechanical):** electronics housing with unplugged cable glands leaked from uneven cap flexing around the mounting cutouts; a scaled-down seal test
  chamber is being printed to iterate without wasting filament. Float and waterline tests match the model. PET water uptake is lower than expected. Salt-water
  bath running for fouling tests; coated and uncoated samples will go to the home setup over winter break. The website's Technology page shows 15 iterations; the
  16th and one re-exported assembly still need uploading.
- **David (software), as reported:** the console is consolidated under one domain with security improved; the snapping-shrimp noise profile work includes edge
  cases where shrimp calls could be misclassified; LoRa packet size is being tested (60 to 70 bytes mentioned).

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Test sending hydrophone audio over LoRa, like other sensor packets | Raw audio never goes over LoRa ([Standing rule 2](../../CLAUDE.md), [ADR-0010](../decisions/0010-acoustic-summary-over-lora.md)); only a 44-byte packet with a 14-byte acoustic summary is sent. Likely a request to confirm that limit by test |
| Temperature and turbidity transmit together; hydrophone is separate | [ADR-0010](../decisions/0010-acoustic-summary-over-lora.md) puts the acoustic summary in the same packet; see [`facts.md`](../hub/facts.md) |
| Packet size of 60 to 70 bytes | 44 bytes actual, 140 bytes ceiling ([`facts.md`](../hub/facts.md)) |
| Three measurements a day, about three minutes each | Check against the sampling schedule in [`facts.md`](../hub/facts.md) before quoting |

### Action items

No Linear issues filed yet; the owners below are as stated in the meeting.

| Item | Owner |
|---|---|
| Run a calibration curve (four reference points) and compare two temperature sensors | Isabella |
| Write the accuracy justification for shallow water with cited data (thesis and presentation) | Isabella, John |
| Build the power-measurement station; 3-minute cycle logging; single-cell baseline before Thanksgiving | Isabella |
| Ask David what packet sizes and formats the LoRa link has already carried, and whether audio can be tested | John |
| Upload the 16th iteration, re-export the failed assembly, add the 3D viewer and electrical visuals | John, Isabella |
| Send the draft funding letters; put the activity code on every purchase | Department (expected early next week) |
| Ask Bronco Ventures or the law school about IP protection before publishing more on the site | John |

---

## 2026-11-11 — S.C.O.U.T. Sr. Design GENG & ECEN advisor meeting

**Attendees** — John Ryan Myrdal · Isabella Rodriguez · Shoba Krishnan · Jes Kuczenski. David Chousal Cantu was not present. Source: Granola notes and a
pasted transcript. The transcript is auto-generated and partly garbled; only points that are clear in it are recorded.

### Status reported

- **John (mechanical):** the electronics housing is now described as one-time-use and epoxy-sealed instead of O-ring sealed: marine-grade epoxy on the seams and a
  Flex Seal coat as an extra layer, in PETG rather than PLA to cut heat deformation and creep. A test unit was reported submerged for a week with no ingress; checks
  named were paper towel, soap and underwater bubble, and weight. A leak sensor will be added to log it. Float tab-fin and hydrostatic simulation reported still
  running during the meeting, with results to be emailed. The 3D buoy viewer on the website shows 16 of 18 design iterations, with wireframe and exploded views, and
  updates itself when a design is added.
- **Isabella (electronics):** LoRa from the M0 to the shore station reported working, with temperature logging confirmed locally; the shore station reaches a
  computer over USB. Wi-Fi to David's console is the next step. Next week: temperature, leak, turbidity and a microphone (software filtering only) together in air.
  The hydrophone is still on its way and will inform the hardware filter.
- **Deployment:** reaching out to the yacht club for a mooring site. An advisor offered a contact whose son works on tour and whaling boats near Monterey, and John
  has a family friend with a boat.

### Decisions and agreements

- **Shore station Wi-Fi:** the school guest network logs devices out, so register the shore station on BroncoFi (the device network, renews yearly) rather than use
  a hotspot.
- **Winter-quarter meeting time:** Mondays and Wednesdays before 10:30 AM, with a Zoom link for weeks when an advisor is travelling.
- **Waterproofing evidence:** line John's tests and results up against the formal water-entry standards (Dr. Kuczenski's request).
- **Cables:** waterproofing and length are undecided and were deprioritized; they need an answer before deployment.
- **Timeline correction (Dr. Kuczenski):** the week before Thanksgiving is next week; the weekend after Thanksgiving starts week 10. Isabella is away after next
  Wednesday and may join by Zoom.

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Housing is one-time-use and epoxy-sealed, no O-ring | [`facts.md`](../hub/facts.md) still has the electronics housing on a static face seal with an AS568 O-ring; the transcript also says the O-ring versions are kept for testing, and does not say whether the epoxy design is the electronics housing or the turbidity pod. See the 2026-11-06 single-use pod entry in [`decision-log.md`](../hub/decision-log.md) |
| A test unit was underwater a week with no ingress | No test record for a one-week soak; RR-23 closed as a fail on 2026-11-06 ([`risk-reduction-register.md`](../../mechanical/test/risk-reduction-register.md)). Which unit was soaked is not recorded |
| LoRa M0 to shore station working | [`status.md`](../hub/status.md) says the radio link has never run on hardware and SCO-155 has no result recorded. Reported only; no test record |
| Fins "seemed to help" stability in preliminary models | The first OpenFOAM roll-decay run did not resolve damping and is inconclusive ([hull-hydrodynamics](../../mechanical/simulations/hull-hydrodynamics/README.md)) |

### Action items

| Item | Owner | Issue |
|---|---|---|
| Cross-check waterproofing methods and results against formal water-entry standards | John | [SCO-303](https://linear.app/scout1/issue/SCO-303) |
| Register the shore station on BroncoFi | Isabella | [SCO-304](https://linear.app/scout1/issue/SCO-304) |
| Run temperature, leak, turbidity and microphone together in air | Isabella | [SCO-305](https://linear.app/scout1/issue/SCO-305) |
| Follow up the Monterey boat contacts | John | [SCO-306](https://linear.app/scout1/issue/SCO-306) |
| Decide cable waterproofing and length | Isabella, John | [SCO-307](https://linear.app/scout1/issue/SCO-307) |
| Meet David this weekend to set up shore station software, Wi-Fi and the data format for the console | Isabella | none (small) |
| Email the hydrostatic simulation results to the group (the OpenFOAM run finished the same day; result is inconclusive) | John | none (small) |
| Send the winter-quarter meeting invite with a Zoom link | not stated | none (small) |
| Funding letter expected Thursday | Department | none |


---

## 2026-11-13 — S.C.O.U.T. team sync (John, Isabella, David)

**Attendees** — John Ryan Myrdal · Isabella Rodriguez · David Chousal Cantu. Source: John's Granola notes and a pasted transcript (auto-generated, partly
garbled; only points that are clear in it are recorded). Social talk and grade discussion are left out.

### Status reported

- **John (mechanical):** a new buoy (Test Assembly 10) with waterline markings and drag fins, hung from the top, with an antenna hole; the full print is running.
  The overnight roll-decay CFD (6 s of simulated time) was shown. The electronics stack (packaging harness) and the shore-station housing are modelled; a
  third housing print is running, to reach Isabella's cap and housing tomorrow. The first Flex Seal coat is on a buoy and drying. The website has a 3D viewer
  for every buoy with pan, zoom, wireframe, exploded and cutout views.
- **David (software):** the shore-station Wi-Fi setup and the console were built over the last week. The station powers up and broadcasts a setup network
  (named "scout 01 setup" in the transcript; [`status.md`](../hub/status.md) says `SCOUT-Setup-XXXX`); joining it asks for an API key made in the console with **Add station**, so
  data goes to the console, not to a laptop. Three setup guides sit in the repo (Wi-Fi, general, buoy station), written for an agent to follow end to end; the
  console's Help tab has the plain-language version. He reports a local M0 compiler and about 200 firmware and 200 console tests, over-the-air firmware
  updates over LoRa from the console or a computer, and a scheme so two or more buoys sending to one station do not collide on LoRa. Reported, not verified.
- **Isabella (electronics):** the temperature and turbidity sensors work on the bench; she still needs benchmarks and calibration. The leak (humidity)
  sensor is the third. All sensors are wired to the documented pins, and she is checking each against the software. She had lost her console invite
  (expired) and signed back in during the call. She plans a PCB over Thanksgiving break.

### Decisions and agreements

- **Cables leave the sealed housing, run through the outer buoy and out the bottom**, all of them including the hydrophone or microphone and the turbidity
  sensor: easier to swap parts on site and easier to waterproof (John, agreed).
- **Skip the intermediate compact-prototype step**: current sensors go in the current buoy for testing, with a little shrinking, then straight to the PCB
  (Isabella, no objection).
- **Isabella gives John rough PCB dimensions, then John prints the housing over winter break.** Dimensions are due around the end of Thanksgiving break.
- **Wednesday demo (next Wednesday, 2026-11-18, for Dr. Krishnan):** sensors in the buoy reading through the shore station to the console to Isabella's
  laptop. The transcript names temperature, turbidity and the leak sensor. The microphone is not part of it.
- **Sync Sunday 2026-11-15 afternoon** (David, Isabella, John if free). Isabella sets everything up Saturday from David's guides first; Tuesday is for fixes.
- **CodeRabbit** reviews each PR once (David set one review per PR after a three-hour loop); more reviews can be requested by hand.

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| A small microphone connected to the board replaces the hydrophone for now; Isabella may order one overnight from Amazon. Funding is approved, and a teammate who places orders is out of town | [`facts.md`](../hub/facts.md) has the hydrophone as the Aquarian H2dM, decided 2026-10-12 and waiting for funding ([SCO-158](https://linear.app/scout1/issue/SCO-158)). The 2026-11-11 meeting called the hydrophone "on its way". Nothing records a decision to drop it, or that a microphone was ordered |
| Fins "work", with "really successful" damping, and nobody else puts fins on buoys | The Test Assembly 10 run is not a clean measurement: the no-fins case gains energy, so the fin benefit (about 2 percent of critical at best) is an estimate ([SCO-309](https://linear.app/scout1/issue/SCO-309), [hull-hydrodynamics](../../mechanical/simulations/hull-hydrodynamics/README.md)). "No one else uses fins" has no source in the repo |
| The simulation was an "FEA" tilt test | It is a CFD roll-decay run (OpenFOAM `interFoam`) |
| Wednesday demo is two sensors | The same discussion lists temperature, turbidity and the leak sensor, which is three |
| The console, Wi-Fi setup, over-the-air updates and anti-collision scheme are ready | [`status.md`](../hub/status.md) has the LoRa link never run on hardware. It records software tests for the console (38), Wi-Fi setup (unit-tested, previewed) and over-the-air updates (167 native), none run on hardware. It has no anti-collision test record. Reported only |

### Open questions

- **IP and the public repo:** Dr. Jack advised being careful what goes online. The repo is public. David would move it to private "at some point"; John said
  copyright may already be lost. Not a legal opinion; nobody has decided. Needs a team decision.
- **Hydrophone or microphone for the first demo and for deployment** (see the table).

### Action items

| Item | Owner | Issue |
|---|---|---|
| Set up sensors and station from David's three guides, then sync Sunday | Isabella | [SCO-155](https://linear.app/scout1/issue/SCO-155) |
| Sync on console and troubleshooting, Sunday 2026-11-15 | David, Isabella, John | none (small) |
| Look into ordering a microphone, overnight if possible | Isabella | [SCO-158](https://linear.app/scout1/issue/SCO-158) |
| Send rough PCB dimensions to John by the end of Thanksgiving break | Isabella | none (small) |
| CAD and print the PCB housing over winter break | John | none until dimensions arrive |
| Deliver the third housing print and the cap to Isabella | John | [SCO-162](https://linear.app/scout1/issue/SCO-162) |
| Decide whether to make the repo private | Team | none (needs a decision) |

---

## 2026-12-04 — S.C.O.U.T. weekly meeting (Navid Shaghaghi)

**Attendees** — Navid Shaghaghi, John Ryan Myrdal, Isabella Rodriguez. The invite lists David Chousal Cantu, but the transcript has no speech from David and refers to a flight that day.

From the [Granola note](https://notes.granola.ai/t/7f502dfb-dec1-429f-a03c-2ec4c0be36cf). The transcript labels speakers unreliably. Status below is as reported; nothing was checked against a bench log or test record.

### Schedule

- No meeting 2026-12-11 (finals).
- Meeting 2026-12-18 stays; Isabella expects to be without service, and it may be moved.
- No meetings 2026-12-25 or 2027-01-01.
- From 2027-01-08 the Friday meeting moves to **17:00** (from 18:00). Navid put it on the calendar and moves his other Friday meeting. Tuesday and Thursday were ruled out. The slot still needs checking against everyone's winter schedules.
- 2027-01-08: Navid joins by Zoom from a conference.

### Status reported

- **Isabella (electronics):** temperature and turbidity working on the M0; the leak (humidity and temperature) sensor sends alerts and also serves as a check on the second temperature reading. Antennas, coin cell and SD card fitted on the M0 and shore station. LoRa tested M0 to shore station over USB to a laptop, then shore station over Wi-Fi to the console, which more than one team member could view and get notifications from. David's scheduled packets and over-the-air updates are set up. Started a first range and connectivity check.
- **Hydrophone:** waiting on an order through the School of Engineering; main focus in January. Isabella says she obtained existing amplifier hardware; David is to do the noise filtering in software.
- **PCB:** first design review with Dr. Wolfe in week 1 of winter quarter; send out by the end of January, boards by March (a month to a month and a half, called worst case). Protoboard build first, into a sealed buoy in water; the PCB buoy is the final version.
- **Batteries:** power-drain testing this week if there is time, otherwise week 1 of winter quarter.
- **John (mechanical):** fins added to damp motion; modelled, printed and coated with Flex Seal as a prototype. Reports about 4 to 8 percent damping. Reports long-running motion tests. No test record is filed for these.
- **Deployment:** reports contact with DLNR, the Coast Guard and the Army Corps of Engineers. The float must not touch the seafloor; it hangs from four loops and is treated as a vertically suspended appendage of an already registered vessel. John has a contact who can publish a Coast Guard notice. The written replies are not filed in the repo.
- **Navigation light:** John's view is that none is needed at this size and location; a solar or reflective marker is a possible later addition.
- **Sponsorship:** John contacted a representative about an official partnership (company name heard as "Nday", spelling not verified); no recent reply.

### Advisor feedback

- Fins add edges that a boat strike could break. John expects the infill to carry the loads. Navid suggested an impact analysis with and without fins, so the paper can justify the choice with a result ([SCO-335](https://linear.app/scout1/issue/SCO-335)).
## 2026-12-02 — S.C.O.U.T. Sr. Design GENG & ECEN advisor meeting

**Attendees** — Dr. Shoba Krishnan, Dr. Jes Kuczenski, John Ryan Myrdal, Isabella Rodriguez. David Chousal Cantu was not in the meeting.

From the Granola transcript, which labels only John's side of the audio, so some lines cannot be pinned to one speaker. Nothing below was verified against a bench log unless it says so.

### Status reported

- **Isabella (electronics):** reports every sensor except the hydrophone integrated on the breadboard (temperature, turbidity, leak), with the clock cell and the
  microSD backup in the design, and buoy to shore station over LoRa, then Wi-Fi to the console, working end to end. Readings every 30 minutes, sent as three packets
  a day with their time stamps. The leak alarm reached the console after the sensor was held near water and breathed on. Next: bench runs for battery life and data
  consistency in air.
- **John (mechanical):** a new buoy was sprayed with Flex Seal and is still tacky; ingress tests of another coated buoy and long soaks of four to five weeks are going
  well; the electronics housing is still watertight and is being tested past water resistance. No pressures, dates or masses were given, and no test record is filed for
  these. Emails back from the US Army Corps of Engineers and a Coast Guard associated office in Hawaii; John says he has gone through the checklist and has
  largely cleared the Hawaii test with them, since the buoy is not anchored (the Granola summary says clearance was obtained; the emails are not filed in the
  repo). John may also ask for a published notice, which is not required. He ran more fin simulations and wants to test the damping physically.
  A test plan for a salt water soak in Hawaii over winter break is written, and the buoy goes with him. The turbidity cable is not ocean rated and needs sleeving;
  the sensor string needs a weight at the bottom and short stability tests. A class presentation on Monday got good feedback.

### Advice and agreements

- **Take several readings at each 30-minute wake, not one** (advisor advice; the team agreed to try it). Choose the number from data and published protocols, test a
  single-reading base case and an extreme case, and measure battery drain for each. Isabella wants the firmware change in before the power runs start.
- **Test the noise filters with sensors in water**, and give the leak sensor a calibration with a known amount of water. Say how a calibration is known to be correct.
- **PCB:** Isabella books a design review with the prototyping lab for week 1 of winter quarter and aims to send the board out by the end of January. Lead time
  of one to two months was quoted to her. Use a vendor SCU has already approved, because adding a new one is slow.
- **Present S.C.O.U.T. as a product, not only a project:** John plans a financial breakdown over winter break (subscription, kit and other options) and a diagram of
  the product's layers. An advisor will share a Design Build Fly sponsor proposal brochure as a model. This is a direction to explore, not a business decision.
- **Spring conference:** judges are mostly industry engineers who score a department-neutral rubric (problem solving, design, communication, ethics, global and
  social context, teamwork, experiments and data, learning; a software item scored only for CSEN). Time limits including questions: 20 minutes for one or two
  people, **25 minutes for three or four**, 30 for five or more. Four to five presentations a room, registration in early February.
- **Thesis:** drafts of the first half should be done by the end of fall quarter; it must meet each department's requirements, and the CSEN rules are the strictest.

### Contradictions with the repo (not reconciled)

| Meeting said | Repo says |
|---|---|
| Fins give about 4 to 8 percent damping | The Test Assembly 10 roll-decay run is not a clean measurement (the no-fins case gains energy); the fin benefit is estimated at about 2 percent of critical at best ([SCO-309](https://linear.app/scout1/issue/SCO-309)). No run behind the new figure is filed |
| The hung deployment is "totally fine" with the agencies | [SCO-185](https://linear.app/scout1/issue/SCO-185), written permit determinations, is still open and no reply is filed |
| All sensors but the hydrophone are integrated, with the SD card backup | [SCO-152](https://linear.app/scout1/issue/SCO-152) is open on the microSD check, and no test record since [RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md) shows the full set |
| "About 90%", said of the Phase 2 figure on the advisor sheet | Linear milestone completion for Phase 2 was 50% on the sheet. The Granola summary reads this as the buoy being 90% done; the transcript does not say that |
| The hydrophone connects straight into the hardware design, with all filtering in software | Decision Log 2026-10-06 and [ADR-0011](../decisions/0011-audio-capture-parameters.md) put a 3.3 V preamp ahead of the ADC. Whether the preamp stays was not said |
| The Granola summary gives a 30 minute talk limit for a team of five or more | S.C.O.U.T. is three people, so the transcript's figure is 25 minutes including questions |

### Open questions

- How many readings per wake, and does the buoy send them all or a mean or median?
- Which board is the PCB: a carrier for the Feather build, or the ESP32-C3 production target of [ADR-0001](../decisions/0001-mcu-and-radio-selection.md)?
- The Dec 4 integrated test date and the other advisor asks on the progress sheet: no answer is recorded in the transcript.

### Action items

| Item | Owner | Issue |
|---|---|---|
| Add winter-quarter schedule to the shared calendar and confirm Friday 17:00 works for all | John | [SCO-336](https://linear.app/scout1/issue/SCO-336) |
| Impact analysis of the buoy with and without fins | John | [SCO-335](https://linear.app/scout1/issue/SCO-335) |
| Order the hydrophone and source batteries over break | Isabella | [SCO-158](https://linear.app/scout1/issue/SCO-158) |
| Review the first PCB design with Dr. Wolfe, week 1 of winter quarter | Isabella | [SCO-321](https://linear.app/scout1/issue/SCO-321) |
| Follow up the sponsorship contact | John | [SCO-337](https://linear.app/scout1/issue/SCO-337) |
| Take several readings at each wake | David | [SCO-319](https://linear.app/scout1/issue/SCO-319) |
| Measure battery drain from one reading per wake up to an extreme case, then pick the number | Isabella | [SCO-320](https://linear.app/scout1/issue/SCO-320) |
| PCB design review in week 1 of winter quarter, board sent out by the end of January, approved vendor | Isabella | [SCO-321](https://linear.app/scout1/issue/SCO-321) |
| Product and financial breakdown with a product layer diagram, over winter break | John | [SCO-322](https://linear.app/scout1/issue/SCO-322) |
| Calibrate the leak sensor against a known amount of water | Isabella | [SCO-204](https://linear.app/scout1/issue/SCO-204) |
| Sleeve the turbidity cable | John | [SCO-318](https://linear.app/scout1/issue/SCO-318) |
| File the Army Corps of Engineers and Coast Guard replies as the record of the Hawaii clearance | John | none |
| File the integration-test record | Isabella | none |
| Report whether the SCO-152 microSD check passed | Isabella | [SCO-152](https://linear.app/scout1/issue/SCO-152) |
