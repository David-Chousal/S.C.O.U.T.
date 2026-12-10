"""Cut the sign-in page's looping ocean video from its 2560 x 1440 source.

The source is a stock clip (Pixabay, video 71122, 18.75 s, 31 MB), kept out of the repo
because of its size: download it and pass its path. The sign-in page's video panel is
portrait, so the middle 9:16 of the frame is cropped at the source's full resolution,
810 x 1440, with no scaling and no denoise: the sharpest the source allows (David asked for
the highest definition, 2026-12-10). The clip's first and last frames already match, so it
loops without a crossfade. Audio is dropped.

Smooth playback comes first, so there is one file, H.264: every phone, tablet and computer
decodes it in hardware. AV1 would be smaller, but many machines still decode it in
software, which drops frames; the first cut (540 x 960 AV1 at CRF 54) also showed blocky
artifacts in the water. CRF 23 with `tune film` keeps the glitter of the water clean at
about 12 MB, short keyframe spacing (2 s) keeps seeking and the loop point cheap, and
`faststart` puts the index first so playback can begin while the rest downloads.

Writes two files to public/login/: ocean.mp4 and ocean-poster.jpg, the video's own first
frame (taken from the encoded file, so its colour matches exactly and the switch from still
to video does not flash). Needs ffmpeg with libx264:

    python3 scripts/build-login-video.py ~/Downloads/71122-537102350_medium.mp4
"""

from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent.parent
OUT = HERE / "public" / "login"
# The middle 9:16 of a 16:9 frame at full resolution (810 x 1440); 24 fps as the source.
FRAME = "crop=ih*9/16:ih,fps=24"
COLOUR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def main(source: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for stale in ("ocean.webm",):
        (OUT / stale).unlink(missing_ok=True)
    video = OUT / "ocean.mp4"
    run("-i", source, "-an", "-vf", FRAME, "-pix_fmt", "yuv420p", *COLOUR,
        "-c:v", "libx264", "-preset", "veryslow", "-tune", "film", "-crf", "23",
        "-profile:v", "high", "-level", "4.1", "-g", "48", "-movflags", "+faststart", str(video))
    run("-i", str(video), "-frames:v", "1", "-q:v", "2", str(OUT / "ocean-poster.jpg"))
    for path in sorted(OUT.iterdir()):
        print(f"{path.name}: {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
