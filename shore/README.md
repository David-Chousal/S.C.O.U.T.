# Shore — data path

Shore-station software: the LoRa packet codec, a hardware-free sensor simulator, a mock LoRa
link, a schema-validated CSV store, and the receiver that ties them together.

Runtime and role are documented in
[docs/engineering/shore-station.md](../docs/engineering/shore-station.md). The buoy is a
Feather M0. The shore station is an **ESP32-S3 Feather with a LoRa FeatherWing**
(`firmware/src/shore_rx/`), which pushes each reading to the team console over its own WiFi
([SCO-237](https://linear.app/scout1/issue/SCO-237)). **This code runs on a computer**: it is the
USB fallback where the S3 has no usable WiFi
([SCO-257](https://linear.app/scout1/issue/SCO-257)), the SD-card import, the Python reference for
the packet and command formats, and the simulator.

> **Status (2026-12-31):** the S3 path has run on real boards: buoy → LoRa → S3 → WiFi → console
> on 2026-11-17 ([RR-32](../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md),
> Partial) and 108 of 108 frames received across one desk on 2026-12-05
> ([RR-33](../hardware/test/rr-33-lora-frame-loss-bench-2026-12-05.md), Pass). **The Python code
> here has no hardware record**: the USB serial link is tested against a pseudo-terminal and saved
> logs, and the systemd service, the SD-card import of a real card and the
> SX1276-on-a-Raspberry-Pi fallback (`radio.Rfm9xLink`) have no
> record of running on hardware.

The three links (`serial`, `rfm9x`, `mock`) implement the `LoRaLink` protocol in
[`scout_shore/link.py`](scout_shore/link.py), so switching is a `--link` flag, not a code change.

## The path

```
S3 over USB (SerialFrameLink), or simulator → packet.encode → MockLoRaLink (loss/corruption)
    → Receiver: packet.decode → schema.validate → CsvStore (daily CSV)
```

Everything conforms to the
[On-Board CSV Data Schema](../docs/engineering/data-schema.md), so shore-decoded data and
retrieved on-buoy data share one format and one analytics path.

**Writes are idempotent.** The same reading can legitimately arrive more than once: a frame
received twice, a buoy configured to send extra copies per slot (`SCOUT_LINK_REPEATS_NORMAL` in
`firmware/lib/scout_link`; one copy since 2026-10-23), or an SD-card import of readings the radio
already delivered. `CsvStore` keys on `(buoy_id, record_seq, timestamp_utc)` (a power-cycled buoy
restarts `record_seq` at 0) and skips
copies it has already stored, seeding that key set from the daily file on disk so a restarted
shore station does not re-admit them. `Receiver.stats.duplicates` counts the skips: they are
expected traffic, not errors. Without this, repeats would duplicate rows and inflate the
completeness figure in `analytics/telemetry/qc.py`, masking real gaps.

## Layout

```
shore/
├── scout_shore/
│   ├── packet.py       LoRa packet codec (encode/decode + CRC) — the firmware↔shore contract
│   ├── schema.py       Reading → CSV row (data-schema.md) + row/file validator
│   ├── simulator.py    synthetic readings (diurnal temp, turbidity events, battery)
│   ├── store.py        append rows to per-day CSV files
│   ├── receiver.py     MockLoRaLink + Receiver (decode → validate → store, with stats)
│   ├── link.py         the LoRaLink protocol; serial_link.py (S3 over USB), radio.py (Pi fallback)
│   ├── service.py      the long-running receive loop, with backoff
│   ├── console.py      client for the console's device API
│   ├── settings.py     mirror of the firmware's remote settings; downlink.py, the signed commands
│   ├── tx_schedule.py  transmit slots and counts
│   ├── ota.py          over-the-air frames and signed bundles
│   ├── sd_import.py    merge a retrieved SD card
│   ├── publish.py      real telemetry or simulator for the Pages build
│   ├── bench_frames.py parse the bench receiver's serial output
│   └── row_vectors.py  test vectors for the S3's own row builder
├── scripts/
│   ├── run_receiver.py     receive (the systemd service)
│   ├── sync_console.py     push CSVs to the console and relay settings to the S3 over USB
│   ├── import_sd_card.py   merge an SD card
│   ├── push_firmware.py    load a signed buoy update into the S3
│   ├── decode_frames.py    decode a bench receiver log
│   └── run_loopback.py     end-to-end demo, no hardware
├── deploy/             systemd units: receiver, and the optional console sync timer
├── data-live/          received telemetry (tracked in git)
└── tests/              unittest suite (stdlib only)
```

## Run

```bash
cd shore

# End-to-end demo: 1 day of readings, 5% loss, 2% corruption
python scripts/run_loopback.py --count 48 --loss 0.05 --corrupt 0.02 --out ./data

# Tests (stdlib unittest — no install needed; pytest also works)
python -m unittest discover -s tests -v
```

## Deploying on the shore computer

Only needed for the USB fallback: a station with working WiFi needs no computer. Plug the S3 in
over USB, then on the computer (any Linux machine; a Raspberry Pi works):

```bash
ls /dev/serial/by-id/          # the S3's port; put it in the unit's --serial
sudo cp shore/deploy/scout-shore.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now scout-shore
journalctl -u scout-shore -f
```

The unit assumes the repo is at `/home/pi/S.C.O.U.T.` and runs as `pi` (in the `dialout`
group, for the serial port); adjust `WorkingDirectory`, `User` and `--serial` if yours differs.
No third-party packages are needed. A saved S3 log can be replayed into the store once with
`--serial s3.log`; it exits when the log is done.

**It restarts unconditionally, by design.** `Restart=always` with the start-limit disabled: an
unattended station on a coastline will not be restarted by hand, and the buoy transmits blind,
so if nothing is listening neither end raises an alarm. A link that throws (including an unplugged S3) is caught, counted,
and retried with a widening backoff capped at 60 s, so a dead link never pins the CPU and a
recovered one is picked up promptly. `SIGTERM` is a clean stop, so `systemctl stop` and reboots
never interrupt a CSV write.

### Where received data has to go

```bash
python scripts/run_receiver.py --link serial --serial /dev/serial/by-id/… --out data-live   # replace …; never /dev/ttyACM0
```

`data-live/` is **tracked in git**; see [`data-live/README.md`](data-live/README.md). `data/` is
gitignored scratch for simulator runs, so received data written there would never be committed.
The Pages build analyses `data-live/` when it holds a CSV and simulated data otherwise
([`scout_shore/publish.py`](scout_shore/publish.py)), but **the public site shows no buoy data**
(since 2026-12-10, [ADR-0020](../docs/decisions/0020-public-site-design-contract.md)). Readings are
seen in the [team console](https://console.scoutscu.com).

To push the CSVs to the console from the computer, set up
[`scout-shore-sync.service`](deploy/scout-shore-sync.service) and its timer: replace `REPLACE_ME`
with the serial path, and put `SCOUT_CONSOLE_URL` and `SCOUT_CONSOLE_TOKEN` in
`/etc/scout-shore-sync.env` (mode 600), never in the unit.

## Pushing firmware to a buoy

`scripts/push_firmware.py` loads a signed `.scoutfw` bundle (made on the release machine by
`firmware/tools/ota_release.py`) into the S3 for one buoy. The S3 relays it over LoRa after
the buoy's next packet. The release steps are in the
[flashing guide](../firmware/docs/flashing-guide.md#over-the-air-releases-scout_ota-sco-197);
the shipped `feather_esp32s3_shore` build relays it (`SCOUT_OTA`, on since 2026-11-12). It has
never run on hardware. The console can also hold a bundle for a buoy
([ADR-0016](../docs/decisions/0016-firmware-delivery-over-wifi.md)), but the S3 cannot fetch it
yet, so USB is the only way in. `scout_shore/ota.py` holds the frame and bundle formats (standard
library only).

## Recovering a retrieved SD card

The buoy logs a reading every 30 minutes and transmits three a day by default, once each, without
waiting for an acknowledgement. Every other reading, and any packet shore misses (a power cut, a
storm, the station down for maintenance), exists **only** on the buoy's SD card. The readings that
do arrive lack the housing temperature and humidity values, which the 46-byte packet does not carry
(it sends only the humidity alarm flags), so those cells are empty in the shore CSV while the card
has them.

```bash
# Inspect a card before touching anything:
python scripts/import_sd_card.py --card /Volumes/SCOUT --into data-live --dry-run

# Merge it in:
python scripts/import_sd_card.py --card /Volumes/SCOUT --into data-live
```

Merging is on `(buoy_id, record_seq, timestamp_utc)` — the same idempotency key the receiver
uses — so **running it twice is a no-op**. The card wins cell by cell where it holds more,
but a blank cell on the card never overwrites a value shore received: a row half-written at the
moment of power loss must not erase a reading that arrived intact over the radio. Existing shore
rows the card lacks are kept, because a card pulled mid-deployment is a partial record and
treating it as authoritative for *absence* would delete history.

Rows that cannot be keyed are reported on stderr and the command exits non-zero. They are never
silently skipped — a row on the card we failed to import is exactly the loss this tool exists to
prevent.

## Contract note

`packet.py` is the **verified wire format** (46 bytes in v5, under the 140-byte payload ceiling
that `LORA_PAYLOAD_BUDGET_BYTES` shares with the firmware — see
[`docs/hub/facts.md`](../docs/hub/facts.md)). It's mirrored byte-identical by the firmware C
encoder, CI-enforced via a golden vector (`firmware/test/test_packet`). It still decodes the
44-byte v3/v4 and 30-byte v1/v2 packets. `turbidity_v` is worked out from the raw count with
provisional constants (12-bit ADC, 3.3 V reference), and `turbidity_fau` stays empty until the
sensor is calibrated ([SCO-12](https://linear.app/scout1/issue/SCO-12)).
