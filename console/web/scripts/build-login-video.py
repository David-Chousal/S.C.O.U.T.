"""Cut the sign-in page's looping ocean video from its 2560 x 1440 source.

The source is a stock clip (Pixabay, video 71122, 18.75 s, 31 MB), kept out of the repo
because of its size: download it and pass its path. The sign-in page's video panel is
portrait, so the middle 9:16 of the frame is cropped and scaled to 540 x 960, after a light
denoise: the water's fine glitter is what costs bytes, and at 720 x 1280 the AV1 file was
about 2.3 MB against 1.3 MB here with no visible loss behind the panel's text. The clip's first and
last frames already match, so it loops without a crossfade. Audio is dropped.

Writes three files to public/login/: an AV1 WebM (most browsers), an H.264 MP4 (Safari on
older devices) and a JPEG still (the panel's background: shown while loading and under
reduced motion). Needs ffmpeg with libsvtav1 and libx264:

    python3 scripts/build-login-video.py ~/Downloads/71122-537102350_medium.mp4
"""

from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent.parent
OUT = HERE / "public" / "login"
# The middle 9:16 of a 16:9 frame, lightly denoised, then 540 x 960; 24 fps as the source.
FRAME = "crop=ih*9/16:ih,hqdn3d=4:4:8:8,scale=540:960:flags=lanczos,fps=24"
# Tag the colour explicitly, or some browsers decode the AV1 file a shade lighter than the MP4.
COLOUR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def main(source: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    common = ["-i", source, "-an", "-vf", FRAME, "-pix_fmt", "yuv420p", *COLOUR]
    run(*common, "-c:v", "libsvtav1", "-crf", "54", "-preset", "6", "-g", "96",
        str(OUT / "ocean.webm"))
    run(*common, "-c:v", "libx264", "-crf", "34", "-preset", "veryslow", "-profile:v", "high",
        "-g", "96", "-movflags", "+faststart", str(OUT / "ocean.mp4"))
    run("-i", source, "-vf", FRAME, "-frames:v", "1", "-q:v", "4", str(OUT / "ocean-poster.jpg"))
    for path in sorted(OUT.iterdir()):
        print(f"{path.name}: {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
