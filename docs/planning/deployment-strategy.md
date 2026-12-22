# Deployment Strategy

> **Summary** — Where S.C.O.U.T. gets deployed and why. **Hawaii (Kāneʻohe Bay) is the only place that
> produces reef data.** **Monterey Bay or Santa Cruz is a systems and survivability test only.** Both use
> permitting path B: connect to or hang from a structure that already has authorization, with no anchor of
> our own. Decided 2026-10-16.
>
> Part of the [planning docs](team-timeline.md). Permitting detail:
> [Hawaii](../research/hawaii-deployment-permitting.md), [Monterey](../research/monterey-bay-sanctuary-permitting.md),
> [dock-test hosts and permissions](../research/monterey-santa-cruz-dock-test-hosts-and-permissions.md).

---

## The distinction

| | **Hawaii (Kāneʻohe Bay)** | **Monterey Bay or Santa Cruz** |
|---|---|---|
| Purpose | **Reef data collection**, the project's real goal | **Systems and survivability test** |
| Why | Coral reef water is the target environment | No reef-building coral there; kelp forests and rocky reefs, so the data cannot show coral-reef health |
| Tests | Reef readings, turbidity calibration ([SCO-12](https://linear.app/scout1/issue/SCO-12)), long deployment | Floating, seals, waves, fouling, corrosion, battery life; sensors read, packet sent, received at shore, processed ([SCO-182](https://linear.app/scout1/issue/SCO-182)) |
| Window | Live deployment 2027-03-22 to 2027-05-28 | Before Hawaii, ideally weeks to months, early enough to finish first |
| Permitting path | Live deployment route **not decided**: the CRIMP2 mooring via HIMB (option O6, path B) or hung from a vessel (see the 2026-12-04 report below). Short tests hung or tethered from an attended boat (O3) | B: tether to or hang from a host's pier, dock or slip |
| Status | Hung-from-vessel approach reported 2026-12-04, written replies not filed; email to HIMB / Chris Sabine not yet sent ([SCO-185](https://linear.app/scout1/issue/SCO-185)) | Host not yet chosen; sanctuary says a tethered buoy likely needs no permit |

## Hawaii sensor test from the boat in the slip (planned, pending club approval)

A small battery-powered sensor unit hung on a line over the side of John Ryan's boat while it stays in its
slip at the Kāneʻohe Yacht Club, for several weeks to months, **removed each time the boat goes out**. Corals are
adjacent to the boat. This is option O5 in [Hawaii permitting](../research/hawaii-deployment-permitting.md#o5-hung-from-our-own-boat-at-a-slip-or-legal-mooring).

- **Gives:** reef-adjacent readings and a long, cheap sensor test well before March.
- **Does not give:** open-bay data. Slip water is shallower and murkier and the platform moves, so turbidity and fouling will
  differ; the murk is accepted.
- **Needs:** a written yes from the club first (slip agreement, permit S-5407, insurance); DOBOR in writing after.
- **Status:** club email drafted, not sent.
- **First deployment (tentative, set 2026-11-06):** Monday 2026-12-14, the day after the Honolulu Marathon. Depends on the club's written yes ([SCO-194](https://linear.app/scout1/issue/SCO-194)); the date is not yet checked against all three members' availability and no backup site is chosen.

**Reported 2026-12-04 (John, [meeting notes](meeting-notes.md)):** after contact with DLNR, the Coast Guard and the Army Corps of Engineers, the approach is a float that never touches the seafloor, hung from four loops as a vertically suspended appendage of a registered vessel, with no navigation light at this size and place. The written replies are not filed here yet ([SCO-185](https://linear.app/scout1/issue/SCO-185)). John spoke of it for winter break and spring break. **Which route applies:** this one covers tests hung from a vessel with no seafloor contact. The CRIMP2 mooring path is not retired and still applies if the buoy goes on that mooring; which of the two the spring live deployment (from 2027-03-22) uses is not recorded.

## Spring break test: hung from the boat (draft process)

**Decided 2026-12-22 (John):** the spring break test hangs from John's boat. It does not use the CRIMP2
mooring. The process below is a **draft**; its pass marks are proposals and are not locked.

1. **Before travel:** the full buoy passes a soak, a pressure test and a 48 h end-to-end run; written
   site permission is in hand; lithium cells ship as hazmat.
2. **Bench check in Hawaii:** power on, sensors read, a packet reaches the shore station.
3. **Pre-launch:** weigh, photograph, inspect seals, start the SD log.
4. **Deploy:** hang from the boat with no seafloor contact; record time, GPS and depth.
5. **First hour:** floating upright, packets on the dashboard.
6. **Daily:** check packets, battery and internal humidity; look at the buoy and line.
7. **Once:** snorkel the hydrophone near the reef and take 360° photos.
8. **Abort if:** water or rising humidity inside, a damaged line, or unsafe weather.
9. **Retrieve:** photograph fouling, rinse, dry, weigh, open, copy the SD card.

**Proposed pass marks:** dry inside, at least 95% of packets received, no resets, temperature within
±0.5 °C of a reference.

**Open:** how long it stays in, who tends it afterward, and who covers electronics on site.

**For the next team meeting:** how the shore station gets online at the yacht club (the WiFi may use a
web sign-in page), where it sits with power, and a radio test from the boat to that spot.

## Why California stands in for Hawaii

The differences between the two sites, and which ones limit what a California test shows, are in
[California vs Hawaii: test assumptions](california-vs-hawaii-test-assumptions.md) ([SCO-210](https://linear.app/scout1/issue/SCO-210)).

## Rules

1. **Reef claims come only from Hawaii data.** Monterey or Santa Cruz readings are real seawater readings but are not evidence about coral reefs.
2. **No anchor of our own at either site** unless a host says it is impossible. If one is needed, the Corps and state agency emails in
   [Hawaii permitting](../research/hawaii-deployment-permitting.md) start then; route decision by 2026-11-15, filings by 2026-12-01.
3. **A host answers in writing** before each deployment.


## Next steps for permitting

In order. Each is a Linear issue; a written answer is filed in the repo before the step is closed.

| # | Step | Issue | Status |
|---|---|---|---|
| 1 | Email the Kāneʻohe Yacht Club: may a sensor hang from the boat in its slip for weeks to months, removed each outing? Ask about the slip agreement, permit S-5407, insurance, who approves | [SCO-194](https://linear.app/scout1/issue/SCO-194) | Draft ready, not sent |
| 2 | Email HIMB / Chris Sabine about hosting the buoy on the CRIMP2 mooring (live deployment, weeks to months, March 22 start). Applies only if the live deployment uses that mooring; not retired by the 2026-12-04 report | [SCO-185](https://linear.app/scout1/issue/SCO-185) | Draft ready, not sent |
| 3 | Pick a Monterey or Santa Cruz host (first choice: UC Santa Cruz Long Marine Laboratory), get their written yes, then answer the sanctuary and ask for written confirmation of no permit | [SCO-195](https://linear.app/scout1/issue/SCO-195) | Contacts researched 2026-10-21 ([hosts and permissions](../research/monterey-santa-cruz-dock-test-hosts-and-permissions.md)); emails not sent |
| 3b | Ask the Corps, Coast Guard, Coastal Commission and sanctuary for written answers on the dock test | [SCO-222](https://linear.app/scout1/issue/SCO-222) | Not started |
| 4 | If the club says yes: ask DOBOR in writing whether the hung sensor counts as part of the vessel | [SCO-194](https://linear.app/scout1/issue/SCO-194) | After step 1 |
| 5 | Confirm with DOBOR and the Coast Guard what a boat-tethered attended test in Hawaii needs; file the replies behind the 2026-12-04 hung-from-vessel report | [SCO-185](https://linear.app/scout1/issue/SCO-185) | After step 1 |
| 6 | **Only if a host says no and we need our own anchor:** send the Corps, OCCL, Land Division, DAR, DOBOR and USCG question emails | [SCO-185](https://linear.app/scout1/issue/SCO-185) | On hold |

Dates that stay fixed: route decision by **2026-11-15**; permit filings by **2026-12-01** if an anchor is needed.

## Open items

- Pick the Monterey or Santa Cruz host (a marine lab dock, harbor slip or pier) and email them; then answer the sanctuary's question about the structure.
- Decide the live-deployment route; if it uses the CRIMP2 mooring, send the HIMB email.
- Confirm with DOBOR and the Coast Guard what a boat-tethered test in Hawaii needs.
