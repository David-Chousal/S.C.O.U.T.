# Firmware — Buoy and Shore Station

Embedded firmware for the S.C.O.U.T. buoy (Feather M0: sampling, duty cycle, SD logging, LoRa) and
for the shore station (ESP32-S3 Feather: LoRa receive, console push over WiFi).

> **Status (2026-12-31):** the firmware is written, and the bench build has run on real boards. On
> 2026-11-17 readings went buoy → LoRa → shore station → WiFi → console
> ([RR-32](../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md), Partial), and on
> 2026-12-05 the shore station received 108 of 108 frames across one desk
> ([RR-33](../hardware/test/rr-33-lora-frame-loss-bench-2026-12-05.md), Pass). The shipped builds
> with real keys, standby sleep, SD logging, audio, remote settings and over-the-air updates have
> no hardware record yet: see [What has run on hardware](#what-has-run-on-hardware).

## Platform & toolchain

**Buoy:** **Adafruit Feather M0 with RFM95 LoRa, 900 MHz (Adafruit 3178)** and the **Adalogger
FeatherWing (Adafruit 2922)** for microSD logging and a PCF8523 real-time clock.
**Shore station:** **ESP32-S3 Feather (Adafruit 5477)** and a **LoRa Radio FeatherWing (3231)**, on
FreeRTOS ([shore station](../docs/engineering/shore-station.md)).

- **Toolchain:** PlatformIO. The buoy uses the **Arduino SAMD core** (SAMD21G18, ARM Cortex-M0+).
  The Arduino IDE also works, but cannot build the over-the-air layout
  ([flashing guide](docs/flashing-guide.md)).
- **LoRa driver:** RadioHead `RH_RF95`.
- **RTC:** PCF8523 on the Adalogger (use `RTClib`), not the DS3231 named in older timeline drafts.
- **Hard constraint — 32 KB SRAM.** A 60 s recording cannot be held in memory, so audio is
  streamed to microSD in small blocks. The buoy computes only a 14-byte summary of each clip as it
  streams ([ADR-0010](../docs/decisions/0010-acoustic-summary-over-lora.md)); the **full acoustic
  indices are computed on shore** in [`analytics/`](../analytics) from the retrieved card.

The ESP32-C3 + SX1262 in the [Engineering Design Document](../docs/engineering/engineering-design-document.md)
is the *future production-PCB* target, **not** what firmware targets today. Code written
against the Arduino SAMD21 core would need porting if that board is ever built.
See [ADR-0001](../docs/decisions/0001-mcu-and-radio-selection.md).

## What the buoy firmware does

- **Sensors:** temperature (DS18B20, 1-Wire), turbidity (Seeed Grove 101020752, analog), housing
  temperature and humidity for leaks (SHT40, I²C), and audio (hydrophone preamp on A2, SAMD21
  12-bit ADC at 22.05 kHz by timer and DMA,
  [ADR-0011](../docs/decisions/0011-audio-capture-parameters.md))
- **Duty cycle:** `Sleep → Wake → Sense → Log → Battery check → Transmit → Sleep`
- **Logging:** every reading to microSD in the
  [CSV schema](../docs/engineering/data-schema.md)
- **LoRa:** a 46-byte packet (v5), including the 14-byte acoustic summary and a 2-byte digest of
  the remote settings. 140 B is the ceiling (`SCOUT_LINK_PAYLOAD_CEILING_BYTES`)
- **Remote settings and firmware updates:** a 1 s listen after each send for signed commands
  ([settings plan](../docs/engineering/firmware-remote-settings-plan.md),
  [OTA design](../docs/engineering/ota-firmware-update-design.md))
- **Recovery and health:** watchdog, state kept across resets, battery and housing telemetry

## Layout

```
firmware/
├── platformio.ini          Build environments (table below)
├── src/
│   ├── main.cpp            Duty-cycle state machine: Sleep→Wake→Sense→Log→Battery→TX→Sleep
│   ├── config.h            Pin map, transmit slots, radio, OTA and audio constants
│   ├── acoustic_config.h   Feeds config.h constants into scout_acoustic
│   ├── *_example.h         Public example keys; the real downlink_key.h and ota_pubkey.h are
│   │                       gitignored, and *_select.h picks between them
│   ├── drivers/            Thin hardware wrappers (DS18B20, turbidity, SHT40, PCF8523, SD, RFM95,
│   │                       battery, audio capture, settings in flash)
│   ├── bench_rx/           Bench LoRa receiver for a second Feather M0 (env feather_m0_rx)
│   ├── shore_rx/           ESP32-S3 shore station: receive, console push, WiFi setup, OTA relay
│   ├── ota/                Over-the-air updates on the buoy (SCOUT_OTA, SCO-197)
│   └── boot/               scout_boot SD-card boot stub (env scout_boot)
├── lib/                    Hardware-free, host-testable libraries:
│   ├── scout_packet/       LoRa packet codec — byte-identical to shore/scout_shore/packet.py
│   ├── scout_scheduler/    Duty-cycle timing math (sample grid, TX slots, power modes, audio hours)
│   ├── scout_link/         Blind-repetition delivery policy + watchdog-headroom guard
│   ├── scout_dedupe/       Shore-side duplicate filter on (buoy_id, record_seq, timestamp)
│   ├── scout_acoustic/     14-byte acoustic summary — bit-exact port of acoustic_summary.py
│   ├── scout_capture/      WAV header, 12→16-bit conversion, dropped-sample accounting
│   ├── scout_sht4x/        SHT40 frame CRC + humidity/temperature conversion
│   ├── scout_timeset/      Bench clock-set command ("T<unix-epoch>") parser
│   ├── scout_ota/          OTA frames, manifest, windows — byte-identical to shore/scout_shore/ota.py
│   ├── scout_fw_state/     Boot state shared by the stub and the app: update, trial, rollback
│   ├── scout_settings/     The eight remote settings: defaults, ranges, digest (the one source)
│   ├── scout_downlink/     Signed shore → buoy commands: settings, transmit count, time
│   ├── scout_hmac/         SHA-256 and HMAC-SHA256
│   ├── scout_console/      Shore: rows sent to, and replies read from, the console
│   ├── scout_upload_queue/ Shore: readings waiting for WiFi or the console
│   ├── scout_shore_clock/  Shore: where its time came from, and when to refresh it
│   ├── scout_wifi_setup/   Shore: WiFi setup from a phone
│   ├── scout_wdt_test/     The deliberate hang in the watchdog test build
│   └── monocypher/         Monocypher 4.0.2 (vendored, unchanged) for Ed25519
├── test/                   Unity unit tests, run on the host:
│   ├── test_packet/        Encoder vs the shore golden vector + CRC + fixed-point helpers
│   ├── test_scheduler/     Sample grid, TX slots, battery gate, power modes, audio scheduling
│   ├── test_link/          Repeat counts by power mode, gap widening, watchdog headroom
│   ├── test_dedupe/        Duplicate filter
│   ├── test_acoustic/      Summary vs golden vectors written by the Python reference
│   ├── test_capture/       WAV header and sample conversion
│   ├── test_sht4x/         Frame CRC and conversion
│   ├── test_timeset/       Clock-set command parsing
│   ├── test_ota/           OTA frames vs shore goldens, Ed25519, windows, CONFIRM
│   ├── test_fw_state/      Every update, trial, confirm and rollback path
│   ├── test_settings/, test_downlink/    Remote settings and signed commands
│   ├── test_clock_sync/    Two buoys' clocks held apart by the shore's corrections
│   └── test_console/, test_upload_queue/, test_shore_clock/, test_wifi_setup/, test_wdt_test/
├── tools/set_rtc.py        Sets the PCF8523 to UTC over USB (SCO-201)
├── tools/ota_release.py    Signs firmware for OTA (keygen, sign); release machine only
├── tools/make_boot_image.py  Builds scout_boot into src/ota/scout_boot_image.h
├── tools/setup_page_preview.py  Serves the shore station's WiFi setup page without a board
└── docs/                   pin-assignments.md, flashing-guide.md
```

## Build & test

Run from `firmware/`:

```bash
pio test -e native                    # unit tests on your computer (no board, no keys)
pio run -e feather_m0_downlink        # compile check with the public example keys
pio run                               # the shipped buoy build; needs the two key files below
pio run -t upload                     # flash (double-tap RESET for the bootloader)
pio run -e feather_esp32s3_shore -t upload   # the shipped shore station
```

The shipped builds refuse to compile without `src/downlink_key.h` and `src/ota_pubkey.h`, which are
gitignored. How to make them, set the clock and release an update is in the
[flashing guide](docs/flashing-guide.md).

| Environment | What it is | Deploy? |
|---|---|---|
| `feather_m0` | The buoy (default) | Yes |
| `feather_esp32s3_shore` | The shore station | Yes |
| `feather_m0_bench` | Buoy that samples and transmits every 60 s | Never |
| `feather_m0_wdt_test` | Bench build that hangs once, to prove the watchdog reset | Never |
| `feather_m0_rx` | Bench receiver on a second Feather M0 | Never |
| `feather_m0_downlink`, `feather_esp32s3_shore_downlink`, `feather_esp32s3_shore_link_check` | Compile checks with public example keys (CI) | Never |
| `scout_boot` | The OTA boot stub; embedded by `tools/make_boot_image.py` | Not on its own |
| `native` | Host unit tests | — |

## What has run on hardware

| Part | Evidence |
|---|---|
| Feather M0, DS18B20, SHT40, PCF8523 | Bench sketches: [RR-25](../hardware/test/rr-25-controller-and-sensor-bring-up-2026-10-29.md) (Pass); probe in water: [RR-26](../hardware/test/rr-26-ds18b20-water-step-response-2026-11-03.md), [RR-28](../hardware/test/rr-28-ds18b20-ice-point-rerun-2026-11-04.md) (Partial, accuracy not checked) |
| Turbidity sensor at 3.3 V | Bench sketch, wired without the power switch: [RR-31](../hardware/test/rr-31-turbidity-sensor-bench-2026-11-15.md) (Partial) |
| Bench buoy build, LoRa, clock set, humidity alarm | [RR-32](../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md) (Partial) |
| Shore receive, WiFi setup page, NTP, console push | RR-32, on the example-key `feather_esp32s3_shore_downlink` build |
| Loss across one desk | 0 of 108 frames: [RR-33](../hardware/test/rr-33-lora-frame-loss-bench-2026-12-05.md) (Pass) |

**No hardware record yet:** the shipped real-key builds, microSD logging
([SCO-152](https://linear.app/scout1/issue/SCO-152)), standby sleep and its current, the watchdog
reset, the sensor power switches, the fixed slot schedule, remote settings and clock correction by
radio, over-the-air updates, two buoys on air, audio capture (the hydrophone has not arrived),
transmit current, airtime and range ([SCO-14](https://linear.app/scout1/issue/SCO-14)).

## How it behaves

- **Standby sleep and fixed schedule** ([SCO-165](https://linear.app/scout1/issue/SCO-165)) —
  SAMD21 deep sleep (`ArduinoLowPower`) woken by the SAMD21's own RTC alarm, which runs from the
  Feather's 32.768 kHz crystal; no wake wire is needed. The PCF8523 is re-read after every wake, so
  the internal RTC only times one interval and drift never accumulates. By default it samples at
  :00 and :30 and transmits the latest reading in three slots (`TX_SLOTS_SOD`: 00:10, 08:10,
  16:10 UTC), so the radio never overlaps a sensor read. A missed slot is skipped, not retried.
- **Two buoys, one shore station** — each buoy sends ((`BUOY_ID` − 1) mod 4) × 30 s after the slot
  ([SCO-224](https://linear.app/scout1/issue/SCO-224)); SCOUT-01 keeps the base times. That needs
  their clocks within 25.5 s of each other, so every accepted downlink corrects the clock toward
  the shore's ([SCO-315](https://linear.app/scout1/issue/SCO-315)): the shore answers each packet
  with a settings or count frame or, if none is due, a signed time frame, and the buoy steps at
  most 30 s per frame.
- **Remote settings** — transmit count, slot phase, reading interval, hydrophone clip, two power
  thresholds, conserve spacing and humidity alert. They are kept in flash, and each packet carries
  their digest so the console can confirm them.
- **Power modes** (`scout_power_mode`, from battery voltage): **NORMAL** (all sensing, transmit in
  every slot) → **CONSERVE** (audio off, transmit in every `conserve_every`-th slot) →
  **CRITICAL** (temperature and logging only). Temperature always logs, and `POWER_CONSERVE` marks
  throttled rows. The threshold defaults are provisional until sleep current and the
  [D-cell pack](../docs/decisions/0007-primary-cell-power-source.md) are measured.
- **Watchdog** — the SAMD21 WDT (`Adafruit_SleepyDog`, ~16 s) guards each active cycle and init. It
  is off during standby, whose interval is far longer, and re-armed on wake. A watchdog reset is
  detected at boot (`PM->RCAUSE`) and logged.
- **State across resets** — `record_seq` and `last_tx_epoch` live in a no-init RAM section
  (magic-guarded), so a watchdog or system reset keeps the counter and does not re-send a slot. A
  full power loss still restarts `record_seq` at 0: the PCF8523 has no user NVRAM, and keeping the
  counter in SD or flash was declined to avoid wear. `resume_seq` in the boot log shows it.
- **Delivery** — CR 4/8 error correction and **one copy per slot** (`SCOUT_LINK_REPEATS_NORMAL`;
  3 copies until 2026-10-23, [SCO-21](https://linear.app/scout1/issue/SCO-21)). The three slots 8 h
  apart give the time diversity, and the buoy never waits for an acknowledgement of a reading. A
  lost packet costs timeliness, not data, because the full record is on the SD card; ACKed
  retransmission would risk an avalanche across several buoys. CONSERVE sends one copy, CRITICAL
  none. The shore deduplicates on `(buoy_id, record_seq, timestamp)`. `scout_link` holds the
  policy, with a test that the repeat schedule cannot outrun the watchdog.
- **Radio** — **BW 500 kHz · SF12 · CR 4/8 · +11 dBm**. Widened from BW125/SF7 on 2026-09-01
  because 47 CFR §15.247 requires either ≥ 500 kHz bandwidth or ≥ 50-channel hopping, and the old
  single-channel setting met neither ([SCO-19](https://linear.app/scout1/issue/SCO-19)). See
  `src/drivers/lora_link.h` and [`facts.md`](../docs/hub/facts.md).

## Notes

- **The packet layout is the contract with the shore station.** `lib/scout_packet` mirrors
  `shore/scout_shore/packet.py` exactly; `test_packet` enforces it against a golden vector
  generated by the Python side. Change one, change both, and bump `SCOUT_PACKET_VERSION`.
- The CSV log format is specified in
  [data-schema.md](../docs/engineering/data-schema.md) — the writer↔reader contract with
  `analytics/`.
- Pure-logic code stays in `lib/` (no Arduino includes) so it compiles and tests on the host.
