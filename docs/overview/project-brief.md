# Project Brief

> **Summary** — S.C.O.U.T. in one page, in plain language. The public site's assistant, Fred, reads
> this first, so keep it short and current. Values come from [Canonical Facts](../hub/facts.md),
> which wins if the two differ.

---

## What it is

S.C.O.U.T. (Santa Clara Oceanic Utilities Transmitter) is a low-cost buoy that monitors nearshore
water, with coral reef health as its first use. It is a Santa Clara University senior design
capstone, 2026–2027. It is still being built and tested, and is not deployed on a reef yet.

## How it works

- **Power:** two primary lithium D cells. They are not rechargeable. **There is no solar panel and
  no charging.** Solar with a rechargeable battery was an earlier plan, dropped in October 2026. The
  target is a year or more unattended; that is not proven yet.
- **Sensors:** water temperature, turbidity (how cloudy the water is) and underwater sound from a
  hydrophone. A humidity sensor inside the housing warns of leaks. There is no dissolved oxygen or
  light sensor in this version.
- **Schedule:** it takes a reading every 30 minutes and is asleep in between. It is designed to
  record a one-minute sound clip three times a day.
- **Data:** everything is saved on a memory card in the buoy. Three times a day it sends a small
  46-byte packet by LoRa radio to a shore station, which passes it to the team's console over WiFi.
  The packet holds a short summary of the sound, never the recording.
- **Radio range:** about 2 km line of sight, from the datasheet. Range over the sea is not measured.
- **Body:** a one-piece 3D-printed PETG float around a sealed electronics housing. No foam.
- **Depth:** planned for water 2 to 5 m deep.
- **Cost:** under $5,000 is the target for the whole system.

## Team

Isabella Rodriguez (electrical), John Ryan Myrdal (mechanical and field) and David Chousal Cantu
(software). The first planned deployment is in Hawaii, from March to May 2027.
