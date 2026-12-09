# Console Copy and Format Guide

> **Summary** — How the team console writes dates, times, durations, numbers, units and words, so
> the same fact reads the same way on every page, in Fred's answers and in a report. It turns
> section 5 of the [second design audit](console-design-audit-pass-2-2026-12-03.md#5-copy-and-format-audit)
> into rules, and is part of the console design contract (ADR-0019). It covers text people read
> in the console and its reports. Engineering documents follow
> [CONVENTIONS.md → Engineering data](../CONVENTIONS.md#engineering-data); where the two differ,
> it is said below.

---

## 1. Dates and times

The audit found seven formats for one instant. One format per place:

| Where | Format | Example |
|---|---|---|
| Table cell | Day, short month, year, 24 h time; the zone in the column header | `18 Nov 2026 21:03` under **Taken (UTC)** |
| Sentence or caption | Weekday, day, short month, year, time, zone | `Wed 18 Nov 2026, 21:03 UTC` |
| Chart axis | Day and short month at midnight; month alone past 60 days | `18 Nov`, `Nov` |
| Date with no time | Day, short month, year | `18 Nov 2026` |
| Hover readout | As a table cell, with the zone | `18 Nov 2026 21:03 UTC` |
| File, CSV, API, report data | ISO 8601 | `2026-11-18T21:03:00Z` |

- **The year** is always written, this year's included: `18 Nov 2026` (decided 2026-12-08; it
  was dropped for the current year until then). Chart axes are the exception: their ticks carry
  the year only on the first tick of each year (`Nov 2025`, `Feb 2026`), so labels stay short.
- **The zone** is UTC unless the person chose local time in *This browser*; then write the
  zone's short name (`HST`). Never leave a time without a zone in sight.
- **24-hour clock**, always two digits for the hour: `08:10`, not `8:10 am`.
- **Short months** are the first three letters with no full stop: `Sep`, not `Sept.`.

## 2. Durations and relative times

| Where | Format | Example |
|---|---|---|
| Sentence | Whole words | `15 days ago`, `in 3 hours 6 minutes` |
| Dense cell, chip or badge | Short units with a space | `15 d ago`, `in 3 h 6 min`, `up 4 min` |
| Since a moment | `since` with a date, never with "ago" | `since 18 Nov` |

- Units: `s`, `min`, `h`, `d`, `wk`. Never `m` for minutes (it is metres).
- Round to the largest unit that matters: `3 h 6 min`, not `3 h 6 min 12 s`; `15 d`, not
  `15 d 4 h`, past a day.
- **"Updated 12 s ago"** is the only phrasing for how old a page's data is.
- **Expected events** that are not confirmed say so: `Expected 08:10 UTC (unconfirmed)`, not
  `in 3 h 6 min`, when the buoy is silent.

## 3. Numbers and units

- **Space between a number and its unit**, as everywhere in the project: `21.06 °C`, `4.05 V`,
  `915 MHz`. In the console the space is a thin space (U+2009) where the font allows it, so the
  unit stays attached on wrapping.
- **Percent and degrees in the console take the space too:** `56 %`, `21.06 °C`, as SI writes them.
  ⚠️ This differs from CONVENTIONS.md, which attaches `%` and `°` in engineering documents
  (`40%`). The difference is open; see the pull request that added this guide.
- **One unit per quantity across the console:** battery in **V** (`3.20 V`), never mV;
  temperature in **°C**; heat stress in **°C-weeks**, written out; turbidity in **V
  (uncalibrated)** until it is calibrated to FAU, then FAU everywhere at once.
- **No unit after a missing value.** Write the reason instead of a bare dash where one is known:
  `Not measured`, `No MMM`, `No data`. A plain `—` is only for a cell that has no meaning here.
- **Numbers are tabular** (`font-variant-numeric: tabular-nums`) in tables, readouts and axes,
  and right-aligned in table columns.
- **Precision follows the instrument**, as CONVENTIONS.md says: no more decimals than the sensor
  resolves (`21.06 °C` for the DS18B20, `4.05 V` for the battery).
- **Ranges use an en dash** with no spaces between plain numbers: `21.69–21.72 °C`, `12–19 Nov`.
- **Signs**: a real minus sign (−, U+2212) for negative values and changes: `−0.096 V/day`.

## 4. Vocabulary

| Concept | Write | Not |
|---|---|---|
| A radio message from a buoy | **packet** | transmission, transmit, message |
| A stored row of sensor values | **reading** | sample, record, data point |
| How often a buoy sends | **3 packets a day** | 3 a day, transmits a day, slots |
| Was heard, now quiet | **Silent** | Offline, Not heard |
| Has never been heard | **Never heard** | Silent, Not heard |
| Settings on the buoy match the console | **In sync** | Confirmed, digest match |
| Settings sent, not yet confirmed | **Pending** | Requested, waiting |
| Settings the buoy refused | **Rejected** | Failed, error |
| Settings left at firmware defaults | **Default** | — |
| A person | their **name** | a masked email, "user" |
| Something changed in the log | a past-tense sentence: **David renamed buoy 1** | `buoy.rename`, "Renamed buoy" with no actor |

Email addresses appear only on the Team page and in Account.

## 5. Case, tone and actions

- **Sentence case** for everything people read: titles, buttons, menu items, status words
  (`Silent`, not `SILENT`). Mono capitals are a style for field labels and table headers, applied
  by CSS, never typed in capitals.
- **Every error says what to do**: a verb the person can act on, such as **Retry**, **Ask an
  admin** or **Open settings**. `Can't reach the console. Check your connection.` is the tone:
  plain, specific, no blame.
- **Empty states say what is missing, why, and how to get it**: `No readings in the last 7 days.
  Last reading 18 Nov, 21:03 UTC.` with a **Show 30 d** key.
- **Guests** are told what they can't do and who can: `Guests can look but not change settings.
  Ask a team member for access.`
- **Keys say what they do**, not their state: **Save changes**, not *No changes*.
- **No jargon in the main flow**: digests, QARTOD test names and HTTP codes belong behind an ⓘ
  for the engineer who wants them.

## 6. Applying it

- Dates, times and durations come from one formatting module in the console, so a format changes
  in one place. Pages do not call `toISOString().slice(...)` to build display text.
- New console text is checked against this guide in review, as item 8 of the definition of done
  in audit 2, section 6.5.
- When this guide and a page disagree, the page is the bug.
