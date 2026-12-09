# Readings per Wake

> **Summary** — How many temperature and turbidity readings to take at each 30-minute wake
> ([SCO-320](https://linear.app/scout1/issue/SCO-320), [SCO-319](https://linear.app/scout1/issue/SCO-319)).
> **Proposed, not decided:** start the power runs from a median of 30 turbidity reads over 3 s and
> 3 temperature reads. Every energy figure here is a calculation, not a measurement. Written 2026-12-02.

---

## Today

The firmware takes **one** turbidity `analogRead` and **one** DS18B20 conversion per wake, after a
500 ms warm-up ([`main.cpp`](../../firmware/src/main.cpp), `sample_and_log`).

## What published guidance says

| Source | What it says | Limit for S.C.O.U.T. |
|---|---|---|
| [IOOS QARTOD ocean optics manual](https://doi.org/10.25923/v9p8-ft24), §2.2.1 | Sensors may sample at a high rate or in bursts (for example 1 Hz) to produce the transmitted value; the burst's statistics, such as standard deviation, can serve as quality checks | No required count or length |
| [USGS TM 1-D3](https://doi.org/10.3133/tm1D3) (Wagner et al., 2006) | Statistics such as median over a few seconds of turbidity readings can reduce variability; smoothing can also hide true changes | Written for freshwater stations; no required count |
| [Morgan et al., 2020](https://doi.org/10.3389/fmars.2020.571256) | Reef turbidity logged every 10 min as 30 s bursts at 12 Hz | A different, backscatter instrument with its own power budget |
| [NOAA NCRMP reef temperature loggers](https://doi.org/10.7289/v5ks6pv2) | Sample every 1 to 20 min, published as hourly averages ([note](../hub/research/notes/noaa-ncrmp-str-2018-dataset.md)) | Cadence from the dataset, not a burst rule |

**No source found sets a required number of readings.** The count has to come from our own data.

## What several readings can and cannot fix

- **Turbidity:** a burst helps with passing particles, bubbles and ADC noise. This is where it is worth the power.
- **Temperature:** in [RR-26](../../hardware/test/rr-26-ds18b20-water-step-response-2026-11-03.md) a settled bath spanned one
  0.0625 °C step, and the probe's time constant in water is about 12 to 13 s. Three readings with a median reject a
  glitch; more add little on the bench. Tank water is not the ocean, so this needs checking in seawater.
- **A passing cold current** lasts far longer than a burst, so a burst cannot filter it out, and it is real
  data. Telling it apart takes the neighbouring wakes (or a shorter wake interval) in shore-side analysis.

## Energy estimate

Assumptions: turbidity on-time costs 82.3 mA (11 mA processor plus **71.3 mA, the old SEN0189 figure**, used as a
high stand-in because the Grove sensor's current is unmeasured, [SCO-153](https://linear.app/scout1/issue/SCO-153)); each extra
temperature conversion is 0.75 s at 12.5 mA with the turbidity rail off; 48 wakes a day; baseline 16.2 mAh/day and
two D cells at 23,800 mAh usable ([Power Budget Update](power-budget-update-2026-10-05.md)). One turbidity read
is treated as zero added time.

| Case | Turbidity burst (10 Hz) | Temperature reads | Added mAh/day | Total mAh/day | Two D cells |
|---|---|---|---|---|---|
| A, base | 1 read | 1 | 0 | 16.2 | 1,469 days |
| B | 10 reads, 1 s | 3 | 1.35 | 17.6 | 1,356 days |
| **C, proposed** | 30 reads, 3 s | 3 | 3.5 | 19.7 | 1,206 days |
| D | 100 reads, 10 s | 5 | 11.5 | 27.7 | 860 days |
| E, extreme | 300 reads, 30 s | 10 | 34.1 | 50.3 | 473 days |

## Proposal

1. Make both counts and the read spacing firmware settings, so the bench cases need no rebuild.
2. Report the **median** in the existing raw fields, so the radio packet does not change. Log the burst's minimum,
   maximum or spread on the SD card if David agrees to the schema change.
3. Bench in air for power (cases A, C and E at least). Air cannot show which count removes noise: record raw bursts
   from **water** (still, stirred, with sediment) and compare the spread of the median at 1, 10, 30 and 100 reads. Pick the
   smallest count beyond which the spread stops improving.
4. Write the pass mark in a [test record](test-record-template.md) before the first run.

## Firmware cautions

- The watchdog is 16.4 s (`WDT_TIMEOUT_MS`). Cases D and E need it fed inside the burst.
- Take the extra temperature conversions with the turbidity rail off, if the wiring allows.
- Check that 500 ms is long enough for the Grove output to settle before the first read.
