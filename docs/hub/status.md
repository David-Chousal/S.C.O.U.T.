# Project Status — Current

> **Summary** — The current state of every subsystem in one place. This is the source of truth
> the [README status table](../../README.md#status) reflects. Updated whenever a subsystem's
> state changes; a dated history of these snapshots lives in [`journal/`](journal/).
>
> Part of the [Knowledge Hub](README.md). **As of 2026-12-31.**

---

## Phase

**Phase 2 — System Integration** (2026-10-22 – 2026-12-06) and **Phase 3 — Enclosure &
Waterproofing** (2026-11-30 – 2027-01-15) are both In Progress in Linear. Phase 2 is past its end
date with its bench work still open; whether to close it or move the date is the team's call.
Phase 0 closed on 2026-09-24 and Phase 1 on 2026-10-30. Next is Phase 4 — Field Prototype
Deployment, from 2027-01-18. Full plan: [Team Timeline](../planning/team-timeline.md).

## Subsystems

| Subsystem | Status | Detail | Blocked on |
|---|---|---|---|
| Stakeholder research | ✅ Complete | 3 NOAA researchers interviewed. They have not yet been asked for permission to be named in the thesis ([interviews](../research/stakeholder-interviews.md)) | — |
| System architecture | 🟡 Reconciling | [EDD v0.3](../engineering/engineering-design-document.md). Its mechanical section (§4) was reconciled on 2026-09-09 and so describes the earlier wedge buoy; the electrical, power and firmware sections (§§5–17, 20) are on an older baseline still. Where the EDD and [`facts.md`](facts.md) differ, `facts.md` is right | A full EDD pass by each discipline |
| Acoustic analysis pipeline | ✅ Working | Validated on 8 Sesoko sessions, indices computed at 22.05 kHz. Defines the 14-byte acoustic summary the firmware ports; its NDSI tracks the shore pipeline at Spearman ρ 0.90 on 38 clips ([validation](../analysis/acoustic-summary-validation.md)) | Our own recordings (hydrophone) |
| Environmental telemetry pipeline | ✅ Working | Quality flags, NOAA Coral Reef Watch heat stress, trends, turbidity and biofouling-drift screens ([`analytics/telemetry/`](../../analytics/telemetry/)). Run on simulated and bench data only so far | Field data; turbidity calibration ([SCO-12](https://linear.app/scout1/issue/SCO-12)) |
| Public website | 🟢 Live | [scoutscu.com](https://scoutscu.com): Home, Buoy, Science, About, Updates and Credits, rebuilt in December 2026 on the console's design system ([ADR-0020](../decisions/0020-public-site-design-contract.md), [ADR-0021](../decisions/0021-public-site-revamp.md)). Shows no buoy data; it links to the console for that | — |
| Team console | 🟢 Live | [console.scoutscu.com](https://console.scoutscu.com), the live dashboard: fleet and buoy pages, dashboards, readings, heat stress, report builder, email alerts, remote buoy settings, field log, public API and the assistant Fred ([console README](../../console/README.md)). Merges to `main` deploy it automatically; the last deploy was 2026-12-31. Google and GitHub sign-in are on. **Deployed but not confirmed in real use:** two-factor sign-in (needs the `TWO_FACTOR_KEY` secret, [SCO-343](https://linear.app/scout1/issue/SCO-343)), the field log from a real phone ([SCO-344](https://linear.app/scout1/issue/SCO-344)), and firmware upload to a buoy, which the shore station cannot pull yet. **Built 2026-12-31, in review:** SD card import, shared open problems, a shore-station-offline alert and a Firmware tab on each buoy page; the deploy applies D1 migrations 0025 and 0026; not tried with a real card | Trying the new sign-in options for real ([SCO-342](https://linear.app/scout1/issue/SCO-342)); setting `TWO_FACTOR_KEY` |
| Ask S.C.O.U.T. chat | 🟢 Live | "Fred" on the public site, a Cloudflare Worker proxy that answers from the published `chat-context.txt` ([chatbot/README](../../chatbot/README.md)). Separate from the console's Fred | — |
| Firmware | 🟡 In progress | Written and unit-tested: 30 min sampling, 1–3 transmits a day with per-buoy offsets, 46-byte packet v5, SD logging, audio capture with the acoustic summary, signed remote settings, clock correction and over-the-air updates. **Run on hardware:** the bench build, sending temperature, turbidity, battery and the humidity flag once a minute ([RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md), [RR-33](../../hardware/test/rr-33-lora-frame-loss-bench-2026-12-05.md)). **Never run on hardware:** the shipped build, the real transmit schedule and sleep, remote settings, over-the-air updates ([SCO-197](https://linear.app/scout1/issue/SCO-197)) and audio | microSD check ([SCO-152](https://linear.app/scout1/issue/SCO-152)), then the 24 h unattended run ([SCO-160](https://linear.app/scout1/issue/SCO-160)); hydrophone; listen-window sign-off ([SCO-226](https://linear.app/scout1/issue/SCO-226)) |
| Shore station | 🟡 In progress | ESP32-S3 with a LoRa FeatherWing. **The whole chain ran on the bench 2026-11-17**, buoy → LoRa → shore station → hotspot WiFi → console ([RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md), Partial), and **0 of 108 frames were lost** on one desk on 2026-12-05 ([RR-33](../../hardware/test/rr-33-lora-frame-loss-bench-2026-12-05.md)). WiFi is set up from a phone. Both runs used the example-key build. Not run: the real-key build, two stations or two buoys, any range beyond a desk | Transmit current and outdoor range ([SCO-155](https://linear.app/scout1/issue/SCO-155), [SCO-14](https://linear.app/scout1/issue/SCO-14)); BroncoFi registration ([SCO-304](https://linear.app/scout1/issue/SCO-304)); internet at the yacht club ([SCO-339](https://linear.app/scout1/issue/SCO-339)) |
| Electrical design | 🟡 In progress | **Reported on the breadboard:** temperature, turbidity and leak sensing on the Feather M0, through to the console (2026-12-04, no single test record). Records: controller and sensor bring-up [RR-25](../../hardware/test/rr-25-controller-and-sensor-bring-up-2026-10-29.md) pass, probe in water [RR-26](../../hardware/test/rr-26-ds18b20-water-step-response-2026-11-03.md) and [RR-28](../../hardware/test/rr-28-ds18b20-ice-point-rerun-2026-11-04.md) partial, turbidity [RR-31](../../hardware/test/rr-31-turbidity-sensor-bench-2026-11-15.md) partial. Plan: this protoboard build goes in the water first; a custom PCB follows, reviewed in week 1 of winter quarter and sent out by the end of January ([SCO-321](https://linear.app/scout1/issue/SCO-321)) | Hydrophone delivery and D-cell purchase ([SCO-158](https://linear.app/scout1/issue/SCO-158)); sleep current ([SCO-23](https://linear.app/scout1/issue/SCO-23)); temperature, turbidity and humidity calibration |
| Mechanical design | 🟡 In progress | **One-piece printed PETG float with fins, Test Assembly 10** ([detail](../../mechanical/cad/floatation/test-assembly-10.md)), printed and coated in Flex Seal. A coated, empty float has been in salt water at Kaneohe Yacht Club since 2026-12-20, due out 2027-01-17, nothing measured yet ([RR-34](../../mechanical/test/rr-34-kaneohe-slip-float-2026-12-20.md)). An earlier plain float self-righted ([RR-29](../../mechanical/test/rr-29-self-righting-tilt-regular-buoy-2026-11-06.md)). **Electronics housing:** openable, O-ring face seal. The first cap flooded ([RR-23](../../mechanical/test/rr-23-housing-cap-and-gland-seal-tests-2026-11-01.md)); a redesigned cap's 4-day soak, the housing pressure test and longer soaks are reported passed or going well, **with no test records filed**. **Turbidity pod:** epoxied, one-time-use; the real sensor fits ([RR-30](../../mechanical/test/rr-30-turbidity-pod-pla-fit-2026-11-06.md)) | Test records for the reported seal and pressure tests; the housing O-ring size ([open fact](facts.md#open-facts-deliberately-not-settled-yet)); 4-week soak ([SCO-180](https://linear.app/scout1/issue/SCO-180)) |
| Integrated buoy (MVP) | 🟡 Not yet run together | John reported on 2026-12-31 that every MVP function works except the hydrophone. The integrated test, electronics sealed in the floating buoy with a packet received at the shore, has no record and is still Todo ([SCO-182](https://linear.app/scout1/issue/SCO-182)) | Sealed electronics in the float; test record |
| Field deployment | 🔴 Planned | A hung float test from John's boat over spring break, then Hawaii in Phase 6 (Mar–May 2027). Agency contacts report few obstacles, but no written reply is filed ([SCO-185](https://linear.app/scout1/issue/SCO-185)) | Everything upstream; written permit answers |

**Legend:** ✅ Complete or working · 🟢 Live · 🟡 In progress · 🔴 Not started

"Reported" means a teammate said it and no test record is filed. The table gives the current state
only. How each subsystem got here is in the [journal](journal/), the
[decision log](decision-log.md) and the [version of this page before 2026-12-31](https://github.com/David-Chousal/S.C.O.U.T./blob/cc04474b8ad15d70a6629df65f4984756fa0bdfd/docs/hub/status.md).

## What's blocking the most

1. **Bench verification of the electronics.** The microSD check ([SCO-152](https://linear.app/scout1/issue/SCO-152)) gates the driver
   validation ([SCO-25](https://linear.app/scout1/issue/SCO-25)), the 24 h unattended run ([SCO-160](https://linear.app/scout1/issue/SCO-160)) and the 48 h end-to-end rehearsal
   ([SCO-278](https://linear.app/scout1/issue/SCO-278)). All three are `Blocked`.
2. **Parts: hydrophone and D cells** ([SCO-158](https://linear.app/scout1/issue/SCO-158)). The hydrophone is ordered and not here, so nothing
   acoustic has run. The cells hold up the 7-day battery run ([SCO-159](https://linear.app/scout1/issue/SCO-159)).
3. **Sleep current is not measured** ([SCO-23](https://linear.app/scout1/issue/SCO-23)). It decides whether two cells last a year, and
   [ADR-0007](../decisions/0007-primary-cell-power-source.md) stays Open until it is known.
4. **Sensor calibration.** Turbidity needs a formazin standard ([SCO-12](https://linear.app/scout1/issue/SCO-12), [SCO-271](https://linear.app/scout1/issue/SCO-271)), the humidity
   alarm threshold is a placeholder ([SCO-204](https://linear.app/scout1/issue/SCO-204)), and the temperature probe's ice-point check is
   inconclusive ([SCO-259](https://linear.app/scout1/issue/SCO-259)).
5. **Mechanical tests without records.** The housing pressure test ([SCO-177](https://linear.app/scout1/issue/SCO-177)), the redesigned cap's
   soak and the long soaks are reported only, so the
   [Requirements Test Matrix](../engineering/requirements-test-matrix.md) cannot count them.
6. **Written permit answers** for Kāneʻohe Bay ([SCO-185](https://linear.app/scout1/issue/SCO-185)), needed before Phase 4 and 6 dates are firm.

## Waiting on a decision

- How the shore station gets online at the yacht club ([SCO-339](https://linear.app/scout1/issue/SCO-339)).
- How long the buoy listens after each transmit ([SCO-226](https://linear.app/scout1/issue/SCO-226)).
- Whether the acoustic summary adds more bands and levels ([SCO-234](https://linear.app/scout1/issue/SCO-234)).
- How many readings to take at each wake ([SCO-319](https://linear.app/scout1/issue/SCO-319), [SCO-320](https://linear.app/scout1/issue/SCO-320)).

The full list of decisions made is in the [Decision Log](decision-log.md); values still open are in
[`facts.md`](facts.md#open-facts-deliberately-not-settled-yet).

---

## How this page is maintained

Update the table whenever a subsystem changes state, and in the same edit append a dated
snapshot to [`journal/`](journal/) capturing what changed. **Replace a cell's text, don't add to
the front of it**: the history belongs in the journal. Until the page is generated (see
[Hub README → Roadmap](README.md#roadmap)), keep it current by hand and never let it contradict
[`facts.md`](facts.md).
