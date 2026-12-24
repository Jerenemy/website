# EAR's examples

Five of the six examples on /ear/ (`app/static/ear/`) were made for the page: none is a recording or a
sample. The sixth, `me.jpg`, is a photograph of Jeremy (cut from `app/static/img/chatham/blazer.webp`),
there to show what EAR does with something that is not an instrument.

| Files | Made by |
| --- | --- |
| `violin.jpg`, `guitar.jpg` | `pictures.py` draws each as SVG; a browser renders it at 720 px square and saves a JPEG at quality 88 |
| `drums.mp3`, `trumpet.mp3`, `xylophone.mp3` | `sounds.py` synthesises them (numpy, ffmpeg) |
| `drums.svg`, `trumpet.svg`, `xylophone.svg` | `sounds.py` draws each sound's own waveform; its colour is in `ear.css` and `ear.js` |

The page stores no answers for them: tapping one sends the file to `/ear/query` like any upload.
