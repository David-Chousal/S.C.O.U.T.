# Architecture Decision Records

Significant, hard-to-reverse decisions are recorded here as ADRs — one file per decision,
numbered sequentially and never deleted.

## Why

Project documents have disagreed with each other before (ADR-0001 settled one such conflict). An
ADR makes the reasoning behind a choice durable, so that six months later the team can see
not just *what* was decided but *why*, and what alternatives were rejected.

Routine choices belong in the
[Systems Decision Matrix](../research/systems-decision-matrix.md). Write an ADR when the
decision is expensive to reverse, contested between documents or people, or constrains
multiple subsystems.

## Index

| ID | Decision | Status |
|---|---|---|
| [0001](0001-mcu-and-radio-selection.md) | Microcontroller and LoRa radio selection | 🟢 Accepted |
| [0002](0002-lifepo4-charging-path.md) | LiFePO₄ charging path on the Feather M0 | 🟡 Open |
| [0003](0003-single-point-sensing.md) | Single-point sensing per modality (multi-depth deferred) | 🟢 Accepted |
| [0004](0004-reef-safe-anchoring-and-mooring.md) | Reef-safe anchoring and mooring approach | 🟢 Accepted |
| [0005](0005-v1-sensing-payload.md) | V1 sensing payload — temperature, turbidity, hydrophone; DO excluded | 🟢 Accepted |
| [0006](0006-rev-a-battery-chemistry.md) | Rev A prototype battery chemistry and power path (LiPo + external bq25185) | 🟢 Accepted — Rev A scope only; the LiPo path was not ordered |
| [0007](0007-primary-cell-power-source.md) | Deployment power source — primary Li-SOCl₂ D cells, no solar | 🟡 Open — working plan: two D cells + standby (2026-10-06); waits on measured sleep current |
| [0008](0008-over-the-air-firmware-updates.md) | Over-the-air firmware updates — the LoRa link becomes two-way | 🟢 Accepted 2026-10-16 — built and on in the shipped builds, never run on hardware |
| [0009](0009-tideline-design-system.md) | Tideline design system for the public site and dashboard | 🟡 Open — migration shipped 2026-10-21; formal acceptance not recorded |
| [0010](0010-acoustic-summary-over-lora.md) | Acoustic summary over LoRa — band levels, NDSI, snap and clip counts | 🟢 Accepted 2026-10-25 — built, not run on hardware; FFT bands and L90/L50/L10 pending |
| [0011](0011-audio-capture-parameters.md) | Audio capture — 3 × 60 s clips a day, 22.05 kHz, Feather 12-bit ADC on A2; shore indices at 22.05 kHz too | 🟢 Accepted 2026-10-25 — built, not run on hardware |
| [0012](0012-authenticated-console.md) | Authenticated console — Cloudflare Workers + D1, GitHub/Google/password sign-in, admin/member/guest; the public site stays static | 🟢 Accepted 2026-10-25 — live |
| [0013](0013-console-assistant-fred.md) | Fred, the console assistant — Gemini free tier with a Workers AI fallback; read tools, changes only on Confirm, no conversations kept | 🟡 Open — live; decision 2 (free-tier data use) waits on the advisors |
| [0014](0014-console-email-delivery.md) | Console invite and reset emails — Resend's free plan from `console@scoutscu.com`, link-copy fallback, daily caps | 🟢 Accepted 2026-11-06 — live |
| [0015](0015-console-email-alerts.md) | Console email alerts — personal opt-in rules and admin-set team rules (threshold, flag, silence, bleaching, station), ingest + hourly cron, hysteresis, 10/30 daily caps, signed off links | 🟢 Accepted 2026-11-06 — live |
| [0016](0016-firmware-delivery-over-wifi.md) | Firmware reaches the shore station over WiFi from the console — admin-only upload, shape checks only, D1 storage, S3 pulls and verifies; amends ADR-0008 | 🟢 Accepted 2026-11-12 — console side live; S3 side not built |
| [0017](0017-console-heat-stress.md) | Console heat stress — NOAA CRW DHW and alert level on the Dashboard, API, email alerts and Fred; per-buoy MMM looked up from CRW's 5 km cell or typed in | 🟢 Accepted 2026-11-15 — live |
| [0018](0018-one-answering-shore-station-per-buoy.md) | One answering shore station per buoy — pinned, else the only station, else the one that heard it most in 24 h; stations record every reading they hear; the S3 sends nothing to other buoys | 🟢 Accepted 2026-11-15 — live; no record of a run with two stations |
| [0019](0019-console-design-contract.md) | Console design contract and information architecture: generated type, space, motion and status tokens with a colour-blind test; a page per buoy; a top-level Activity page; Monitor / Produce / Manage menu; shortcuts off; guests see enabled controls that explain on use | 🟢 Accepted 2026-12-03 — live |
| [0020](0020-public-site-design-contract.md) | Public site design contract: the site follows the console wherever a console rule exists and diverges only through shared tokens (brand type, prose, section spacing, floating cards, arrival motion); white ground, one theme, no buoy data, chat is Fred | 🟢 Accepted 2026-12-09 — live; amended by 0021 |
| [0021](0021-public-site-revamp.md) | Public site revamp: pages become scenes; looping video, scrubbed sequences and dark photo scenes allowed; word budgets; a general Updates page; image-bank photographs until S.C.O.U.T. has its own; Technology becomes Buoy at `/buoy/` | 🟢 Accepted 2026-12-10 — live |

**Status values:** 🟡 Open · 🟢 Accepted · 🔵 Superseded · ⚪ Deprecated

## Format

Copy this skeleton for new records:

```markdown
# ADR-NNNN — Short title

- **Status:** 🟡 Open
- **Date raised:** YYYY-MM-DD
- **Owners:** who decides
- **Blocks:** what cannot proceed until this resolves

## Context
What situation forces a decision. Cite the conflicting sources.

## Options
Each option with honest pros and cons.

## Decision
The call, once made — or "Not yet made."

## Consequences
What follows, including the costs accepted.

## References
Links to the documents and data behind the decision.
```
