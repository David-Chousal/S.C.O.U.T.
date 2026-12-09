# LoRa Link — Bench Frame-Loss Run, 100+ Frames, 2026-12-05

## One-page summary

|  |  |
|---|---|
| **Test ID / status** | RR-33 · Pass (bench loss metric: 108 of 108 frames received, 0 missing; range, TX current and airtime still not measured, so R-11 stays Partial) |
| **Date, duration, who** | 2026-12-05 21:50 to 2026-12-06 00:01 PST (≈ 2 h 10 min, of which 23 min the receiver was unplugged), Isabella Rodriguez (with Claude for the logger, analysis and this record) |
| **Requirement tested** | R-11 link to shore, the "< 1 % loss over 100+ frames" bench part; runbook Stage 4a ([Requirements Test Matrix](../../docs/engineering/requirements-test-matrix.md)) |
| **Tracking issue** | [SCO-155](https://linear.app/scout1/issue/SCO-155), [SCO-24](https://linear.app/scout1/issue/SCO-24) |
| **Record kind** | Prospective: the pass mark is the R-11 matrix row (committed 2026-10-30) and the runbook Stage 4a PASS list, both written before this run; the step that was still open in [RR-32](rr-32-shore-link-and-console-bench-2026-11-17.md) (its M4) |

**Question.** Over a run of 100+ frames, does the ESP32-S3 shore station receive every frame the
bench buoy sends over LoRa, so the loss is under 1 %?

**What we measured and the pass mark.**

| Parameter (unit) | Instrument | Pass if | Measured | Verdict |
|---|---|---|---|---|
| Frames valid | S3 `RX` / `OK` lines (length, CRC, version checked on the S3) | Every frame `OK`, 46 B | 108 of 108 `RX len=46` → `OK buoy=1` | Pass |
| Loss (%) | `seq` gaps while the receiver was listening | < 1 % over 100+ frames | 0 missing of 108 expected (0.00 %) | Pass |
| Cadence | Logger timestamps | One frame a minute | About 60 s between received frames within each listening session (59 s and 61 s seen at seq 120 to 122; the offline gap excluded) | Pass |
| Flags | `flags` field | `0x0300` (transmit count 3, no faults) | `0x0300` on all 108 | Pass |
| RSSI / SNR (dBm / dB) | S3 `RX` line | Record with distance | −35 to −18 dBm (mean −25.8), SNR 5 to 8; distance Not recorded (same desk) | Recorded |
| Airtime, TX current, range | — | ≈ 0.76 s; ≤ 100 mA; ≥ 500 m | — | Not measured |

**How and steps.** Same boards, antennas and builds as RR-32, both on one desk. The S3's USB serial
(COM6) was logged to a file with a timestamp on every line by a PowerShell serial reader for
110 min; no WiFi (hotspot off), so nothing went to the console. The shore cable came out at
23:13; the buoy kept sending, power source not recorded; logging restarted at 23:36 for 25 min. Loss = missing
`seq` numbers while the receiver was listening.

**Result.** All 108 frames sent while the shore station was listening arrived valid, one a minute,
at −35 to −18 dBm, with `0x0300` on every one. Frames 85 to 107 were sent while the shore station
was unplugged and are excluded as receiver-offline, not radio loss.

**Does not establish.**

- Loss at any distance beyond one desk, or in water; TX current, airtime or range.
- That loss is below 1 % with statistical confidence: 0 of 108 bounds it at 2.7 % (exact one-sided binomial, 95 %; the rule of three gives 2.8 %).
- The shipped (real-key) builds, the slot schedule, or the console path (tested in RR-32).

**Decision.** Good enough for the bench loss metric; stop. R-11 stays Partial. Next: TX current
with a meter, then outdoor range ([SCO-14](https://linear.app/scout1/issue/SCO-14)).

---

## Part A — Plan (write and date before the run)

### A1. Purpose and risk retired
RR-32 showed the whole chain works but measured only 16 frames, too few for the R-11 loss figure.
A link that drops frames now and then (radio timing, a busy S3, a CRC fault) would not show in 16
frames but would cost readings in the field. This run measures loss over 100+ frames on the bench,
before range adds its own losses.

### A2. Hypothesis
If both radios are on the same desk with their antennas, then every frame the bench buoy sends is
received and validated by the shore station, because the signal is far above the receiver floor
and the shore firmware handles one frame a minute with time to spare.

### A3. Parameters measured

| Parameter | Unit | Instrument / method | Resolution | Uncertainty | Calibrated / checked (date) |
|---|---|---|---|---|---|
| Frame validity | — | S3 `RX`/`OK` lines (length, CRC, version) | per frame | — | Shore codec unit-tested |
| Loss | % | `seq` gaps while logging | 1 frame | 0 of N bounds loss at 3/N (95 %) | — |
| Cadence | s | Laptop clock on each logged line | 1 s | ± 1 s (serial buffering) | — |
| RSSI, SNR | dBm, dB | SX1276 registers via RadioHead | 1 dBm, 1 dB | Not characterised | Not calibrated |

### A4. Variables

| Kind | Variable | Value or range |
|---|---|---|
| Varied (independent) | Number of frames (time) | 100+ frames |
| Held fixed (controlled) | Boards, antennas, positions on the desk, 915 MHz modem settings, builds | Same through the run |
| Measured (dependent) | Frames received, `seq` gaps, RSSI, SNR, flags | See B2 |

### A5. Success metric (locked)

| # | Metric | Check | Pass if | Why this number | Source (spec, standard, model) |
|---|---|---|---|---|---|
| M1 | Frames valid | Present | Every frame decodes with a valid CRC, 46 B | Packet v5 is 46 B | R-11 row; runbook Stage 4a PASS |
| M2 | Loss | Accurate | < 1 % over 100+ frames | R-11 | R-11 row; runbook Stage 4a PASS |
| M3 | Cadence | Plausible | One frame a minute | The bench build sends every 60 s | Runbook Stage 4a PASS |
| M4 | Flags | Plausible | `0x0300` with no fault bits | Transmit count 3 and a healthy buoy | RR-32 |
| M5 | RSSI and SNR | Other | Record with the distance | Range curve later | Runbook Stage 4a PASS |
| M6 | Airtime, TX current | Accurate | ≈ 0.76 s; ≤ 100 mA | Power budget | R-11 row |

Locked on: 2026-10-30 (R-11 row of the requirements test matrix, commit `7dbcf68`); M4 from RR-32 (2026-11-17), before this run.

### A6. Article, setup and sampling

| Item | Value |
|---|---|
| Design revision / file | As flashed for RR-32 (firmware `main` at `88e16c8`): buoy `feather_m0_bench`, shore `feather_esp32s3_shore_downlink` (example keys, bench only). Not reflashed for this run |
| Material and print settings | n/a |
| Configuration | As RR-32: Feather M0 RFM95 + Adalogger with DS18B20, SHT40 and the Grove turbidity sensor on A1; ESP32-S3 Feather + RFM95W FeatherWing on 8 jumpers (CS 10, RST 11, IRQ 9); 915 MHz coil springs on both |
| Conditions | Indoors, both boards on one desk, USB power from one laptop (buoy also has its LiPo) |
| Sample size and replication | One buoy, one station; 108 frames |
| Control / reference article | None |
| Reference instrument or standard | None (frame contents checked by the shore codec) |
| Expected values | One `OK buoy=1` a minute; `flags=0x0300`; RSSI far above −120 dBm |
| Before you start (go/no-go) | Both boards enumerate (M0 COM5, S3 COM6); antennas on |
| Data path | S3 USB serial COM6, 115200, read by a PowerShell `SerialPort` reader that stamps each line with the laptop time and appends to a file; then a script counts `seq` and writes one CSV row per frame |
| Stop and abort conditions | A board too hot to touch; frames that stop arriving |
| Safety | USB power only; bench only, per runbook G10 |

### A6a. Hazards, damage risks and failure modes

| What could go wrong | What happens | How you would notice | Fix or prevention |
|---|---|---|---|
| A cable is knocked out | Receiver offline; looks like loss | Log stops; port closed | Count only while logging; mark the gap |
| Laptop sleeps | Logging stops | Gap in log time | Keep-awake on; lid open |
| S3 runs warm (WiFi retrying) | None at bench power | Touch | Touch test; unplug if too hot to hold |

### A7. Procedure

**Prerequisites checklist.** Both boards as left after RR-32; laptop with the logger script; no other program holding COM6.

| Step | Action | Record | Expected | Done |
|---|---|---|---|---|
| 1 | Plug both boards in; check the ports | Port list | COM5 and COM6 | ☑ |
| 2 | Start the logger on COM6 for 110 min | Log file | First `OK buoy=1` within a minute | ☑ |
| 3 | Leave the boards untouched | — | One frame a minute | ☑ (D-01) |
| 4 | Count `seq` and decode each frame | CSV | 100+ frames, no gaps | ☑ |

### A8. Analysis plan
Parse every `RX` and `OK` line; list the `seq` numbers received; expected = every `seq` from the
first to the last, minus any window when the receiver was not logging; loss = missing / expected.
Decode the turbidity ADC from bytes 13–14 of the hex (it is not printed on the `OK` line).

### A9. Curve required

| Curve | Axes and units | Standard or model compared against | Range to cover | Acceptance for the fit |
|---|---|---|---|---|
| None, pass/fail test | — | — | — | Loss is a count; the RSSI-against-distance curve belongs to the range test |

### A10. Review and open questions

| Reviewer | Sent (date) | Feedback | Change made to Part A |
|---|---|---|---|
| Integration runbook (David) | Stage 4a PASS list before RR-32 | Not recorded | None |

Open question (team): whether a 0-of-108 result is enough for R-11, or whether the outdoor run should
also log 300+ frames, which would bound loss under 1 % at 95 %.

## Part B — Execution log (fill during the run)

### B1. Run record

| Item | Value |
|---|---|
| Start / end (date, time) | 2026-12-05 21:50:34 PST logger start, first frame 21:50:49; receiver offline 23:13 to 23:36; last frame 2026-12-06 00:00:47 PST |
| Operator | Isabella Rodriguez |
| Ambient conditions | Indoors; 22.5–23.3 °C at the DS18B20 |
| Instrument serials / IDs | Buoy SCOUT-01 (ID 1) on COM5; shore station on COM6 |

### B2. Raw data

Full log (hotspot name replaced by `<hotspot>`): [`lk-loss-log-2026-12-05.txt`](evidence/rr-33-2026-12-05/data/lk-loss-log-2026-12-05.txt);
one row per frame: [`lk-loss-frames-2026-12-05.csv`](evidence/rr-33-2026-12-05/data/lk-loss-frames-2026-12-05.csv).

| Time (PST) | Run / sample | Reading or observation | Reference value | Note |
|---|---|---|---|---|
| 21:50:49–23:12:48 | seq 2–84 (83 frames) | All `OK`, 60 s apart, `0x0300`, −35 to −18 dBm | — | seq 1 not captured: the buoy had just been powered up and sent it before the logger started; not counted |
| 23:13–23:36 | — | No lines; COM6 port closed; COM5 not seen | — | Shore cable came out (D-01) |
| 23:36:23 | Logger restart | `# shore loss run start …` | — | Appended to the same file |
| 23:36:48–00:00:47 | seq 108–132 (25 frames) | All `OK`, 60 s apart, `0x0300` | — | Buoy kept sending; power source unknown (M0 USB state not recorded) |
| Whole run | Sensors | 22.50–23.25 °C; turbidity ADC 1903–1954; battery 4.073–4.092 V | — | SHT40 read every frame (no `HUMIDITY_FAIL`) |
| Throughout | S3 | `wifi: joining <hotspot>` every ≈ 30 s | — | Hotspot off; no console pushes. S3 warm, can hold a finger on it |

### B3. Deviations

| Time | What differed from A7 | Why | Effect on validity |
|---|---|---|---|
| 23:13–23:36 | D-01: shore USB cable out for 23 min; frames seq 85–107 sent but not received | Cable knocked out | Excluded from expected as receiver-offline; 108 frames remain, still 100+ |
| 23:36 | D-02: logger restarted for 25 min instead of one 110 min run | To reach 100+ frames after D-01 | None |
| Whole run | D-03: WiFi hotspot off | Not needed for loss | No console path in this run (shown in RR-32) |

## Part C — Results and decision (fill after)

### C1. Result against the metric

| Metric (from A5) | Measured | Margin | Verdict |
|---|---|---|---|
| M1 frames valid | 108 / 108, all 46 B | — | Pass |
| M2 loss | 0 of 108 (0.00 %) | Meets < 1 %; 95 % upper bound 2.7 % (exact one-sided binomial) | Pass |
| M3 cadence | 60 s every step | — | Pass |
| M4 flags | `0x0300` on all 108 | — | Pass |
| M5 RSSI / SNR | −35 to −18 dBm, SNR 5–8, same desk | — | Recorded |
| M6 airtime, TX current | — | — | Not measured |

**Overall:** Pass for the bench loss metric; no frame was lost while the receiver was listening.

### C2. Curve and analysis

No curve. Expected = 131 `seq` values (2 to 132) minus the 23 sent while the receiver was offline
(85 to 107) = 108; received = 108; missing = 0. With 0 losses in 108 frames, the true loss is below
2.7 % at 95 % confidence (exact one-sided binomial; the rule of three gives 2.8 %), so "< 1 %" is met as measured but not proven
statistically. RSSI spread 17 dB with the boards still, as in RR-32. The turbidity ADC stayed within
1903–1954 (sensor in air, unchanged), a sign the reading is stable over two hours.

### C3. Validity and limits

- **Sources of error:** one desk distance; logger timestamps are the laptop's, not the buoy's.
- **What this does establish:** the radio link, the shore validation and the S3 serial path did not drop a single frame in 108 at short range; the buoy kept sending after the shore cable came out; the sequence numbers do not show its power source (the M0 USB state was not recorded).
- **What this does not establish:** loss with distance, water or interference; TX current; airtime; range; the real-key builds; the console path (RR-32).
- **Not recorded or shortcut taken:** the distance between the boards; whether the M0 USB was also disconnected at 23:13 or only stopped enumerating; no photo of the setup.

### C4. Decision

| Question | Answer |
|---|---|
| Good enough to stop redesigning? | Yes for bench loss |
| Design change driven by this test | None |
| Re-run needed? | No on the bench; log 300+ frames in the outdoor range test |
| Next test | TX current with a meter, then outdoor range ([SCO-14](https://linear.app/scout1/issue/SCO-14)) |
| Issues filed | None new |

### C5. Evidence and traceability

- Data: [`lk-loss-log-2026-12-05.txt`](evidence/rr-33-2026-12-05/data/lk-loss-log-2026-12-05.txt), [`lk-loss-frames-2026-12-05.csv`](evidence/rr-33-2026-12-05/data/lk-loss-frames-2026-12-05.csv)
- R-11 → this test → [SCO-155](https://linear.app/scout1/issue/SCO-155); earlier: [RR-32](rr-32-shore-link-and-console-bench-2026-11-17.md) (the chain and its 16-frame run)

Format: [Test Record Template](../../docs/engineering/test-record-template.md). Index: [risk-reduction register](../../mechanical/test/risk-reduction-register.md).
