"""EAR's example pictures, drawn from scratch as SVG (no photographs, no stock art). Run:
python pictures.py OUT_DIR, then render each at 720 px square (see README.md)."""
import sys
from pathlib import Path


def page(ground, defs, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720" width="720" height="720">
<defs>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0.35 -0.1"/></filter>
<filter id="wood"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.004" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.08  0 0 0 0 0.02  0 0 0 1.1 -0.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<radialGradient id="lamp" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a0f00" stop-opacity=".3"/></radialGradient>
{defs}</defs>
<rect width="720" height="720" fill="{ground}"/><rect width="720" height="720" fill="url(#lamp)"/>
{body}
<rect width="720" height="720" filter="url(#grain)" opacity=".35"/>
</svg>'''


def lines(xs, y1, y2, dx, **a):
    attrs = " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    return "".join(f'<path d="M{x} {y1}L{x2} {y2}" {attrs}/>' for x, x2 in zip(xs, dx))


def violin():
    body = "M360 282C322 282 292 300 290 336C289 362 306 374 306 396C306 416 276 428 268 474C258 536 300 576 360 576C420 576 462 536 452 474C444 428 414 416 414 396C414 374 431 362 430 336C428 300 398 282 360 282Z"
    f = "M326 402c-12-8-16 8-6 12s14 14 10 32-10 26 2 30 14-10 4-14-12-14-8-30 10-24-2-30Z"
    defs = '''<radialGradient id="v" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e58a35"/><stop offset=".55" stop-color="#b4521a"/><stop offset="1" stop-color="#6b2409"/></radialGradient>
<linearGradient id="e" x1="0" x2="1"><stop offset="0" stop-color="#4a3a34"/><stop offset=".5" stop-color="#211714"/><stop offset="1" stop-color="#120b09"/></linearGradient>'''
    strings = lines([351, 357, 363, 369], 130, 500, [348, 356, 364, 372], stroke="#f3e6cf", stroke_width=1.3)
    return page("#dfb27a", defs, f'''
<g transform="rotate(28 360 360) translate(-25 -12) scale(1.07)">
<path d="{body}M345 90h30v210h-30Z" fill="#4a1d05" opacity=".45" filter="url(#soft)" transform="translate(20 22)"/>
<path d="{body}" fill="url(#v)" stroke="#4c1a06" stroke-width="5"/>
<path d="{body}" fill="#000" filter="url(#wood)" opacity=".55"/>
<path d="{body}" fill="none" stroke="#3b1404" stroke-width="1.6" transform="translate(360 430) scale(.94) translate(-360 -430)"/>
<path d="M300 330c4-22 24-34 46-36" stroke="#ffe2b0" stroke-width="7" stroke-linecap="round" opacity=".55" fill="none"/>
<path d="{f}" fill="#1c0a03"/><path d="{f}" fill="#1c0a03" transform="translate(720 0) scale(-1 1)"/>
<path d="M349 118h22l3 168h-28Z" fill="#8a3d12"/>
<path d="M350 118h20l9 290h-38Z" fill="url(#e)"/>
<path d="M350 120c-6-30-4-52 0-66c4-16 24-16 22 0c-2 10-16 8-12-2" fill="none" stroke="#7c340f" stroke-width="13" stroke-linecap="round"/>
<path d="M349 62h22v58h-22Z" fill="#7c340f"/>
<g fill="#1d1210"><rect x="322" y="72" width="28" height="7" rx="3"/><ellipse cx="320" cy="75.500" rx="8" ry="6"/><rect x="322" y="98" width="28" height="7" rx="3"/><ellipse cx="320" cy="101.500" rx="8" ry="6"/><rect x="370" y="82" width="28" height="7" rx="3"/><ellipse cx="400" cy="85.500" rx="8" ry="6"/><rect x="370" y="106" width="28" height="7" rx="3"/><ellipse cx="400" cy="109.500" rx="8" ry="6"/></g>
<path d="M343 492h34l-9 72h-16Z" fill="url(#e)"/>
<path d="M334 446h52l-4-14c-8-5-36-5-44 0Z" fill="#edc58a" stroke="#6b3a14" stroke-width="2"/>
{strings}
<ellipse cx="318" cy="566" rx="26" ry="16" fill="#191110"/>
</g>
<g transform="rotate(-14 200 360)">
<path d="M172 70c-10 180-10 380 0 580" stroke="#4a1d05" stroke-width="12" opacity=".35" filter="url(#soft)" fill="none" transform="translate(16 14)"/>
<path d="M168 66c-12 180-12 390-2 590" stroke="#7a3110" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M180 84v540" stroke="#fbf3e2" stroke-width="7"/><path d="M164 600h20v34h-20Z" fill="#1a100d"/><path d="M166 66l16 4v16l-16 2Z" fill="#fbf3e2"/>
</g>''')


def guitar():
    body = "M360 330C300 326 262 350 264 396C266 430 286 440 284 462C282 486 236 500 236 566C236 636 292 668 360 668C428 668 484 636 484 566C484 500 438 486 436 462C434 440 454 430 456 396C458 350 420 326 360 330Z"
    defs = '''<radialGradient id="g" cx=".38" cy=".35" r=".85"><stop offset="0" stop-color="#ffd795"/><stop offset=".6" stop-color="#eba751"/><stop offset="1" stop-color="#a95a1c"/></radialGradient>
<linearGradient id="n" x1="0" x2="1"><stop offset="0" stop-color="#6b4030"/><stop offset="1" stop-color="#2b1610"/></linearGradient>'''
    frets = "".join(f'<path d="M{346 - i * .35} {y}H{374 + i * .35}" stroke="#d9cbb2" stroke-width="2"/>' for i, y in enumerate((118, 146, 172, 196, 219, 241, 262, 282, 301, 319, 336, 352)))
    dots = "".join(f'<circle cx="360" cy="{y}" r="3.2" fill="#f6ead2"/>' for y in (184, 230, 272, 344))
    strings = lines([349, 353.4, 357.8, 362.2, 366.6, 371], 92, 588, [343, 350, 357, 363, 370, 377], stroke="#fff7e4", stroke_width=1.2)
    pegs = "".join(f'<rect x="{x}" y="{y}" width="14" height="9" rx="4" fill="#e9e2d5"/>' for x in (324, 382) for y in (36, 54, 72))
    return page("#2f7f79", defs, f'''
<g transform="rotate(-32 360 370) translate(-26 -14) scale(1.07)">
<path d="{body}M344 40h32v300h-32Z" fill="#052b2a" opacity=".5" filter="url(#soft)" transform="translate(10 26)"/>
<path d="{body}" fill="url(#g)" stroke="#5e2a0c" stroke-width="7"/>
<path d="{body}" fill="#000" filter="url(#wood)" opacity=".28"/>
<path d="{body}" fill="none" stroke="#fff1cf" stroke-width="2" transform="translate(360 500) scale(.955) translate(-360 -500)"/>
<path d="M392 488c34 6 50 30 44 62c-24 6-50-4-60-24Z" fill="#6e2a12"/>
<circle cx="360" cy="478" r="45" fill="#7c4315"/><circle cx="360" cy="478" r="41" fill="#f4d9a4"/><circle cx="360" cy="478" r="37" fill="#1d0d06"/>
<path d="M346 92h28l5 346h-38Z" fill="url(#n)"/>{frets}{dots}
<path d="M340 26h40l-4 68h-32Z" fill="#7a3a16" stroke="#4a1f0a" stroke-width="2"/>{pegs}
<path d="M306 580c20-8 88-8 108 0l-4 20c-24-6-76-6-100 0Z" fill="#3a1b10"/><path d="M334 583h52v4h-52Z" fill="#f6ead2"/>
{strings}
</g>''')


def accordion():
    folds = ""
    for i in range(13):
        x = 262 + i * 17
        folds += f'<path d="M{x} {214 + (i % 2) * 10}L{x + 17} {214 + ((i + 1) % 2) * 10}V{520 - ((i + 1) % 2) * 10}L{x} {520 - (i % 2) * 10}Z" fill="{("#8f1d22", "#d3483f")[i % 2]}"/><path d="M{x} {214 + (i % 2) * 10}L{x + 17} {214 + ((i + 1) % 2) * 10}" stroke="#f1dfb8" stroke-width="6"/><path d="M{x} {520 - (i % 2) * 10}L{x + 17} {520 - ((i + 1) % 2) * 10}" stroke="#f1dfb8" stroke-width="6"/>'
    keys = "".join(f'<rect x="556" y="{196 + i * 26}" width="74" height="24" rx="3" fill="#fff8e8" stroke="#b9a789"/>' for i in range(13))
    keys += "".join(f'<rect x="556" y="{214 + i * 26}" width="44" height="14" rx="3" fill="#1c1512"/>' for i in range(12) if i % 7 not in (2, 6))
    buttons = "".join(f'<circle cx="{118 + c * 22 + (r % 2) * 0}" cy="{232 + r * 23 + c * 5}" r="7" fill="#fdf3dc" stroke="#6e1216" stroke-width="1.5"/>' for r in range(11) for c in range(4))
    grille = "".join(f'<path d="M508 {y}c12-10 24-10 34 0" stroke="#f3cf85" stroke-width="6" fill="none" stroke-linecap="round"/>' for y in range(236, 510, 24))
    defs = '''<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2483f"/><stop offset=".5" stop-color="#b3232a"/><stop offset="1" stop-color="#74101a"/></linearGradient>'''
    return page("#eec25c", defs, f'''
<g transform="rotate(-7 360 360)">
<rect x="96" y="190" width="540" height="372" rx="30" fill="#5b3200" opacity=".45" filter="url(#soft)" transform="translate(12 24)"/>
{folds}
<path d="M196 204c-70 60-70 270 0 330" fill="none" stroke="#3b1a12" stroke-width="20" transform="translate(-92 -4)"/>
<rect x="98" y="184" width="168" height="366" rx="24" fill="url(#c)"/><rect x="108" y="194" width="148" height="346" rx="17" fill="none" stroke="#f3cf85" stroke-width="3"/>{buttons}
<path d="M216 216v300" stroke="#f3cf85" stroke-width="4"/>
<path d="M482 184h62c14 0 22 8 22 22v322c0 14-8 22-22 22h-62Z" fill="url(#c)"/><path d="M490 194h48c12 0 18 6 18 16v314c0 10-6 16-18 16h-48Z" fill="none" stroke="#f3cf85" stroke-width="3"/>{grille}
<rect x="550" y="186" width="88" height="360" rx="8" fill="#74101a"/>{keys}
</g>''')


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for draw in (violin, guitar, accordion):
        (out / f"{draw.__name__}.svg").write_text(draw())
