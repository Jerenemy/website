"""EAR's example sounds, synthesised from scratch (no recordings, no samples): the page plays them
and sends them to the live search. Each gets a tile, drawn from its own waveform. Run: python sounds.py OUT_DIR (needs numpy, ffmpeg)."""
import subprocess, sys
from pathlib import Path
import numpy as np

SR = 32000
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def mix(length, notes):
    out = np.zeros(int(SR * length))
    for start, wave in notes:
        i = int(SR * start)
        n = min(len(wave), len(out) - i)
        out[i:i + n] += wave[:n]
    return out


def room(x, wet=0.18, seconds=0.9):
    """A small room: the dry sound plus itself through decaying noise."""
    n = int(SR * seconds)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6 / seconds)
    ir = np.convolve(ir, np.ones(6) / 6, "same")
    size = len(x) + n
    tail = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum()), size), size)[:len(x)]
    return x + wet * tail


def drums():
    t = lambda s: np.arange(int(SR * s)) / SR
    k = t(0.4); kick = np.sin(2 * np.pi * (48 * k + 9 * (1 - np.exp(-k * 28)))) * np.exp(-k * 9)
    s = t(0.28); snare = 0.75 * np.diff(rng.standard_normal(len(s) + 1)) * np.exp(-s * 17) * 0.6 + 0.6 * np.sin(2 * np.pi * 186 * s) * np.exp(-s * 22)
    def hat(length, decay):
        h = t(length); x = np.diff(rng.standard_normal(len(h) + 2), n=2)
        return 0.12 * x * np.exp(-h * decay)
    def tom(f):
        m = t(0.5); return 0.9 * np.sin(2 * np.pi * (f * m + 3 * (1 - np.exp(-m * 18)))) * np.exp(-m * 8)
    beat, notes = 0.27, []
    for bar in range(3):
        o = 0.05 + bar * 8 * beat
        if bar < 2:
            for i in range(8): notes.append((o + i * beat, hat(0.09, 60) * (1 if i % 2 == 0 else 0.6)))
            for i in (0, 3, 4): notes.append((o + i * beat, kick))
            for i in (2, 6): notes.append((o + i * beat, snare))
        else:
            for i, f in enumerate((165, 165, 130, 130, 98, 98)): notes.append((o + i * beat * 0.6, tom(f)))
            notes += [(o + 3.8 * beat, kick), (o + 3.8 * beat, hat(1.2, 3.2) * 2.2)]
    return room(mix(7.0, notes), 0.12, 0.6)


def xylophone():
    def bar(m):
        t = np.arange(int(SR * 0.7)) / SR; f = hz(m)
        y = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.45 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 20) + 0.2 * np.sin(2 * np.pi * 6.1 * f * t) * np.exp(-t * 40)
        knock = np.convolve(rng.standard_normal(len(t)), np.ones(4) / 4, "same") * np.exp(-t * 260)
        return y + 0.35 * knock
    tune = [72, 76, 79, 84, 79, 76, 74, 77, 81, 86, 81, 77, 76, 79, 84, 88, 84, 79, 83, 86, 84, None, 84]
    return room(mix(5.4, [(0.05 + i * 0.2, bar(m)) for i, m in enumerate(tune) if m]), 0.15, 0.6)


def trumpet():
    def note(m, d):
        n = int(SR * d); t = np.arange(n) / SR
        env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.05)
        phase = 2 * np.pi * np.cumsum(hz(m - 0.4 * np.exp(-t * 40) + 0.12 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .3) * 3, 0, 1))) / SR
        y = np.zeros(n)
        for h in range(1, 22):
            f = h * hz(m)
            if f > SR * 0.42: break
            y += np.sin(h * phase) * (np.exp(-((f - 1300) / 1100) ** 2) + 0.12) * env ** (1 + h * 0.25)
        return y
    notes, t = [], 0.05
    for m, d in ((67, .2), (67, .2), (67, .2), (72, .6), (76, .6), (72, .3), (76, .3), (79, 1.7)):
        notes.append((t, note(m, d * 0.94))); t += d
    return room(mix(4.9, notes), 0.3, 1.2)


GROUND = {"drums": "#c4533a", "trumpet": "#3f6688", "xylophone": "#7a4466"}


def tile(x, ground, bars=48):
    """The sound's own waveform (loudness over time), clockwise around a circle from the top."""
    loud = np.array([np.sqrt((part ** 2).mean()) for part in np.array_split(x, bars)])
    marks = []
    for i, v in enumerate((loud / loud.max()) ** 0.8):
        a = 2 * np.pi * i / bars - np.pi / 2
        near, far = 175, 178 + 125 * v
        marks.append(f"M{360 + near * np.cos(a):.1f} {360 + near * np.sin(a):.1f}L{360 + far * np.cos(a):.1f} {360 + far * np.sin(a):.1f}")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720" width="720" height="720"><defs><radialGradient id="l" cx=".35" cy=".25" r=".95">'
            f'<stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0800" stop-opacity=".28"/></radialGradient></defs>'
            f'<path fill="{ground}" d="M0 0h720v720H0z"/><path fill="url(#l)" d="M0 0h720v720H0z"/><path d="{"".join(marks)}" stroke="#fff3dc" stroke-width="10" stroke-linecap="round"/></svg>')


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for make in (drums, xylophone, trumpet):
        x = make(); x = 0.85 * x / np.abs(x).max()
        x[-int(SR * .3):] *= np.linspace(1, 0, int(SR * .3))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", "64k", str(out / f"{make.__name__}.mp3")], input=x.astype("<f4").tobytes(), check=True)
        (out / f"{make.__name__}.svg").write_text(tile(x, GROUND[make.__name__]))
