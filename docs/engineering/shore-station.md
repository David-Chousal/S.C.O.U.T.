# Shore Station (ESP32-S3)

> **Summary** — The shore-side base station that listens for the buoys over LoRa and gets their
> data to the dashboard over WiFi. It is an **Adafruit ESP32-S3 Feather with a LoRa Radio
> FeatherWing (RFM95W)**, running FreeRTOS so it can listen to LoRa and use WiFi at the same time.
> Under [ADR-0008](../decisions/0008-over-the-air-firmware-updates.md) it also sends firmware and
> settings to the buoys. **Firmware is written** (`feather_esp32s3_shore` in
> [`firmware/`](../../firmware/README.md)); **run end to end on the bench 2026-11-17**
> ([RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md), Partial: loss, range and the real-key build not yet tested). First-bench steps:
> [`first-boot-checklist.md`](first-boot-checklist.md).
>
> Rewritten 2026-10-19 from the team's decisions. This page used to describe a Raspberry Pi
> shore station; that design was replaced on 2026-09-24.

---

## What was agreed

Everything on this page traces to one of these. Nothing below goes beyond them; what they leave
open is listed under [Open items](#open-items).

| Date | Agreed | Record |
|---|---|---|
| 2026-09-24 | The base station is an **ESP32-based Feather S3 with a separate LoRa module**, not a Feather M0. The M0 is single-threaded and "goes deaf on every API call", so it cannot listen to LoRa and use WiFi at once; the S3 runs **FreeRTOS** and is multi-threaded. The buoys stay on the M0 | [SCO-86](https://linear.app/scout1/issue/SCO-86), [meeting notes](../planning/meeting-notes.md) |
| 2026-09-24 | The buoy is transmit-only with **no cloud path of its own**; the shore station is half of the minimum testable system and is ordered with the buoy | [SCO-115](https://linear.app/scout1/issue/SCO-115) |
| 2026-09-24 | Build **two buoys talking to one base station** | Meeting notes |
| 2026-09-24 | **Starlink rejected** as backhaul: the system must not depend on a single commercial provider | [Decision log](../hub/decision-log.md) |
| 2026-09-24 | **Talk to Catherine about her IoT dashboard** (React front end, SQL back end) before building one | [SCO-120](https://linear.app/scout1/issue/SCO-120) |
| 2026-09-30 | A previous senior-design group of Navid's built a near-identical **ESP32 + LoRa** station; its parts list is available | Meeting notes |
| 2026-10-06 | Parts: **ESP32-S3 Feather (Adafruit 5477) + LoRa Radio FeatherWing RFM95W 900 MHz (3231)** + stacking headers + 915 MHz antennas | [Build plan](electronics-build-and-test-plan.md#stage-4--data-transmission-buoy--shore) |
| 2026-10-07 | The shore station is **wall-powered** for now; USB-C charging is a stretch goal for off-grid sites. David and Isabella each get a shore station | Meeting notes |
| 2026-10-16 | Shore station confirmed as the S3 + LoRa FeatherWing, **pushing to the dashboard over WiFi**, on FreeRTOS | Meeting notes (lab session) |
| 2026-10-16 | It **knows the buoys' transmit-slot table** (00:10 / 08:10 / 16:10 UTC) and listens in a **±2 min** window around each slot; always-on listening is fine while it is mains-powered | [SCO-165](https://linear.app/scout1/issue/SCO-165) |
| 2026-10-16 | **Over-the-air updates: go.** The shore station sends firmware and settings (starting with the daily transmit count) to the buoys | [ADR-0008](../decisions/0008-over-the-air-firmware-updates.md), [SCO-197](https://linear.app/scout1/issue/SCO-197), [SCO-198](https://linear.app/scout1/issue/SCO-198) |
| 2026-11-15 | **One station answers each buoy**: the pinned one, else the only one, else the one that heard it most in 24 h; every station that can hear a buoy holds its key | [SCO-316](https://linear.app/scout1/issue/SCO-316), [ADR-0018](../decisions/0018-one-answering-shore-station-per-buoy.md) |
| 2026-11-15 | **Each buoy offsets its transmit slots by ((`buoy_id` − 1) mod 4) × 30 s** so the two buoys planned per station never transmit at the same second; the ±2 min window covers all four offsets unchanged | [SCO-224](https://linear.app/scout1/issue/SCO-224) |
| 2026-10-25 | **The daily transmit count is a setting (1–3, pending ECE sign-off)** requested in the team console; the shore station follows the count each buoy reports for its slot tag, and relays the requested count to the buoy. **The console is the back end the shore pushes to** (Cloudflare Workers + D1); the public dashboard stays static | [SCO-198](https://linear.app/scout1/issue/SCO-198), [ADR-0012](../decisions/0012-authenticated-console.md) |
| 2026-10-16 | FCC: a receive-only shore antenna is uncapped, but **whatever the shore transmits through must stay within the module limits (≤ 2.15 dBi)** | [FCC Review Brief](../research/fcc-review-brief.md#outcome--reviewed-2026-10-16) |

## Role

1. **LoRa reception** from every buoy, matching their radio settings exactly.
2. **Packet validation and decode** against the 46-byte packet contract (v5), still accepting 44-byte v3/v4 and 30-byte v1/v2 frames (CRC, version).
3. **Push to the dashboard over WiFi.**
4. **Downlink (ADR-0008):** send firmware images and settings to the buoys in their listen windows.
5. **Serve more than one buoy** (two planned), deduplicating any repeated reading on
   `(buoy_id, record_seq, timestamp_utc)` (a buoy that loses power restarts `record_seq` at 0, so the timestamp is part of
   the key; a repeat always carries its original's timestamp).

Raw audio never crosses the link; it stays on the buoy's SD card and is processed after retrieval.

## Hardware

| Item | Part | Notes |
|---|---|---|
| MCU | Adafruit **ESP32-S3 Feather**, 4 MB flash / 2 MB PSRAM (5477) | WiFi, FreeRTOS, multi-threaded |
| LoRa radio | Adafruit **LoRa Radio FeatherWing RFM95W 900 MHz** (3231) | SX1276, same chip family as the buoy's RFM95. Stacked on the S3 |
| Antenna | 915 MHz spring antenna (4269) for the bench | **≤ 2.15 dBi** for any antenna the station transmits through; a separate high-gain antenna is possible for receive only |
| Power | Wall (USB) | USB-C charging is a stretch goal for off-grid sites |
| Arrived | 2026-10-16 | Adafruit invoice 3758294 ([Purchase Log](../planning/purchase-log.md)) |

## Software

**On the S3 — receive path run on the board 2026-11-17** ([RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md), Partial: 16 of 16 bench frames
valid; dedupe, the slot listen window and loss over 100+ frames not yet exercised)
(`firmware/src/shore_rx/`, env `feather_esp32s3_shore`, [SCO-24](https://linear.app/scout1/issue/SCO-24)).
It copies the bench
receiver's radio setup and modem settings, validates each frame (length, CRC, schema version),
decodes it with `scout_packet_decode`, drops repeats on `(buoy_id, record_seq, timestamp)`, and tags it in or
out of the ±2 min window around a slot. **The slots it tags against follow the daily transmit
count** ([SCO-198](https://linear.app/scout1/issue/SCO-198)): the count the frame reports (v4,
flags bits 8–9), else the count requested for that buoy, else the default 3. 1 → 00:10,
2 → 00:10 + 16:10, 3 → all. Each `OK` line ends `tx=<reported>/<requested>`, plus `pending` until
they match and `cmd_rejected` if the buoy refused a command. The requested count comes from the
console over WiFi (below); without WiFi, `N<buoy>:<count>` over USB (e.g. `N1:2`) sets it, and
`shore/scripts/sync_console.py` prints or writes those lines from the console, after an `A<buoys>` line naming the buoys this station answers ([SCO-316](https://linear.app/scout1/issue/SCO-316); `A*` = all). It listens all the time, since it is mains-powered, so the
count changes the tag, not when the radio is on. **Buoys offset their slots** ([SCO-224](https://linear.app/scout1/issue/SCO-224), 2026-11-15):
each buoy transmits ((`buoy_id` − 1) mod 4) × 30 s after the slot, so up to four buoys share a
station without colliding in normal operation. The window still tags against the base slots and
covers every offset: the latest packet (SCOUT-04, +90 s, 1.74 s ceiling airtime) ends by +92 s,
leaving ~28 s of the +2 min side for clock drift. Three limits:

- **During a firmware OTA session** the station waits for that buoy's ACKs and discards every
  other frame (`wait_ack` in `shore_ota.cpp`), for up to ~6 min. Another buoy's uplink in that
  time is lost; the next slot carries a fresher reading.
- **Clock drift, corrected from the station since 2026-11-15** ([SCO-315](https://linear.app/scout1/issue/SCO-315)). Neighbouring buoys have
  25.52 s of separation (30 s − a 4.48 s on-air turn). The PCF8523 may gain or lose up to
  2 s/day ([Adafruit](https://learn.adafruit.com/adafruit-pcf8523-real-time-clock), no conditions given; crystals drift more away from about 25 °C, [NXP AN11247](https://www.nxp.com/docs/en/application-note/AN11247.pdf)), and
  `set_rtc.py` leaves up to 1 s of error per buoy. Left alone, two buoys would close the gap in
  about **5.9 days**. So after every packet it hears, the station answers with its own time:
  the settings or count frame if one is due, else a signed 26-byte **time frame** (downlink v3).
  The buoy steps its clock toward the station's by at most 30 s per frame, ignoring a 1 s
  difference. A native test models two buoys drifting the worst way for 90 days and finds them
  never closer than a whole on-air turn, each within 3 s of the station. ⚠️ Model and design
  figures, not measured. Limits:
  - It only works while the station hears the buoy. **About 5.9 days of missed slots** (station
    down, buoy in CRITICAL) would bring two buoys together again.
  - Every buoy follows the station's clock (NTP, else the S3's own), so the station's error is
    shared, not a collision risk. The slot-window tag uses the same clock.
  - A buoy whose clock is more than a day off rejects every frame as stale and can't be
    corrected over the air. Nor can one with no working RTC.
  - The time frame's counter is kept in retained RAM, not flash, to spare the flash a write per
    slot. After a power loss, a frame recorded in the last day could be replayed. That moves the
    clock at most 30 s per frame, and the next real frame moves it back.
- **Only one station answers each buoy** ([SCO-316](https://linear.app/scout1/issue/SCO-316), [ADR-0018](../decisions/0018-one-answering-shore-station-per-buoy.md)). Two stations
  answering one packet would collide in its 1 s window. The console picks the station an admin
  pinned, else the only station, else the one that heard the buoy most in the last 24 h, and tells
  each station the buoys it answers; the S3 prints `QUIET buoy=N reason=another-station` for the
  rest and sends nothing. **So every station that can hear a buoy needs that buoy's key**, or it
  cannot answer when picked (`CMD skipped buoy=N reason=no-key`).
- **A fifth buoy** gets SCOUT-01's offset (IDs 1 and 5 both get +0 s), and a wider window or a
  smaller step alone doesn't change that. It needs more positions (with a step and window that
  still fit them) or another collision-free way of assigning slots.

Its serial
output keeps the bench receiver's `RX …` line, so `scripts/decode_frames.py` reads it unchanged.
The FeatherWing's CS/RST/IRQ jumper pads have no default; the build uses **CS 10, RST 11,
IRQ 9**, confirmed on hardware in
[RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md) (2026-11-17). **Settings downlink, on in the shipped build since 2026-11-04:**
`feather_esp32s3_shore` carries `-DSCOUT_DOWNLINK` (`feather_esp32s3_shore_downlink` is the same
build with public example keys, for CI). Straight after a buoy's packet the station sends one
HMAC-signed frame at the buoy's +11 dBm (`lib/scout_downlink`): the 43-byte v2 snapshot of every
remote setting when a v5 buoy's settings digest differs from the console's, or the 28-byte v1
`SET_TX_COUNT` when a v4 buoy's count does. ⚠️ The FeatherWing's FCC authorization (open item 3)
is treated as checked on the team's instruction, but no record of the check exists yet. Keys go in the gitignored `firmware/src/downlink_key.h`. **Firmware OTA is built and ON** in the shipped `feather_esp32s3_shore` / `feather_m0` builds since 2026-11-12 (`SCOUT_OTA`; needs `ota_pubkey.h`); ⚠️ never run on hardware yet.

**WiFi push — written 2026-10-28, run on the board 2026-11-17** ([RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md): every frame pushed,
0 queued, over a phone hotspot; the queue-and-retry path not yet exercised)
([SCO-237](https://linear.app/scout1/issue/SCO-237)). The S3 sends every reading to the console
by itself, with no computer attached (`src/shore_rx/shore_net.cpp`):

- **Its own FreeRTOS task on core 0**, so the LoRa loop on core 1 never waits on the network.
- **Readings:** each new reading is queued (`lib/scout_upload_queue`, 256 readings, about six weeks
  of two buoys offline; when full the oldest is dropped and counted) and pushed in batches of 20 to
  `POST /api/device/readings` over HTTPS with the station's device token. A failed push is retried
  with a backoff from 5 s to 10 min; a reading the console refuses as invalid is dropped so it
  cannot block the rest. Re-sending is safe: the console stores each `(buoy_id, record_seq, timestamp_utc)` once.
- **Rows match the Python to the character** (`lib/scout_console`): the console keeps rows as sent
  and the computer bridge and SD import build the same rows in Python, so numbers are formatted
  with exact rounding rather than `printf`. `firmware/test/test_console/row_vectors.h`, generated
  from `shore/scout_shore/schema.py` (`python -m scout_shore.row_vectors --write`), checks every
  column, every battery millivolt from 2.0 to 4.4 V and every turbidity count;
  `shore/tests/test_row_vectors.py` fails if the header drifts.
- **Requested transmit counts** are read from `GET /api/device/settings` every minute (every 10 min before SCO-310); the
  console's answer replaces any `N<buoy>:<count>` typed over USB.
- **Clock, best source first** (`lib/scout_shore_clock`): NTP over WiFi (`pool.ntp.org`,
  `time.google.com`, `time.cloudflare.com`; SNTP re-syncs hourly). Without WiFi the S3's
  **internal clock** keeps time between syncs, and across any reset except power-on, because the
  ESP32's RTC timer survives resets
  ([ESP-IDF System Time](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/system/system_time.html));
  ⚠️ that survival is from the ESP-IDF docs, not yet seen on the board. `T<epoch>` over USB
  (`firmware/tools/set_rtc.py`) sets it by hand. Only a power-on with no WiFi and no USB leaves it
  unset, because the S3 has no battery-backed clock (open item 6). The clock only tags the slot
  window and stamps downlink counters: **readings carry the buoy's own timestamp**, so an unset
  shore clock never corrupts data.
- **HTTPS trusts eight roots** (`src/shore_rx/console_ca.h`: Google Trust Services R1–R4, Let's
  Encrypt X1/X2, SSL.com 2022 ECC/RSA), because Cloudflare can move the console's certificate
  between those CAs; the bundle was checked against the live console on 2026-10-28.
- **WiFi is set up from a phone** ([SCO-310](https://linear.app/scout1/issue/SCO-310),
  2026-11-12). With nothing saved, or no connection for 10 s, the station also puts up an open
  network named `SCOUT-Setup-XXXX` (the last two bytes of its MAC). A phone that joins it gets a
  setup page (`src/shore_rx/setup-page.html`, styled like the console's sign-in, matched to its 2026-12-10 revamp: wordmark bar and form left, a dark ocean-gradient panel right): pick a network
  or type one, enter its password and the device token from the console's Stations page, and the
  station saves them to flash (`shore_wifi_store.cpp`) and joins. The page is light only, like the
  console's default. The setup network closes a minute after the station is online and stays gone
  while it is connected. It **comes back by itself** when the station loses its network for 10 s (90 s in the first draft; David, 2026-11-12)
  (it keeps retrying the old one meanwhile). To move a station that is still online, press
  **Change WiFi** in its ⋯ menu on the console's Stations page (the station acts within a minute,
  from its settings poll), hold **BOOT** for 3 s, or send `W` over USB: the setup network opens
  for 10 min while the station stays on its current WiFi. The open/close/join logic is
  `lib/scout_wifi_setup`, unit-tested.
  - **Phone hotspots work**, with three limits the page explains: the station is 2.4 GHz only
    (iPhone: *Maximize Compatibility*; Android: AP band 2.4 GHz); an iPhone only shows its
    hotspot while the hotspot screen is open, so *Other network* takes a typed name; and a phone
    cannot run its hotspot while it is on the setup network, so for that phone's own hotspot you
    save first, then leave and turn the hotspot on. No join starts while a phone is on the setup
    network, because a join attempt scans other channels and would drop the phone.
  - ⚠️ **Security risk: the setup network is open** (no password), so anyone in range while it is
    up could point the station at another network. It is only up when the station has no
    connection, someone held BOOT, or an admin pressed Change WiFi, and readings still go only to
    the console over HTTPS, so the risk is an outage, not a leak. **Accepted for the capstone
    only** (David, 2026-11-12). It must get a per-station password on a label before the product
    goes to anyone outside the team ([SCO-311](https://linear.app/scout1/issue/SCO-311), Deferred).
  - A gitignored `src/shore_rx/shore_secrets.h` (copy `shore_secrets_example.h`) still works for
    developers, but only fills an empty store on first boot; it also sets the console URL. Env
    `feather_esp32s3_shore_link_check` builds that path with dummy values.
  - Ran on the board 2026-11-17 ([RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md)): the setup network came up, the page saved a hotspot and
    token, and the station joined. ⚠️ Opened from a laptop, not a phone; the BOOT reopen, the
    automatic reopen and the USB-only fallback are not yet run (SCO-310).
- **Footprint** with WiFi on: RAM 26.7 %, flash 64.3 % of the app partition.

**Fallbacks stay** (David, 2026-10-28). The S3 still prints every frame over USB, so a computer
can take over the push when the site has no usable WiFi (`shore/scripts/run_receiver.py
--link serial`, [SCO-257](https://linear.app/scout1/issue/SCO-257)), and every reading is on the
buoy's SD card, merged with `shore/scripts/import_sd_card.py` after retrieval.

The station must:

- use **915.0 MHz · BW 500 kHz · SF12 · CR 4/8** (`ModemConfig {0x98, 0xC4, 0x04}`), exactly as
  the buoy's `firmware/src/config.h`;
- apply the **SX1276 500 kHz erratum** on receive (`0x36` ← `0x02`, `0x3A` ← `0x64`;
  [reading note](../hub/research/notes/sx1276-errata-500khz.md)), which the
  shipped buoy also applies because it listens for commands;
- listen around the slots of each buoy's transmit count, and transmit downlink messages
  (ADR-0008) at ≤ +11 dBm through a ≤ 2.15 dBi antenna;
- if it decodes frames itself, match the 46-byte v5 layout in `firmware/lib/scout_packet/` and
  `shore/scout_shore/packet.py` — the contract `scripts/check_packet_contract.py` enforces.

The bench receiver `firmware/src/bench_rx/` (a second Feather M0) already does the first two
and is the reference for the S3's radio setup. It is a test instrument, not the shore station.

**The Python package [`shore/`](../../shore/) — written and tested, runs on a computer.**
Since 2026-10-28 that computer reads the S3 over USB
([SCO-257](https://linear.app/scout1/issue/SCO-257)): `serial_link.SerialFrameLink` takes the
S3's `RX len=… hex=…` line for each frame, and the existing receiver re-validates it with the
shore codec and stores it (`run_receiver.py --link serial --serial <port>`, also what the systemd
unit runs; `--serial s3.log` replays a saved log once). The S3's own `OK`/`DUP`/`BAD` verdicts are
ignored, so the computer's checks do not depend on the firmware's. Tested against a
pseudo-terminal and saved logs; ⚠️ not yet run against the real S3. The older
radio-on-a-Raspberry-Pi backend (`radio.Rfm9xLink`) is kept only as an unrun fallback. It decodes and validates packets, deduplicates repeated readings, writes the daily CSVs
(`shore/data-live/`), merges a retrieved SD card back in, and feeds the static site that GitHub
Pages publishes today ([Live Dashboard](live-dashboard.md)). On the bench it decodes the bench
receiver's output (`scripts/decode_frames.py`). Now that the S3 pushes to the console itself
(SCO-237), this package is the fallback path, not the live one. Since SCO-198 it also checks each frame against
the slots of the buoy's count (`tx_schedule.py`; `run_receiver.py --tx-count BUOY:COUNT`, counted
as `out_of_window`), carries the downlink frame codec (`downlink.py`, keys from
`SCOUT_CMD_KEY_<id>`), and talks to the team console (`console.py`, `scripts/sync_console.py`:
push readings, pull requested counts) with a device token from `SCOUT_CONSOLE_TOKEN`.

## Data flow

```
Buoys (Feather M0, ×2)                    Shore station (ESP32-S3 + LoRa FeatherWing, FreeRTOS)
  sample every 30 min → SD card              LoRa RX task  ──►  validate + decode
        │                                         ▲                    │
        └── 1-3 slots/day: LoRa TX ───────────────┘                    ▼
            (46-byte packet, 1 copy per slot)                 WiFi task: push to the console
                                                              (written). Fallbacks: USB → computer
                                                              (run_receiver --link serial) →
                                                              CSVs → sync_console.py; SD card
        ◄── SET_TX_COUNT in the 1 s listen window ──                   ▼
            (settings: on since 2026-11-04; OTA on since 2026-11-12, ⚠️ not HW-proven) team console (ADR-0012)

   raw audio and the full record stay on each buoy's SD card;
   a retrieved card is merged with shore/scripts/import_sd_card.py
```

## Open items

1. **Bench-test the S3's WiFi push** ([SCO-237](https://linear.app/scout1/issue/SCO-237)):
   written 2026-10-28 against the console's device API
   ([ADR-0012](../decisions/0012-authenticated-console.md)). A bench-buoy frame reaching the
   console end to end and NTP on the board are shown in [RR-32](../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md). Still open: the clock surviving a
   reset seen on the board, the queue-and-retry path, and a site WiFi to run it on (item 4). Where the S3 cannot reach WiFi, a computer reads
   it over USB (`run_receiver.py --link serial`, [SCO-257](https://linear.app/scout1/issue/SCO-257))
   and `shore/scripts/sync_console.py` pushes the CSVs. Owner: CS lead.
2. **S3 toolchain:** Arduino core vs ESP-IDF (both give FreeRTOS). Owner: CS lead.
3. **The RFM95W FeatherWing's own FCC authorization**, now that the station transmits (ADR-0008).
   Downlink and OTA are **already ON** in shipped builds; this item is the missing FCC *record*
   and range/power sign-off before leaving the bench, not a build gate. Owner: CS lead.
4. **WiFi and power at each site** (Monterey or Santa Cruz test, Hawaii yacht-club slip). Owner:
   CS + GENG.
5. **Downlink / OTA bench proof** (listen windows, chunking, authentication, rollback on hardware):
   [SCO-197](https://linear.app/scout1/issue/SCO-197). Protocol and settings slice are built
   (SCO-198 / SCOUT_OTA); the listen window's real current and timing and the downlink range are
   unmeasured, and the window needs Isabella's sign-off.
6. **A battery-backed clock for the shore station?** After a power cut with no WiFi, the S3's
   clock is unset until NTP or USB sets it, so slot-window tags read `unknown` and the downlink
   holds off; readings are unaffected. An RTC add-on (e.g. a PCF8523 or DS3231 FeatherWing) would
   close the gap. Owner: ECE (Isabella) to decide.

## Timeline

Phase 2 (System Integration, 2026-10-22 – 2026-12-06): bring up reception on the S3
([SCO-24](https://linear.app/scout1/issue/SCO-24), due 2026-10-30) after the bench link test
([SCO-155](https://linear.app/scout1/issue/SCO-155)). MVP target 2026-12-04: a packet reaches
the shore station.
