#!/usr/bin/env python3
"""Draw the Science page's spectrogram: 20 seconds of the Sesoko reef, in the site's colours.

Dev-only, like the image encoders; the site serves the committed WebP and has no runtime
dependency. Needs numpy and Pillow, and cwebp for the WebP.

    python3 scripts/render_site_spectrogram.py

Reads the committed recording ``analytics/data/longitudinal/201708_20170801/`` (Sesoko Island,
Okinawa, Site A, 1 August 2017 at midnight; Lin et al. 2021, the acoustic pipeline's validation
set), takes the left channel, and draws a short-time Fourier transform on a log frequency axis
from 50 Hz to 11 kHz with no axes: the page sets the band labels itself, at the positions this
script prints. The colour ramp runs from the dark scene ground through the accent to near white
(tokens.json: --scrim-image, --accent; the light end is the accent lifted toward white), so the
figure sits in the site's dark windows like part of the design rather than a pasted plot.
"""

from __future__ import annotations

import math
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
WAV = ROOT / "analytics/data/longitudinal/201708_20170801/SSK_Site_A_20170801_000000.wav"
OUT = ROOT / "analytics/telemetry/site/static/img/science"
START_S, SECONDS = 60.0, 20.0
F_LO, F_HI = 50.0, 11_000.0
WIDTH, HEIGHT = 2400, 900
N_FFT, HOP = 2048, 192
# The bands the buoy measures (facts.md, firmware/src/config.h): their edges, for the page's labels.
EDGES_HZ = (200, 1_000, 8_000)

# Ramp stops, low to high: the scene ground, deep sea, the accent, a light accent, near white.
STOPS = [(0.00, "#050f14"), (0.35, "#0b3a40"), (0.62, "#1f6763"), (0.84, "#7fcfc4"), (1.00, "#eefaf7")]


def _rgb(hex_: str) -> np.ndarray:
    return np.array([int(hex_[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)


def ramp(v: np.ndarray) -> np.ndarray:
    """Map 0–1 to the colour stops, linearly between them."""
    out = np.zeros(v.shape + (3,))
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        m = (v >= a) & (v <= b)
        t = ((v[m] - a) / (b - a))[:, None]
        out[m] = _rgb(ca) * (1 - t) + _rgb(cb) * t
    return out


def row_of(hz: float) -> float:
    """The image row (0 at the top) of a frequency on the log axis, as a fraction of the height."""
    return 1 - (math.log(hz) - math.log(F_LO)) / (math.log(F_HI) - math.log(F_LO))


def main() -> None:
    with wave.open(str(WAV)) as w:
        rate, chans = w.getframerate(), w.getnchannels()
        w.setpos(int(START_S * rate))
        raw = np.frombuffer(w.readframes(int(SECONDS * rate)), dtype="<i2").astype(float)
    x = raw.reshape(-1, chans)[:, 0] / 32768.0

    window = np.hanning(N_FFT)
    frames = 1 + (len(x) - N_FFT) // HOP
    spec = np.empty((N_FFT // 2 + 1, frames))
    for i in range(frames):
        seg = x[i * HOP:i * HOP + N_FFT] * window
        spec[:, i] = np.abs(np.fft.rfft(seg))
    db = 20 * np.log10(spec + 1e-9)
    freqs = np.fft.rfftfreq(N_FFT, 1 / rate)

    # Resample onto the log frequency rows and the output columns.
    rows_hz = np.exp(np.linspace(math.log(F_HI), math.log(F_LO), HEIGHT))
    by_row = np.array([np.interp(rows_hz, freqs, db[:, j]) for j in range(frames)]).T
    cols = np.linspace(0, frames - 1, WIDTH)
    img = np.array([np.interp(cols, np.arange(frames), by_row[r]) for r in range(HEIGHT)])

    lo, hi = np.percentile(img, 18), np.percentile(img, 99.6)
    v = np.clip((img - lo) / (hi - lo), 0, 1) ** 1.15       # a touch of contrast in the darks
    OUT.mkdir(parents=True, exist_ok=True)
    png = OUT / "sesoko-spectrogram.png"
    Image.fromarray(ramp(v).astype(np.uint8)).save(png)
    # It never shows wider than about 1,000 px (2,000 at 2x), so 1,800 and 1,000 px are enough.
    for width, name in ((1800, "sesoko-spectrogram"), (1000, "sesoko-spectrogram-1000")):
        subprocess.run(["cwebp", "-quiet", "-q", "72", "-resize", str(width), "0", str(png),
                        "-o", str(OUT / f"{name}.webp")], check=True)
    png.unlink()
    print("band edges, fraction of height from the top:",
          {hz: round(row_of(hz), 4) for hz in EDGES_HZ})


if __name__ == "__main__":
    main()
