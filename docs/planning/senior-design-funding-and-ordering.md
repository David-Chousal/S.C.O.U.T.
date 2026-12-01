# Senior Design Funding and Ordering

> **Summary** — The $1,500 Senior Design grant, how John orders through Quartzy, the rules and
> deadlines in the award letter, and the prioritized Quartzy request list (2026-11-18). Source:
> Dr. Jess Caldwell-O'Keefe's email of 2026-11-12 with the award letter (`ACT10346 Sr Design Team 6`)
> and our budget proposal (est. 2026-10-09). Prices are the budget's estimates; verify each at the
> vendor before requesting. Companion to the [Purchase Log](purchase-log.md).

---

## Award

| Item | Value |
|---|---|
| Award | **$1,500**, Undergraduate Programs Senior Design Grants (letter dated 2026-11-12) |
| Team number | ENGUG Senior Design Team **6** |
| Fund string | Cost Center **ENGUG** · Program **IN** · Activity **ACT10346** |
| Requested in our budget | $3,538.15 from ENGUG (total budget $3,661.05; $122.90 already paid out of pocket) |
| Not covered | about $2,038 of the request; this list prioritizes what the $1,500 buys |
| Financial point of contact | **John Ryan Myrdal** (watched the Quartzy training). **John places every order** |

## How an order works

1. John requests each item in **Quartzy**.
2. **Beverly Dutra** reviews it against the budget, approves it and places the order.
3. Beverly receives the delivery; the team picks it up from her.
4. If the proposal's hazards needed lab manager approval, the lab manager must first confirm the
   team is ready to begin. Not recorded whether ours did: ask Dr. Caldwell-O'Keefe.

## Rules and deadlines

| Rule | Detail |
|---|---|
| Budget match | The budget spreadsheet decides whether a purchase can be made. Request only items on a budget line |
| Last day to submit expenses | **May 15** (fiscal year close) |
| Subscriptions | Cancel by the end of May if not needed in June; in every case by **June 10** |
| Reusable equipment | Returns to the School of Engineering by the thesis due date. The letter says June 13, 2025, a stale template date; confirm the real one |
| Poster | Present at an undergraduate engineering event (Family Weekend, early-decision outreach, Preview Days or high-school outreach); Dr. Caldwell-O'Keefe schedules it in winter quarter |
| Other funding | Tell Dr. Caldwell-O'Keefe at once so it counts toward our total |
| Changing the contact | Email Dr. Caldwell-O'Keefe |

## Quartzy request list (2026-11-18)

Already bought, so not requested: Adafruit order 1 and Mouser order 2 (see the
[Purchase Log](purchase-log.md)). Check your own stock before requesting the mechanical items; the
budget does not record what is on hand. Lab stock (cable glands) is free from Navid's drawer.

### Tier 1: request now (Dec 4 MVP and the build)

| # | Item | Qty | Est. | Vendor | Note |
|---|---|---|---|---|---|
| 1 | Saft LS33600 primary lithium D cell with tabs (budget line 11) | 4 | $100.00 | Mouser or Saft distributor | Lithium ships as hazmat: ask Beverly if Quartzy can place it. Two per buoy (ADR-0007) |
| 2 | Power parts: 2 TI LM66100 ideal diodes, 2 SC-70-6 to DIP adapters, PTC fuse 0.5 A hold (line 12) | 1 set | $35.00 | Mouser | SCO-158 |
| 3 | 915 MHz SMA whip antenna, 2.15 dBi or less (line 21) | 3 | $36.00 | Adafruit or Amazon | FCC gain limit for the RFM95 module |
| 4 | Industrial microSD 16 to 32 GB (line 16) | 2 | $30.00 | Amazon or Mouser | Deployment storage |
| 5 | Multi-conductor sensor cable, 10 m (line 31) | 1 | $45.00 | Amazon or Digi-Key | Cables run out the bottom of the buoy (2026-11-13 decision) |
| 6 | Adhesive-lined heat shrink kit (line 32) | 1 | $15.00 | Amazon | Waterproof splices |
| 7 | Tinned marine wire, 22 AWG spool (line 33) | 1 | $20.00 | Amazon | Internal harness |
| 8 | Conformal coating (line 34) | 1 | $20.00 | Amazon | PCB protection |
| 9 | Desiccant packs, 20 pack (line 35) | 1 | $10.00 | Amazon | Inside the electronics bay |
| 10 | Marine sealant (line 37) | 2 | $44.00 | West Marine | Joints and penetrations |
| 11 | O-rings AS568-043 silicone, 10 pack (line 40) | 2 | $24.00 | McMaster-Carr | **Hold.** The housing seal is now AS568-247 and its size is unreconciled ([facts.md](../hub/facts.md)); confirm ring and groove fit before requesting any housing seal |
| 12 | O-rings AS568-137 silicone, 10 pack (line 41) | 2 | $28.00 | McMaster-Carr | **Hold.** The pod seal in use is an Everbilt ring (OD 2-5/8 in, ID 2-1/4 in, 3/16 in cross-section), not AS568-137 ([facts.md](../hub/facts.md)); confirm its material and quantity, then request that ring instead |
| 13 | SUNLU PETG filament refill, grey, 1.75 mm, 4 kg (line 38) | 5 | $250.00 | [Amazon B0FG7SKQNQ](https://www.amazon.com/dp/B0FG7SKQNQ) | Budget's price estimate; verify. About 3 builds plus failed prints. The budget notes Jes already ordered about $40 of filament via the department on 2026-10-09 |
| | **Tier 1 total** | | **$657.00** | | Includes $52 for the two held O-ring lines (11 and 12); the figure changes once the correct rings are confirmed |

### Tier 1b: confirm before requesting

| # | Item | Qty | Est. | Why held |
|---|---|---|---|---|
| 14 | Aquarian H2dM hydrophone, 6 m cable (line 14) | 1 | $229.00 | **Conflict, not reconciled:** [`status.md`](../hub/status.md) says the hydrophone was "ordered through the department Nov 2" (SCO-158), while [`facts.md`](../hub/facts.md) says it waits for funding. The 2026-11-13 sync talked of a small microphone instead. Confirm whether it was already ordered and which sensor the deployment uses |
| 15 | Hydrophone 3.3 V preamp parts: MCP6002-I/P, DIP-8 socket, 3.5 mm jack (line 15) | 2 | $50.00 | Same decision |

### Tier 2: request before winter break (Phases 3 and 4)

| # | Item | Qty | Est. | Vendor | Note |
|---|---|---|---|---|---|
| 16 | Custom sensor PCB, domestic fab (line 13) | 2 | $70.00 | US fab | Waits on Isabella's rough PCB dimensions (due end of Thanksgiving break) |
| 17 | Brass heat-set inserts M4, 200 pack (line 42) | 2 | $30.00 | Amazon or McMaster-Carr | |
| 18 | 316 SS socket head screws M4, 100 pack (line 43) | 3 | $42.00 | McMaster-Carr | |
| 19 | 316 SS washers M4, 100 pack (line 44) | 3 | $21.00 | McMaster-Carr | |
| 20 | 316 SS nylon-insert nuts M4, 100 pack (line 45) | 2 | $18.00 | McMaster-Carr | |
| 21 | West System 105/205 marine epoxy (line 46) | 1 | $95.00 | West Marine | |
| 22 | Epoxy filler/thickener and mixing supplies (line 47) | 1 | $40.00 | West Marine | |
| 23 | Pressure/vacuum hand pump with gauge (line 61) | 1 | $35.00 | Amazon | Leak testing at 5 m water equivalent |
| 24 | Waterproofing test consumables (line 62) | 1 | $40.00 | Amazon | |
| 25 | Printer consumables: nozzles, build-plate adhesive (line 63) | 1 | $30.00 | Amazon | |
| | **Tier 2 total** | | **$421.00** | | |

### Running total

| | Amount |
|---|---|
| Tier 1 | $657.00 |
| Tier 1b | $279.00 |
| Tier 2 | $421.00 |
| **Total requested** | **$1,357.00** |
| Left of the $1,500 | **$143.00** |

### Not covered by the $1,500

About $2,181 of the budget is left unfunded, including $483 of shipping and contingency
allowances that Quartzy does not order as lines. That figure still counts the pending foam
($280.00) and the obsolete ballast-arm parts. Without the foam and the two ballast-arm parts with
known prices (pipe $64.74, rail mount $23.03, from
[Ballast Arm and Mount](../engineering/buoy-structural/ballast-arm-and-mount.md)), the current
unfunded total is **at most about $1,813**. It drops further once the lead, backing plate and
bolt lines are split out of lines 50 to 59; their prices are only in the budget spreadsheet, not
the repo. Use the current figure, not $2,181, in any funding request. The real items:

| Item | Est. | Phase |
|---|---|---|
| Flotation foam, 2 lb closed-cell PU (line 39) | $280.00 | **Pending:** foam sourcing is on hold; the printed float replaced foam ([SCO-166](https://linear.app/scout1/issue/SCO-166)). Counted until a foam decision is made |
| Sea Hawk antifouling and supplies (lines 48 and 49) | $115.00 | Phase 3 |
| Ballast arm and mooring hardware: pipe, rail mount, backing plate, bolts, lead, pad-eye, anchor, rope, shackles, swivel (lines 50 to 59) | $805.57 | Phases 4 to 6. **Mixed:** lead and the ballast arm are obsolete (the printed float has no ballast, [SCO-136](https://linear.app/scout1/issue/SCO-136) canceled); pad-eye, anchor, rope, shackles and swivel are current. Known obsolete: pipe $64.74 and rail mount $23.03; lead, backing plate and bolts not yet priced by line. Current mooring share is at most $717.80 |
| Zinc anodes, field deployment kit (lines 36 and 64) | $87.00 | Phase 6 |
| Spares: extra Feather, sensors, turbidity kit parts, USB and bench supplies | about $240 | As needed |

Funding options: the Senior Design Project Funding Options file on the Senior Design Resources
website. Discuss a plan with an advisor, and tell Dr. Caldwell-O'Keefe about anything secured.
