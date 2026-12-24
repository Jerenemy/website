"""EAR's example pictures, drawn from scratch as SVG (no photographs, no stock art): flat colour, two tones of
everything, one hard shadow, and close enough that the instrument leaves the frame. The page crops them to a circle.
Run: python pictures.py OUT_DIR, then render each at 720 px square (see README.md)."""
import sys
from pathlib import Path


def page(ground, body, defs=""):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720" width="720" height="720">
<defs>{defs}</defs>
<rect width="720" height="720" fill="{ground}"/>
{body}
</svg>'''


def two_tone(name, outline, light, dark):
    """An outline in its light tone, its right half in the dark one."""
    return (f'<clipPath id="{name}"><path d="{outline}"/></clipPath>',
            f'<path d="{outline}" fill="{light}"/><path d="M360 -400H1200V1200H360Z" fill="{dark}" clip-path="url(#{name})"/>')


def strings(xs, y1, y2, to, colour, width):
    return "".join(f'<path d="M{x} {y1}L{x2} {y2}" stroke="{colour}" stroke-width="{width}"/>' for x, x2 in zip(xs, to))


def violin():
    right = "C394 280 430 296 431 334C432 360 419 374 427 393C410 397 402 412 403 428C404 446 413 457 437 461C449 474 457 494 457 516C457 556 414 579 360 579"
    left = "C306 579 263 556 263 516C263 494 271 474 283 461C307 457 316 446 317 428C318 412 310 397 293 393C301 374 288 360 289 334C290 296 326 280 360 282Z"
    body = "M360 282" + right + left
    hole = "M322 400C313 396 310 406 317 410C325 415 321 428 319 440C317 452 325 457 331 451"
    clip, wood = two_tone("v", body, "#c8622d", "#ab4a1f")
    pegs = "".join(f'<path d="M{a} {y}H{b}" stroke="#2a1a1c" stroke-width="8" stroke-linecap="round"/>' for a, b, y in ((330, 348, 108), (330, 348, 128), (372, 390, 116), (372, 390, 136)))
    return page("#f0c36a", f'''
<g transform="rotate(30 360 340) translate(360 330) scale(1.2) translate(-338 -330)">
<g transform="translate(-116 16) rotate(-5 360 330)"><path d="M360 60V590" stroke="#d9a548" stroke-width="13" transform="translate(16 8)"/>
<path d="M371 74V574" stroke="#fff8ea" stroke-width="6"/><path d="M358 56C350 220 352 420 357 586" fill="none" stroke="#7a3216" stroke-width="8" stroke-linecap="round"/><path d="M353 552H376V584H353Z" fill="#2a1a1c"/><path d="M355 58L374 66V82H355Z" fill="#2a1a1c"/></g>
<path d="{body}M349 84H371V300H349Z" fill="#d9a548" transform="translate(24 10)"/>
{wood}
<path d="{body}" fill="none" stroke="#7d3013" stroke-width="2.4" transform="translate(360 430) scale(.925 .945) translate(-360 -430)"/>
<path d="{hole}" fill="none" stroke="#2a1214" stroke-width="6" stroke-linecap="round"/><path d="{hole}" fill="none" stroke="#2a1214" stroke-width="6" stroke-linecap="round" transform="translate(720 0) scale(-1 1)"/>
<path d="M349 90H371L373 300H347Z" fill="#8a3a17"/><path d="M354 98C342 68 380 58 379 80C378 93 361 90 365 79" fill="none" stroke="#8a3a17" stroke-width="11" stroke-linecap="round"/>{pegs}
<path d="M350 146H370L377 402H343Z" fill="#2a1a1c"/><path d="M360 146H370L377 402H360Z" fill="#191012"/>
<path d="M343 488H377L368 570H352Z" fill="#2a1a1c"/><path d="M296 538C296 516 340 516 344 540C344 562 300 566 296 538Z" fill="#2a1a1c"/>
<path d="M336 446L341 432C352 426 368 426 379 432L384 446Z" fill="#f7dfae"/>
{strings((353, 357.7, 362.3, 367), 146, 492, (348, 356, 364, 372), "#fff3dc", 1.7)}
</g>''', clip)


def guitar():
    body = "M360 330C300 326 262 350 264 396C266 430 286 440 284 462C282 486 236 500 236 566C236 636 292 668 360 668C428 668 484 636 484 566C484 500 438 486 436 462C434 440 454 430 456 396C458 350 420 326 360 330Z"
    clip, wood = two_tone("g", body, "#f2b45c", "#e29a3f")
    frets = "".join(f'<path d="M{346 - i * .4} {y}H{374 + i * .4}" stroke="#d8b58b" stroke-width="2.4"/>' for i, y in enumerate((60, 98, 134, 168, 200, 230, 258, 284, 308, 330)))
    pegs = "".join(f'<path d="M{a} {y}H{b}" stroke="#f4ead8" stroke-width="10" stroke-linecap="round"/>' for a, b in ((322, 334), (386, 398)) for y in (-52, -28, -4))
    return page("#2f7d73", f'''
<g transform="rotate(-32 360 370) translate(4 -76) scale(1.2) translate(-60 -56)">
<path d="{body}M344 -70H376V340H344Z" fill="#256860" transform="translate(-8 32)"/>
{wood}
<path d="{body}" fill="none" stroke="#a9611f" stroke-width="7"/>
<path d="M402 470C440 478 452 506 440 540C414 542 394 526 390 506Z" fill="#8c3b20"/>
<circle cx="360" cy="478" r="47" fill="#a9611f"/><circle cx="360" cy="478" r="42" fill="#f8dfae"/><circle cx="360" cy="478" r="37" fill="#2a1714"/>
<path d="M338 -72H382L377 22H343Z" fill="#7a3a1c"/><path d="M360 -72H382L377 22H360Z" fill="#652d14"/>{pegs}
<path d="M345 20H375L380 438H340Z" fill="#4a2a20"/><path d="M360 20H375L380 438H360Z" fill="#3a1f18"/>{frets}
<path d="M308 580H412L420 604H300Z" fill="#4a2417"/><path d="M332 587H388" stroke="#f8dfae" stroke-width="5"/>
{strings((349, 353.4, 357.8, 362.2, 366.6, 371), 20, 590, (342, 349, 356, 364, 371, 378), "#fff3dc", 1.500)}
</g>''', clip)


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for draw in (violin, guitar):
        (out / f"{draw.__name__}.svg").write_text(draw())
