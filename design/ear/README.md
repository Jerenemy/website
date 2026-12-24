# EAR's examples

The six examples on /ear/ (`app/static/ear/`) were made for the page. None is a photograph, a
recording or a sample.

| Files | Made by |
| --- | --- |
| `violin.jpg`, `guitar.jpg`, `accordion.jpg` | `pictures.py` draws each as SVG; a browser renders it at 720 px square and saves a JPEG at quality 84 |
| `drums.mp3`, `trumpet.mp3`, `xylophone.mp3` | `sounds.py` synthesises them (numpy, ffmpeg) |
| `drums.svg`, `trumpet.svg`, `xylophone.svg` | `sounds.py` draws each sound's own waveform |

The page stores no answers for them: tapping one sends the file to `/ear/query` like any upload.
