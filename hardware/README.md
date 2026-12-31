# Hardware — Electrical Design

Schematics, wiring, datasheets, bench sketches and electrical test records for the S.C.O.U.T. buoy.

> **Status (2026-12-31):** the electronics run on the bench as a breadboard build. Temperature,
> turbidity and leak sensing work on the Feather M0, and packets reach the console through the
> shore station. The hydrophone is ordered but has not arrived. Sleep current has not been measured,
> so the power source is still a working decision. The current wiring reference is the **Rev B**
> [Electronics Drawing Set](../docs/engineering/electronics-drawing-set.md). The KiCad schematic in
> this folder is **Rev A**, an earlier design that was never built; see [Rev A history](#rev-a-history).

**Owner:** ECE lead

## Platform: dual (build vs. production)

Per [ADR-0001](../docs/decisions/0001-mcu-and-radio-selection.md) (accepted 2026-08-14) the
project runs two platforms:

- **Build platform** — Adafruit Feather M0 + RFM95 + Adalogger FeatherWing. This is what gets
  wired, tested and deployed for the capstone.
- **Production target (future PCB)** — the discrete ESP32-C3 + SX1262 design in the
  [Engineering Design Document §5–7](../docs/engineering/engineering-design-document.md).
  Documented, not being fabricated. See [Production-target baseline](#production-target-baseline-future-pcb-per-edd).

The shore station uses different parts (ESP32-S3 Feather + LoRa FeatherWing); see
[Shore Station](../docs/engineering/shore-station.md).

## Confirmed hardware (build platform)

Prices, orders and spares are in the [Purchase Log](../docs/planning/purchase-log.md).

| Function | Part | SKU | State |
|---|---|---|---|
| MCU + LoRa radio | Feather M0 with RFM95, 900 MHz (SAMD21G18, SX1276) | Adafruit 3178 | Running on the bench |
| SD logging + clock | Adalogger FeatherWing (microSD + PCF8523) | Adafruit 2922 | Clock checked ([RR-25](test/rr-25-controller-and-sensor-bring-up-2026-10-29.md)); no microSD check on record ([SCO-152](https://linear.app/scout1/issue/SCO-152)) |
| Water temperature | Waterproof DS18B20, 1-Wire, 4.7 kΩ pull-up | Adafruit 381 | Reads in water ([RR-26](test/rr-26-ds18b20-water-step-response-2026-11-03.md), [RR-28](test/rr-28-ds18b20-ice-point-rerun-2026-11-04.md)); ice point still inconclusive |
| Turbidity | Seeed Grove turbidity sensor at 3.3 V, board switch on **A**, no divider. The board sits in the sensor pod | Seeed 101020752 | Reads at 3.3 V, clear water higher than coffee ([RR-31](test/rr-31-turbidity-sensor-bench-2026-11-15.md), Partial); not calibrated |
| Leak detection (inside the housing) | SHT40 humidity + temperature, I²C 0x44 | Adafruit 4885 | Humidity flag shown end to end ([RR-32](test/rr-32-shore-link-and-console-bench-2026-11-17.md)); alert threshold is a placeholder |
| Sensor power switches | High-side P-MOSFETs Q1 (turbidity) and Q2 (hydrophone), gate LOW = on | DMG2305UX in the drawings; Si2301CDS bought in its place, same pinout | Q1 not tested on the bench |
| Hydrophone | Aquarian H2dM, 3.5 mm plug-in power, 6 m cable | — | Ordered, not arrived |
| Power | Two primary Li-SOCl₂ D cells in parallel, no solar and no charging ([ADR-0007](../docs/decisions/0007-primary-cell-power-source.md)) | Cell part not settled, see [Open items](#open-items) | Working decision, still open |

There is no dissolved-oxygen sensor in V1 ([ADR-0005](../docs/decisions/0005-v1-sensing-payload.md)).

### Pin map

From the Rev B drawing set; the firmware's [`config.h`](../firmware/src/config.h) uses the same pins.

| Pin | Use |
|---|---|
| D12 | DS18B20 data |
| A1 | Turbidity signal |
| D11 | Q1, turbidity power (LOW = on) |
| A2 | Hydrophone preamp output |
| A3 | Q2, hydrophone power (LOW = on) |
| D10 | microSD chip select |
| D8, D4, D3 | RFM95 CS, RST, IRQ (on the board) |
| A7 (D9) | Battery divider |
| SDA, SCL | SHT40 and PCF8523 |
| D5, D6 | Free |

## Bench results

| Record | What it showed | Result |
|---|---|---|
| [RR-25](test/rr-25-controller-and-sensor-bring-up-2026-10-29.md) | Feather, DS18B20, SHT40 and clock each answer on USB power | Pass |
| [RR-26](test/rr-26-ds18b20-water-step-response-2026-11-03.md), [RR-28](test/rr-28-ds18b20-ice-point-rerun-2026-11-04.md) | DS18B20 in water: no dropouts, steady to one step; ice bath was not at 0 °C | Partial |
| [RR-31](test/rr-31-turbidity-sensor-bench-2026-11-15.md) | Grove sensor reads at 3.3 V, 0.41 % spread in clear water, lower in coffee | Partial |
| [RR-32](test/rr-32-shore-link-and-console-bench-2026-11-17.md) | Whole chain, buoy to console; 16 of 16 frames valid | Partial |
| [RR-33](test/rr-33-lora-frame-loss-bench-2026-12-05.md) | 0 of 108 frames lost on one desk | Pass (bench loss only) |

## Open items

- **Sleep current is not measured** ([SCO-23](https://linear.app/scout1/issue/SCO-23)). The target is
  < 5 mA; the estimate is about 0.5 mA ([Power Budget Update](../docs/engineering/power-budget-update-2026-10-05.md)).
  It decides battery life, so ADR-0007 stays open until it is known.
  [ADR-0002](../docs/decisions/0002-lifepo4-charging-path.md) (LiFePO₄ charging) is not yet formally superseded.
- **D-cell part number.** The Rev B set and the build plan name the Saft LS33600; the 2026-10-27
  [block diagram](../docs/engineering/drawings/scout-electrical-block-diagram.pdf) and the housing CAD
  use the Tadiran TL5930/T ([SCO-267](https://linear.app/scout1/issue/SCO-267),
  [SCO-158](https://linear.app/scout1/issue/SCO-158)).
- **Never put a primary cell on the Feather's charger.** The deployment board must have its charger IC removed
  ([ADR-0007](../docs/decisions/0007-primary-cell-power-source.md)).
- **Turbidity:** a suspended-particle series and a calibration standard
  ([SCO-271](https://linear.app/scout1/issue/SCO-271)), and the Q1 switch test.
- **Hydrophone front end:** waits for the hydrophone.
- **LoRa:** range, transmit current and airtime are not measured
  ([SCO-155](https://linear.app/scout1/issue/SCO-155)).
- **Custom PCB:** first review in week 1 of winter quarter, sent out by the end of January. The
  protoboard build goes in the water first; the PCB goes in a later, final buoy
  ([SCO-321](https://linear.app/scout1/issue/SCO-321)).

## Contents

```
hardware/
├── schematics/   Rev A KiCad schematic and PDF export (superseded, never built)
├── wiring/       Rev A system interconnect diagram (superseded)
├── datasheets/   Manufacturer documentation, Rev A and current parts
└── test/         Bench test records (rr-*.md), evidence/, bench-sketches/, tools/
```

Rev B drawings are in [`docs/engineering/drawings/`](../docs/engineering/drawings/). No PCB files exist yet.

## Production-target baseline (future PCB, per EDD)

Retained for the eventual custom board; **not** the current build.

| Function | Part | Notes |
|---|---|---|
| Microcontroller | ESP32-C3 | ~400 KB SRAM — enables on-device DSP if ever pursued |
| LoRa transceiver | Semtech SX1262 | Newer generation; lower RX/sleep current than SX1276 |
| MPPT solar charger | TI BQ25570 | Energy harvesting |
| 3.3 V buck regulator | TI TPS62840 | Always-on digital rail |
| 5 V boost regulator | TI TPS61299 | Switched measurement rail |
| Load switches | TI TPS22916 (×2) | Switched peripheral power |
| Audio ADC | TI PCM1808 | I²S audio digitization |
| Flash storage | Winbond W25Q02JV | QSPI, onboard data storage |
| Battery | LiFePO₄ | Sizing pending measured power budget |

## Datasheet / source index

| Ref | Component | Primary sources |
|---|---|---|
| REF-01 | Feather M0 LoRa (900 MHz) — Adafruit 3178 | [Product page](https://www.adafruit.com/product/3178) · [local PDF](datasheets/adafruit-feather-m0-radio-with-lora-radio-module.pdf) |
| REF-02 | Adalogger FeatherWing — Adafruit 2922 | [Product page](https://www.adafruit.com/product/2922) · [local PDF](datasheets/adafruit-adalogger-featherwing.pdf) |
| REF-03 | Waterproof DS18B20 — Adafruit 381 | [Product page](https://www.adafruit.com/product/381) · [chip datasheet](datasheets/maxim-ds18b20-digital-thermometer.pdf). The PTFE version ([3846](https://www.adafruit.com/product/3846)) was the original pick; the 381 is what was bought |
| REF-04 | Grove turbidity sensor — Seeed 101020752 | [Seeed wiki](https://wiki.seeedstudio.com/Grove-Turbidity-Sensor-Meter-for-Arduino-V1.0/); no PDF datasheet is published |
| REF-05 | Turbidity sensor — DFRobot SEN0189 (Rev A only, never bought) | [Product page](https://www.dfrobot.com/product-1394.html) · [wiki](https://wiki.dfrobot.com/Turbidity_sensor_SKU__SEN0189) |

## Rev A history

Rev A was the first schematic (August 2026), kept as the record of that design and its checks. **It
was superseded by Rev B on 2026-10-12 and never built.** Nothing below describes the current buoy.

The native [`scout-reva.kicad_sch`](schematics/scout-reva.kicad_sch) is the authoritative source for
Rev A; the PDF export and the interconnect SVG defer to it. KiCad ERC reported 0 violations and the
connections were checked against manufacturer datasheets. That is schematic verification, not a
physical test.

What changed from Rev A to Rev B:

| Item | Rev A | Rev B (current) |
|---|---|---|
| Turbidity | DFRobot SEN0189 at 5 V through a 10 kΩ/20 kΩ divider to A1 | Seeed Grove 101020752 at 3.3 V, straight to A1 |
| DS18B20 data pin | D5 | D12 (the KiCad file still says D5) |
| Power | 3.7 V LiPo + Adafruit PID 6106 charger and 5 V boost | Two primary D cells, 3.3 V rail only |
| Sensor switching | None | P-MOSFETs on D11 and A3 |
| Hydrophone | Left out on purpose | Aquarian H2dM and a 3.3 V preamp |

Rev A connections, as verified:

- **DS18B20:** powered from `3V3`; data to Feather `D5` (`TEMP_DATA`); 4.7 kΩ pull-up to `3V3`.
- **SEN0189:** powered from `SYSTEM_5V`; output (`TURB_RAW`) through the divider to `A1`
  (`TURB_DATA`), scaling about 0–4.5 V down to about 0–3.0 V. The divider does not invert, and the
  sensor's output falls as turbidity rises. An earlier firmware mismatch (it read `A0`) was fixed in
  [SCO-85](https://linear.app/scout1/issue/SCO-85),
  [PR #103](https://github.com/David-Chousal/S.C.O.U.T./pull/103).
- **Adalogger:** SPI for the microSD with chip-select on `D10`; PCF8523 on I²C.
- **Power:** LiPo (PKCELL LP503035) through PID 6106, a BQ25185 charge stage feeding a TPS61023 boost
  that gives a regulated 5 V to the Feather's `VBUS` and the SEN0189. An earlier pass assumed about
  4.5 V from the bare BQ25185's spec. Accepted for the Rev A prototype only in
  [ADR-0006](../docs/decisions/0006-rev-a-battery-chemistry.md).
- **Known Rev A gaps:** the Feather's `BAT` pin was unconnected, so the pack voltage could not be read
  ([SCO-83](https://linear.app/scout1/issue/SCO-83)), and the PKCELL datasheet warns that its plug may
  be reversed ([SCO-84](https://linear.app/scout1/issue/SCO-84)).
