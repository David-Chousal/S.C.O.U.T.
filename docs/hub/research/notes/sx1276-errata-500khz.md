# SX1276 errata §2.1 — the 500 kHz receiver sensitivity fix

> Reading note · part of the [Knowledge Hub](../../README.md) library.
> Source row: [`sx1276-errata`](../sources.md#lora-phy--radio-engineering) · corroborated in [Adafruit_CircuitPython_RFM9x #51](https://github.com/adafruit/Adafruit_CircuitPython_RFM9x/issues/51) and Semtech's own [SX1276Lib driver](https://os.mbed.com/teams/Semtech/code/SX1276Lib/file/7f3aab69cca9/sx1276/sx1276.cpp/) · ❓ access unverified

**What it says.** Errata note §2.1, *Sensitivity Optimization with 500 kHz Bandwidth*: when the LoRa
bandwidth is **≥ 500 kHz**, two registers must be written to reach the datasheet
sensitivity —

| Register | Value at BW ≥ 500 kHz | Value otherwise |
|---|---|---|
| `0x36` (RegHighBwOptimize1) | `0x02` | `0x03` |
| `0x3A` (RegHighBwOptimize2) | `0x64` | chip-selected automatically |

Semtech's reference driver applies exactly this branch, which is the strongest corroboration
available given the errata PDF itself was not retrievable.

**Why it matters to S.C.O.U.T.** The [modem change to BW500](../../../research/fcc-915-mhz-compliance.md)
puts the link squarely in the band this erratum applies to. **It is a receive-side optimization**, and
that asymmetry is the whole point of this note:

- The **buoy** needs these writes only for its listen window. `lora_link.h` makes them when built with
  `SCOUT_DOWNLINK`, on in the shipped build since 2026-11-04.
- The **shore station is the main receiver**, so it always needs them, and `shore_main.cpp` makes them.
  Skipping them there costs sensitivity
  silently, on the exact side of the link that has none to spare: the buoy's antenna sits centimetres
  above conductive seawater and the shore station is the only end that can be given a good antenna and
  height.

The first bench run logged `errata=applied` on the shore
([RR-32](../../../../hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md)). The Python
fallback records the need in `shore/scout_shore/receiver.py`'s docstring.

**Caveat / how to use it.** Applied and receiving on the bench, but the sensitivity gain is unmeasured
([SCO-98](https://linear.app/scout1/issue/SCO-98)). Two specific risks:

- The datasheet **names but does not specify** these registers. Since Rev 6 (January 2019) it lists
  `0x36` and `0x3A` as `RegHighBwOptimize1/2`, "Optimization for 500 kHz bandwidth. See errata note"
  ([Rev 7 PDF](../../../../hardware/datasheets/semtech-sx1276-77-78-79-lora-transceiver.pdf), checked
  2026-10-16), so the values above still come only from the errata and Semtech's driver. The
  datasheet's own reset values for them disagree between tables (0x00 vs 0x20); don't rely on them.
  **Writing them from RadioHead is direct:** `spiWrite` is public on `RHSPIDriver`, which `RH_RF95`
  inherits (`RHSPIDriver.h`, checked 2026-10-19), so no subclass is needed. An earlier version of
  this note said otherwise. The bench receiver (`firmware/src/bench_rx/`) applies both writes.
- If a BW500 range test disappoints, **check this before blaming the modem choice.** A receiver
  missing the erratum will underperform its datasheet sensitivity, which would look exactly like the
  BW500 decision having been wrong when it was not.
