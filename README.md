# S.C.O.U.T.

**Santa Clara Oceanic Utilities Transmitter**: a low-cost, battery-powered buoy that monitors
shallow coastal water and radios its readings to shore.

[![CI](https://github.com/David-Chousal/S.C.O.U.T./actions/workflows/ci.yml/badge.svg)](https://github.com/David-Chousal/S.C.O.U.T./actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Website](https://scoutscu.com) · [Team console](https://console.scoutscu.com) ·
[Documentation](docs/README.md) · [Current status](docs/hub/status.md)

<p align="center">
  <img src="analytics/telemetry/site/static/img/buoy/ta10-hero-1000.webp" width="460"
       alt="Render of the current S.C.O.U.T. buoy: a squat printed float with four hanging loops on top, stabilizing fins around the base and a draft scale on the side">
</p>

S.C.O.U.T. is a Santa Clara University Senior Design Capstone (2026–2027). Coral reef health is
its first mission, with a first deployment planned in Hawaii in spring 2027. **It is a working
bench prototype, not yet a deployed instrument.**

**Contents:** [Why](#why-it-exists) · [How it works](#how-it-works) · [Status](#status) ·
[Quick start](#quick-start) · [Analysis](#what-happens-to-the-data) · [Repository](#repository-layout) ·
[Data](#data) · [Documentation](#documentation) · [Contributing](#contributing) · [Team](#team)

---

## Why it exists

Satellites watch reefs from above, but their readings degrade in shallow water near the coast,
where the seabed reflects light and conditions change over short distances. Those are the places
many reefs live. Three NOAA coral reef researchers interviewed for this project pointed to the same
gap: **affordable measurements taken in the water**, to check and complement the monitoring that
already exists ([interviews](docs/research/stakeholder-interviews.md)).

S.C.O.U.T. is designed around that gap:

| Design target | Value |
|---|---|
| Unattended deployment | 1 year or more |
| Total system cost | Under $5,000 |
| Deployment depth | 2–5 m, with seals designed for 5 m |
| Radio range to shore | About 2 km line of sight (published figure; not yet measured over seawater) |
| Infrastructure at the buoy | No cellular service, internet or solar panel |

These are targets, not results. The canonical values and their sources are in
[Canonical Facts](docs/hub/facts.md).

## How it works

```mermaid
flowchart LR
    subgraph buoy["Buoy"]
        sensors["Temperature<br/>Turbidity<br/>Hydrophone"] --> mcu["Feather M0<br/>sleep, sense, log, send"]
        power["Two lithium D cells<br/>(working plan)"] --> mcu
        mcu --> sd["microSD<br/>full log and raw audio"]
    end
    mcu -- "LoRa, 46-byte packet<br/>3 times a day" --> shore["Shore station<br/>ESP32-S3"]
    shore -- "WiFi" --> console["Team console<br/>charts, alerts, settings"]
    console -. "settings" .-> shore
    shore -. "settings and time" .-> mcu
```

1. **Sense.** The buoy wakes about every 30 minutes to read water temperature and turbidity. A
   hydrophone is designed to record one minute of reef sound three times a day. A humidity sensor
   inside the housing gives early warning of a leak.
2. **Log.** Every reading is saved to a microSD card on the buoy, so a lost radio packet does not
   mean lost data.
3. **Send.** Three times a day it sends one small packet over LoRa, a long-range, low-power radio.
   Raw audio stays on the card because it is far too large to send; the packet carries a 14-byte
   summary of the sound instead ([ADR-0010](docs/decisions/0010-acoustic-summary-over-lora.md)).
4. **Relay.** The shore station receives the packet and forwards it over WiFi. It can also send
   settings and clock corrections back to the buoy.
5. **Read.** The team console charts the readings, tracks heat stress and emails alerts.

When the battery runs low, the buoy sends less often before it gives up any local logging.

The main parts of the current build:

| Part | Choice | Why |
|---|---|---|
| Buoy controller and radio | Adafruit Feather M0 with RFM95 LoRa | [ADR-0001](docs/decisions/0001-mcu-and-radio-selection.md) |
| Shore station | Adafruit ESP32-S3 Feather with a LoRa FeatherWing | [Shore station](docs/engineering/shore-station.md) |
| Sensors | DS18B20 (temperature), Seeed Grove (turbidity), Aquarian H2dM (hydrophone) | [ADR-0005](docs/decisions/0005-v1-sensing-payload.md) |
| Power | Two primary lithium D cells, no solar; final once sleep current is measured | [ADR-0007](docs/decisions/0007-primary-cell-power-source.md) |
| Body | One-piece 3D-printed PETG float around a sealed electronics housing | [Mechanical](mechanical/README.md) |
| Mooring | Existing moorings where possible, otherwise a mushroom anchor placed clear of coral | [ADR-0004](docs/decisions/0004-reef-safe-anchoring-and-mooring.md) |

## Status

*As of 2026-12-31. [Project Status](docs/hub/status.md) is updated continuously and wins if the two
ever differ.*

On 2026-11-17 the whole chain ran on the bench for the first time: buoy, LoRa, shore station, WiFi,
console ([test record](hardware/test/rr-32-shore-link-and-console-bench-2026-11-17.md)). On
2026-12-20 an empty, coated float went into salt water at Kaneohe, Hawaii, for a four-week soak
([test record](mechanical/test/rr-34-kaneohe-slip-float-2026-12-20.md)).

| Area | State | Next |
|---|---|---|
| Electronics | 🟡 Temperature, humidity and radio running on the bench | Hydrophone arrival, sleep-current measurement, PCB review |
| Firmware | 🟡 Sensing, logging, sending and remote settings written and unit-tested | Bench-test remote settings and over-the-air updates |
| Shore station | 🟡 Receives packets and pushes them to the console over WiFi | Range test, two buoys on air together |
| Mechanical | 🟡 Printed float in soak testing | Inspect the soaked float, prove the housing seals |
| Team console | 🟢 Live | Ongoing features |
| Analysis pipelines | 🟢 Working on published and simulated data | Run on S.C.O.U.T.'s own field data |
| Field deployment | ⚪ Not started | Local field prototype, then Hawaii |

**Roadmap**

| Phase | Window |
|---|---|
| 0. Kickoff | Aug – Sep 2026, complete |
| 1. Subsystem bring-up | Sep – Oct 2026, complete |
| 2. System integration | Oct 22 – Dec 6, 2026, still open |
| 3. Enclosure and waterproofing | Nov 30, 2026 – Jan 15, 2027 |
| 4. Field prototype | Jan 18 – Feb 26, 2027 |
| 5. Hawaii preparation | Mar 1 – 19, 2027 |
| 6. Hawaii deployment | Mar 22 – May 28, 2027 |

Details are in the [Team Timeline](docs/planning/team-timeline.md). What is still undecided is in
[Open facts](docs/hub/facts.md#open-facts-deliberately-not-settled-yet).

## Quick start

You can run the data path and both analysis pipelines without any hardware. You need Python 3 and a
clone of this repository, which includes about 250 MB of sample audio.

**Simulate a buoy and analyze its readings.** This creates 90 days of readings, passes them through
the real packet format into daily CSV files, then checks quality, heat stress and trends:

```bash
cd shore
pip install -r requirements.txt
python scripts/run_loopback.py --count 4320 --out ./data
cd ../analytics
python run_telemetry.py --source ../shore/data --mmm 27.6
```

`--mmm` is the site's normal warmest-month water temperature in °C, the baseline for heat stress.

**Score real reef recordings.** From the repository root:

```bash
cd analytics
pip install -r requirements.txt
python run_pipeline.py --audio-dir data/longitudinal/201708_20170801 --output data/processed/results.csv
```

To build the firmware, see [`firmware/`](firmware/README.md). To run the console locally, see
[`console/`](console/README.md).

## What happens to the data

**Water readings.** The [telemetry pipeline](docs/analysis/telemetry-methodology.md) flags bad
readings, then computes Degree Heating Weeks, NOAA Coral Reef Watch's measure of accumulated heat
stress, and the matching bleaching alert level. It also looks for long-term trends and unusual
turbidity.

**Reef sound.** Healthy reefs are noisy: shrimp snap and fish call. The
[acoustic pipeline](docs/analysis/coral-bioacoustic-methodology.md) computes five published sound
indices per recording, combines them into one score and tests for change over months. It treats
200–1,000 Hz as a mixed band, because the usual two-way split counted fish choruses as engine noise.
Scores compare recordings within a session, not across sessions.

![Three panels: a tenth of a second of raw reef sound, the same recording split into boat, fish and reef-life pitch bands, and one score per recording over an evening](assets/diagrams/reef-sound-to-health-figure-2026-11-30.png)

*Recordings from Sesoko Island, Japan, not from a S.C.O.U.T. buoy.*

## Repository layout

| Folder | Contents |
|---|---|
| [`firmware/`](firmware/README.md) | Buoy and shore station firmware (C++, PlatformIO) |
| [`shore/`](shore/README.md) | Packet decoding, buoy simulator and USB data path (Python) |
| [`analytics/`](analytics/README.md) | Acoustic and telemetry pipelines, and the public website generator (Python) |
| [`console/`](console/README.md) | Team console (Cloudflare Workers, D1, Next.js) |
| [`chatbot/`](chatbot/README.md) | Backend for Fred, the website's chat assistant (Cloudflare Worker) |
| [`hardware/`](hardware/README.md) | Schematics, wiring, datasheets and electrical test records |
| [`mechanical/`](mechanical/README.md) | CAD, simulations and mechanical test records |
| [`docs/`](docs/README.md) | Design, research, planning, decisions and the thesis |
| [`assets/`](assets/) | Brand files, diagrams, photos and presentations |
| [`scripts/`](scripts/) | Repository-wide helper scripts |

## Data

The acoustic pipeline was developed on a public dataset, *Coral Reef Soundscapes off Sesoko Island,
Okinawa, Japan* ([Lin et al., 2023](https://data.depositar.io/en/dataset/coral-reef-sesoko)). We use
eight monthly sessions from August 2017 to July 2018.

One session is committed so the pipeline runs on a fresh clone. The full archive is about 7 GB and
is kept out of git; `analytics/utils/download_sesoko.py` helps fetch it. Session `201807` has four of
its five recordings because one failed to download.

## Documentation

| To learn | Read |
|---|---|
| What is true and decided right now | [Knowledge Hub](docs/hub/README.md) |
| What the system is and must do | [MVP System Overview](docs/overview/mvp-system-overview.md) |
| The full technical design | [Engineering Design Document](docs/engineering/engineering-design-document.md) (its electrical sections describe a future custom board, not this build) |
| Why major choices were made | [Decision Records](docs/decisions/README.md) |
| How each requirement is tested | [Requirements Test Matrix](docs/engineering/requirements-test-matrix.md) |
| How to bring up the hardware | [Integration Runbook](docs/engineering/integration-runbook.md) |

The [documentation index](docs/README.md) lists everything else.

## Contributing

Every change goes through a branch and a reviewed pull request. Read
[Conventions](docs/CONVENTIONS.md) first for file placement, naming, units and the pull request
format, and run the same check CI does before pushing:

```bash
python3 .github/scripts/check_conventions.py --base origin/main
```

## Team

| Member | Discipline | Leads |
|---|---|---|
| Isabella Rodriguez | Electrical and computer engineering | Electrical design, PCB, power |
| John Ryan Myrdal | General engineering | Buoy structure, field deployment |
| David Chousal Cantu | Computer science and engineering | Firmware, data pipeline, shore station, console |

**Faculty advisors:** Jes Kuczenski (general engineering), Shoba Krishnan (electrical and computer
engineering), Navid Shaghaghi (computer science and engineering)

## License

[MIT](LICENSE). Copyright (c) 2026 David Chousal Cantu, Isabella Rodriguez, John Ryan Myrdal.
