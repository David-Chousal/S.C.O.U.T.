# Photos

Full-resolution photo masters. These are the sources; the website ships smaller, optimized
derivatives (WebP + a JPEG fallback) under `analytics/telemetry/site/static/img/`. Keep the
masters here so a re-crop or re-export is always possible.

## Team

`team/david.jpg`, `team/isabella.jpg`, `team/john.jpg` — the team headshot originals. The About
page avatars are 400 px square crops of these.

## Hero

**Since 2026-12-10 the Home hero is a coral by Sandy Ravaloniaina from
[Unsplash](https://unsplash.com/photos/white-and-brown-coral-reef-WypxDkRH1Ns)** (Unsplash
License), shipped as `static/img/hero.*` at 2400×1600. Its master is not in this folder; the
[source registry](../../docs/hub/research/sources.md) records the 2880 px download.

`hero-source-renata-romeo.jpg` — the earlier hero's source (6960×4640), no longer on the site.
Photograph by **Renata Romeo**, from the
**[Ocean Image Bank](https://oceanimagebank.theoceanagency.org)** (The Ocean Agency), whose licence
requires crediting the photographer.

## Bleaching

`bleaching-source-the-ocean-agency.jpg` — the Science "Bleaching alert levels" figure source
(4769×3179 full-resolution original), bleached staghorn coral on the Great Barrier Reef, 2017.
Credited **The Ocean Agency**, from the
**[Ocean Image Bank](https://oceanimagebank.theoceanagency.org)**, used under its licence, which
requires crediting each photographer. The site ships 1600 px-wide optimized WebP + JPEG
derivatives and shows the credit; see the Credits page (`credits/`) in the built site.

## Home scenes

`static/img/shallow-reef-wide.jpg` is a 2400 px landscape crop of `shallow-reef-source-noemi-merz.jpg`
(Noemi Merz, Ocean Image Bank) for Home's full-screen "Where it works" scene (ADR-0021). Made with
ffmpeg (`scale=2400:-2`, JPEG `-q:v 5`), AVIF with SVT-AV1 at CRF 44 and WebP with cwebp at q70,
then `scripts/encode_site_images.py --variants`. Chosen over the reef-flat master because its
open water compresses to 93 KB as AVIF where the reef flat needed 252 KB at a visibly worse CRF.

`static/img/green-turtle-wide.jpg` is a 2400 px landscape crop of
`green-turtle-source-jordan-robins.jpg` (Jordan Robins, Ocean Image Bank) for the Buoy page's
"Where it goes" scene. Made the same way, harder for its scrim: JPEG `-q:v 6`, AVIF at CRF 50
(200 KB), WebP at q62.

## Nearshore reef cards

The photographs of the former Home "The nearshore zone" carousel, all from the
**[Ocean Image Bank](https://oceanimagebank.theoceanagency.org)** under its licence. The carousel
and its crops were removed on 2026-12-10 when Home became scenes (ADR-0021); only the
`coral-detail` crop (900×1200) stayed, in Home's "The gap" scene. Every master below now feeds a
scene or an Updates entry, as the other sections say.
Masters are 2400 px long-edge exports of the full-resolution originals, which can be re-fetched
from the Ocean Image Bank by the filenames below.

| Master | Photographer | Ocean Image Bank original | Original size |
|---|---|---|---|
| `shallow-reef-source-noemi-merz.jpg` | Noemi Merz | `OceanImageBank_NoemiMerz_34` (Coral reef, Raja Ampat) | 8640×5760 |
| `coral-detail-source-cinzia-osele-bismarck.jpg` | Cinzia Osele Bismarck | `OceanImageBank_CinziaOseleBismarck_22` (Soft Coral Explosion) | 6000×4000 |
| `kelp-column-source-stefan-andrews.jpg` | Stefan Andrews | `OceanImageBank_StefanAndrews_13` (Sargeant Baker, Great Southern Reef) | 8192×5464 |
| `open-water-source-kurt-arrigo.jpg` | Kurt Arrigo | `OceanImageBank_KurtArrigo_02` (Ocean surface) | 3640×5464 |
| `reef-flat-source-alex-mustard.jpg` | Alex Mustard | `OceanImageBank_AlexMustard_01` (Coral reef in Misool, Indonesia) | 5315×3538 |
| `green-turtle-source-jordan-robins.jpg` | Jordan Robins | `OceanImageBank_JordanRobins_02` (Turtle on the Great Barrier Reef) | 5000×3333 |
| `sponge-garden-source-tracey-jennings.jpg` | Tracey Jennings | `OceanImageBank_TraceyJennings_15` (Coral Reef, Solomon Islands) | 8256×5504 |
| `coral-bommie-source-gabriel-barathieu.jpg` | Gabriel Barathieu | `OceanImageBank_GabrielBarathieu_09` (Coral Reef, Mayotte) | 7000×4667 |
| `anthias-swarm-source-renata-romeo.jpg` | Renata Romeo | `OceanImageBank_RenataRomeo_61` (Coral reef, Sharm el Sheikh, Egypt) | 3648×5472 |
| `anemonefish-source-dani-escayola.jpg` | Dani Escayola | `OceanImageBank_DaniEscayola_20` (Coral reef, Raja Ampat, Indonesia) | 7379×4919 |

## Science scenes

`static/img/coral-bommie-wide.jpg` is a 2400 px copy of `coral-bommie-source-gabriel-barathieu.jpg`
(Gabriel Barathieu, Ocean Image Bank) for the Science page's opening scene: a reef crowded with fish,
the counterpoint to the bleaching photograph further down. Made like the turtle: JPEG `-q:v 6`, AVIF
with SVT-AV1 at CRF 50 (181 KB), WebP at q62, then `scripts/encode_site_images.py --variants`.
Credited on the Credits page (`credits/`).

## About and Updates

`static/img/reef-flat-wide.jpg` is a 2400 px copy of `reef-flat-source-alex-mustard.jpg` (Alex
Mustard, Ocean Image Bank, Misool) for About's opening scene: the surface above, a shallow reef flat
below, the nearshore water the buoy is built for. JPEG `-q:v 6`, AVIF with SVT-AV1 at CRF 50
(184 KB), WebP at q62, then `scripts/encode_site_images.py --variants`.

Fourteen Updates entries each carry one picture. Two use a 1200 × 800 crop of an
image-bank master until S.C.O.U.T. has its own
photographs (ADR-0021 §5); neither shows the buoy. `static/img/update-ocean-surface.jpg` is the
middle of `open-water-source-kurt-arrigo.jpg` (Kurt Arrigo) for the radio test, and
`static/img/update-reef.jpg` the top of `anemonefish-source-dani-escayola.jpg` (Dani Escayola) for
the project's start. Both JPEG `-q:v 5`, AVIF at CRF 48, WebP at q62. Two use S.C.O.U.T.'s own
figures at 3:2: `update-float-choice.jpg` (below) and `update-spectrogram.jpg` (a slice of the
Science spectrogram). The photographs are credited on the Credits page (`credits/`).

The other ten came on 2026-12-11 (site revamp plan §4.12). Three use 1200 × 800 crops of
image-bank masters, none showing the buoy: `update-kelp.jpg` (the top of
`kelp-column-source-stefan-andrews.jpg`, Stefan Andrews), `update-sponge.jpg` (all of
`sponge-garden-source-tracey-jennings.jpg`, Tracey Jennings) and `update-anthias.jpg` (a band of
`anthias-swarm-source-renata-romeo.jpg`, Renata Romeo), JPEG `-q:v 5`. The other seven are
S.C.O.U.T.'s own figures at 3:2: four renders cropped from
`assets/diagrams/buoy-18-iterations-grid-2026-12-04.png` (`update-v1`, `update-v6-arm`,
`update-wedge-assembly`, `update-printed-float`), the August stress plot
`assets/diagrams/fea-floatation-side-load-von-mises-2026-08-17.png` (`update-fea`), and John's
turbidity-housing and electronics-housing drawings set white on black
(`update-turbidity-drawing`, `update-housing-drawing`), JPEG `-q:v 3`. AVIF with SVT-AV1 at CRF
40, WebP at q78, then `scripts/encode_site_images.py --variants`.

`update-float-choice.jpg` (2026-12-11) replaced `update-ta10.jpg` on the 6 November entry: the
mushroom float and Test Assembly 10 cut from the same iteration grid, side by side on the grid's
own sky (#f8f3ef) and water (#d1deeb), so the entry shows the shape the team moved from and to.
