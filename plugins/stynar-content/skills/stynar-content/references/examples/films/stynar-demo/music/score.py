"""Stynar demo score: a 1950s West-Coast cool-jazz combo (original music)
vibraphone (chords, stabs, glissandi, motor tremolo) / flute (melody in the gaps) / pizzicato walking bass /
brushed drums (sticks on the ride in the payoff) / celesta (soft glockenspiel + sine partials) / finger snaps (synthesised)
120 BPM, 4/4, 54.000 s = 27 bars. F major; payoff in G major; ends on a held Fmaj9.
Run from the library root:
  cd /Users/amit-adda/lemo-opuscar && .venv/bin/python "/Users/amit-adda/Downloads/Stynar video/stynar-demo/music/score.py"
"""
import sys, os, json
LIB = '/Users/amit-adda/lemo-opuscar'
sys.path.insert(0, LIB); sys.path.insert(0, '.')
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, welch
from core.audio import sampler as S
from core.audio.sfx import SR, add

OUT = os.path.dirname(os.path.abspath(__file__))
S.seed(54)
rng = np.random.default_rng(54)

B = 0.5                # 1 beat at 120 BPM
BAR = 4 * B
DUR = 54.0
N = int(round(DUR * SR))
SW = 0.58              # light swing: the off-beat eighth lands at 58% of the beat


def T(bar, beat=0.0, swing=SW):
    """bar counts from 1 (bar 1 = 0.0 s), beat from 0; x.5 off-beats are swung"""
    whole = np.floor(beat + 1e-9); frac = beat - whole
    if abs(frac - .5) < 1e-6: frac = swing
    return (bar - 1) * BAR + (whole + frac) * B


def M(p): return S.midi(p) if isinstance(p, str) else p


stems = {k: np.zeros((N, 2), np.float32) for k in ('drums', 'bass', 'vib', 'lead')}
hits = []
def hit(t, label): hits.append(dict(t=round(float(t), 4), label=label))
def jit(ms=5): return float(rng.uniform(-ms, ms)) / 1000


# ---------------------------------------------------------------- instrument wrappers
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def hpf(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def motor(x, rate=5.0, depth=.3, t0=0.0):
    """vibraphone motor tremolo (amplitude modulation)"""
    t = np.arange(len(x)) / SR + t0
    return x * (1 - depth * (.5 + .5 * np.sin(2 * np.pi * rate * t))).astype(np.float32)


def vib(t, pitches, dur, vel=.5, pan=-.25, hard=False, trem=0.0, gain=1.0):
    inst = 'vibraphone_hard' if hard else 'vibraphone'
    ps = pitches if isinstance(pitches, (list, tuple)) else [pitches]
    for i, p in enumerate(ps):
        assert M(p) >= 48, p                      # no pad notes below MIDI 48
        x = S.note(inst, M(p), dur, vel=vel)
        if trem: x = motor(x, depth=trem, t0=i * .011)
        add(stems['vib'], x, t, gain, pan + (i - len(ps) / 2) * .07)


def vib_run(t0, pitches, step, vel0=.3, vel1=.55, pan=-.2, ring=1.0, gain=1.0, hard=True):
    n = len(pitches)
    for i, p in enumerate(pitches):
        v = vel0 + (vel1 - vel0) * i / max(1, n - 1)
        add(stems['vib'], S.note('vibraphone_hard' if hard else 'vibraphone', M(p), ring, vel=v),
            t0 + i * step, gain, pan + .5 * i / n - .25)


def flute(t, p, beats, vel=.5, stac=False, pan=.2, gain=1.0):
    if stac and M(p) >= 69:
        x = S.note('flute_stac', M(p), .2, vel=vel)
    else:
        x = S.note('flute', M(p), max(.12, beats * B * .9), vel=vel, release=.08)
    add(stems['lead'], x, t - .015, gain, pan)


def celesta(t, p, vel=.5, pan=.35, gain=1.0):
    """celesta stand-in: soft glockenspiel attack + warm additive sine partials"""
    g = S.note('glockenspiel', M(p), 1.6, vel=min(.5, vel * .65))
    f = S.hz(M(p)); d = 1.4; tt = np.arange(int(d * SR)) / SR
    s = (np.sin(2 * np.pi * f * tt) * np.exp(-tt / .5) + .3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / .16)
         + .1 * np.sin(2 * np.pi * 4.02 * f * tt) * np.exp(-tt / .05))
    s *= np.minimum(1, tt / .002)
    x = np.zeros(max(len(g), len(s)), np.float32); x[:len(g)] += g * .55; x[:len(s)] += (s * .24 * vel).astype(np.float32)
    add(stems['lead'], x, t, gain, pan)


BASS_GAIN = 1.0
def bass(t, p, beats=.88, vel=.58, early=.012):
    add(stems['bass'], S.note('jazz_bass', M(p), max(.1, beats * B), vel=vel, release=.07), t - early, BASS_GAIN, 0)


def dk(t, var, vel, dur=None, pan=.3, gain=1.0):
    add(stems['drums'], S.hit('drum_kit', var, vel, dur), t, gain, pan)


def pedal(t, v=.3):
    add(stems['drums'], S.hit('hihat', 'pedal', v, .3), t + .004, .45, .45)


def brush_tap(t, v=.5, pan=-.1):
    d = .15; tt = np.arange(int(d * SR)) / SR
    n = rng.standard_normal(len(tt))
    x = bp(n, 1600, 9000) * np.exp(-tt / .04) + .45 * bp(n, 300, 1200) * np.exp(-tt / .018)
    x += .22 * np.sin(2 * np.pi * 185 * tt) * np.exp(-tt / .028)
    add(stems['drums'], (x / 3.3 * v).astype(np.float32), t, 1, pan)


def brush_sweep(t, d, v=.3, pan=-.15, shape='arc'):
    tt = np.arange(int(d * SR)) / SR
    n = rng.standard_normal(len(tt))
    x = bp(n, 2000, 8000) + .3 * bp(n, 600, 2000)
    env = np.sin(np.pi * tt / d) ** 1.6 if shape == 'arc' else np.minimum(1, tt / .01) * np.exp(-tt / (d * .3))
    add(stems['drums'], (x * env / 4.2 * v).astype(np.float32), t, 1, pan)


def brushes(bar0, bar1, v=.28, half=False):
    """brushes: swirl per half bar + taps and hi-hat pedal on 2 and 4 (half=True: one swirl, tap on 3 only)"""
    for bar in range(bar0, bar1):
        for h in ((0,) if half else (0, 2)):
            brush_sweep(T(bar, h) + jit(4), (4 if half else 2) * B * 1.02, v * .8)
        for bt in ((2,) if half else (1, 3)):
            brush_tap(T(bar, bt) + jit(4), v * 1.2)
            pedal(T(bar, bt), .3 * v / .28)


def snap(t, v=.4, pan=.45):
    """finger snap (synthesised): bright noise crack + short skin 'pop'"""
    d = .08; tt = np.arange(int(d * SR)) / SR
    n = rng.standard_normal(len(tt))
    x = bp(n, 1800, 6500, 3) * np.exp(-tt / .009) + .35 * np.sin(2 * np.pi * 1150 * tt) * np.exp(-tt / .012)
    x *= np.minimum(1, tt / .0007)
    add(stems['drums'], (x / 2.6 * v).astype(np.float32), t, 1, pan)


def ride(t0, t1, vel=.4):
    """sticks on the ride: swung eighths, accents on 2 and 4"""
    bar0, bar1 = int(t0 // BAR) + 1, int(np.ceil(t1 / BAR)) + 1
    for bar in range(bar0, bar1):
        for b in (0, .5, 1, 1.5, 2, 2.5, 3, 3.5):
            t = T(bar, b, .56)
            if t0 - 1e-6 <= t < t1:
                acc = 1.0 if b in (1, 3) else (.8 if b == int(b) else .6)
                dk(t + (jit(3) if t > t0 + .01 else 0), 'ride_right', vel * acc, dur=1.2, pan=.35, gain=.55)


# ---------------------------------------------------------------- harmony (vibraphone voicings, nothing below MIDI 48)
V = {
    'Fmaj9': ['F3', 'A3', 'E4', 'G4', 'C5'],
    'Fmaj7': ['A3', 'C4', 'E4', 'F4'],
    'Dm9':   ['F3', 'A3', 'C4', 'E4', 'A4'],
    'Gm9':   ['Bb3', 'D4', 'F4', 'A4'],
    'Gm7':   ['F3', 'Bb3', 'D4'],
    'C9':    ['Bb3', 'D4', 'E4', 'G4'],
    'C13':   ['Bb3', 'E4', 'A4'],
    'Am7':   ['G3', 'C4', 'E4'],
    'Bbmaj7': ['A3', 'D4', 'F4'],
    'Am7b5': ['G3', 'C4', 'Eb4'],
    'D7b9':  ['F#3', 'C4', 'Eb4'],
    'Db9':   ['B3', 'Eb4', 'F4'],
    'D7':    ['F#3', 'C4', 'E4', 'A4'],
    # G major
    'Gmaj9': ['G3', 'B3', 'F#4', 'A4', 'D5'],
    'Em9':   ['G3', 'B3', 'D4', 'F#4', 'B4'],
    'Am9':   ['C4', 'E4', 'G4', 'B4'],
    'D9':    ['C4', 'E4', 'F#4', 'A4'],
    'Gmaj7': ['F#3', 'B3', 'D4'],
    'Em7':   ['G3', 'B3', 'D4'],
    'A7':    ['G3', 'C#4', 'F#4'],
}


def comp(t, chord, vel=.22, beats=1.2, gain=1.0):
    vib(t + jit(3), V[chord], beats * B, vel, gain=gain)


# ================================================================ walking bass (4 to the bar; half notes in step 4)
WALK = {
    1: ['F2', 'A2', 'C3', 'E2'],   2: ['F2', 'C3', 'D3', 'F#2'],  3: ['G2', 'Bb2', 'C3', 'E2'],      # hook
    4: ['F2', 'G2', 'A2', 'C3'],   5: ['E3', 'D3', 'C3', 'Bb2'],  6: ['A2', 'E2', 'Bb2', 'D3'],
    7: ['G2', 'Bb2', 'C3', 'C#3'],                                                                  # step 1
    8: ['D3', 'C3', 'A2', 'F2'],   9: ['D2', 'E2', 'F2', 'A2'],   10: ['Bb2', 'F2', 'G2', 'Ab2'],
    11: ['A2', 'Eb3', 'D3', 'F#2'],                                                                 # step 2
    12: ['G2', 'Bb2', 'D3', 'Db3'], 13: ['C3', 'Bb2', 'A2', 'F#2'], 14: ['G2', 'Bb2', 'Db3', 'Ab2'],  # step 3
    21: ['G2', 'B2', 'D3', 'D#3'], 22: ['E2', 'B2', 'A2', 'Ab2'], 23: ['G2', 'Bb2', 'C3', 'E2'],     # payoff (bars 19–20 below)
}
for bar, ns in WALK.items():
    for i, p in enumerate(ns):
        bass(T(bar, i) + jit(4), p, .88, .62 if i == 0 else .55)
# step 4 half-time: half notes, the last one cut before the silence
for t, p in [(28, 'C2'), (29, 'G2'), (30, 'Bb2'), (31, 'E2'), (32, 'A2'), (33, 'E2'), (34, 'D2')]:
    bass(t + jit(3), p, 1.8, .6)
bass(35.0, 'A2', .75, .55)
# payoff bars 19–20: the bass follows the chord rings (36.5 / 37.5 / 38.5 / 39.5)
for t, p in [(36.0, 'G2'), (36.5, 'B2'), (37.0, 'D3'), (37.5, 'E2'), (38.0, 'B2'), (38.5, 'A2'), (39.0, 'C3'), (39.5, 'D2')]:
    bass(t + (0 if t == 36.0 else jit(3)), p, .88, .72 if t == 36.0 else .6, early=0 if t == 36.0 else .012)
# end: soft two-feel under the narrator, last note at 53.0
for t, p, ln in [(46, 'F2', 1.8), (47, 'C3', 1.8), (48, 'F2', 1.8), (49, 'A2', 1.8), (50, 'D3', 1.8), (51, 'C3', 1.8),
                 (52, 'G2', .9), (52.5, 'C2', .9), (53, 'F2', 2.0)]:
    bass(t + jit(3), p, ln, .5)

# ================================================================ HOOK 0–6: bass + brushes from the downbeat, rising vib stabs on the card falls
STABS = [(0.5, ['A3', 'E4']), (1.0, ['C4', 'G4']), (1.5, ['E4', 'A4']), (2.0, None), (2.5, ['A4', 'E5']), (3.0, ['C5', 'G5'])]
for i, (t, ps) in enumerate(STABS):
    hit(t, f'card fall {i + 1}: vib stab')
    if ps: vib(t, ps, .45, .42 + .04 * i, hard=True)
t = 2.0; hit(t, 'TITLE slab: strong accent Fmaj9 + flute pickup')
vib(t, V['Fmaj9'], 1.6, .7, hard=True, trem=.25); vib(t, ['A5'], 1.2, .45, hard=True)
dk(t, 'crash_right', .4, dur=2.2, pan=.35, gain=.45); dk(t, 'kick_drum_left', .45, pan=0, gain=.6)
brush_sweep(t, .5, .9, shape='hit'); brush_tap(t, .8)
flute(1.79, 'C5', .4, .42); flute(2.0, 'A5', .5, .55, stac=True); flute(2.29, 'C6', .5, .4, stac=True)
brushes(1, 4, .28)
# gentle groove under the narration (0.5–4.25): sparse vib on beat 1 of bar 3
comp(T(3, 0), 'Gm7', .2); comp(T(3, 2), 'C13', .2, .9)
# flute fill in the gap 4.3–5.75
for t, p, ln, st in [(T(3, .5), 'D5', .5, 0), (T(3, 1), 'F5', .5, 0), (T(3, 1.5), 'A5', .5, 1), (T(3, 2), 'G5', .5, 0), (T(3, 2.5), 'E5', .5, 0)]:
    flute(t + jit(3), p, ln, .46, stac=bool(st))

# ================================================================ STEP 1 6–14: Fmaj9 (stamp 5.5), snaps on 2 and 4, celesta plings 11–13
t = 5.5; hit(t, 'STEP 1 medallion stamp: vib Fmaj9')
vib(t, V['Fmaj9'], 2.2, .62, trem=.28); dk(t, 'kick_drum_left', .3, pan=0, gain=.45)
comp(T(5, 0), 'Fmaj7', .18, 1.4); comp(T(6, 0), 'Am7', .2); comp(T(6, 2), 'Bbmaj7', .2)
comp(T(7, 0), 'Gm7', .2); comp(T(7, 2), 'C9', .18, .8)
brushes(4, 8, .24)
hit(10.5, 'send click (snap accent)'); snap(10.5, .5)
for i in range(9):
    t = 11.0 + .25 * i
    p = ['A5', 'C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'C7', 'D7'][i]
    hit(t, f'lead tile {i + 1}: celesta {p}'); celesta(t, p, .42 + .03 * i)

# ================================================================ STEP 2 14–22: Dm9 (stamp 13.5), magnifier gliss 15–16.5, lift 17.5 / drop 18.5
t = 13.5; hit(t, 'STEP 2 medallion stamp: vib Dm9')
vib(t, V['Dm9'], 2.2, .62, trem=.28); dk(t, 'kick_drum_left', .28, pan=0, gain=.45)
brushes(8, 12, .25)
for bar in range(4, 12):                                    # finger snaps on 2 and 4 through steps 1–2
    for bt in (1, 3):
        if abs(T(bar, bt) - 10.5) > .01: snap(T(bar, bt) + jit(3), .32)
# magnifier sweep: soft-mallet glissando up then gently back down over Dm9
hit(15.0, 'magnifier sweep: vib glissando 15.0–16.5')
up = ['D4', 'E4', 'F4', 'A4', 'C5', 'D5', 'E5', 'F5', 'A5', 'C6']
dn = ['A5', 'F5', 'E5', 'C5', 'A4']
vib_run(15.0, up, .09, .16, .32, ring=.9, hard=False)
vib_run(15.0 + .09 * len(up) + .02, dn, .1, .28, .16, ring=.9, hard=False)
comp(T(9, 2), 'Dm9', .16, 1.0)
t = 17.5; hit(t, 'line lifts: soft vib accent')
vib(t, ['F4', 'A4', 'D5'], .9, .4, hard=True); brush_tap(t, .5)
t = 18.5; hit(t, 'line drops into the letter: soft vib accent (falling)')
vib(t, ['A3', 'D4', 'F4'], .9, .38, hard=True); brush_sweep(t, .4, .6, shape='hit')
comp(T(10, 2), 'Bbmaj7', .18, 1.0)
# flute in the gap after the narrator (19.6–21.75), landing on the step-3 stamp
for t, p, ln, st in [(T(10, 3.5), 'A5', .5, 0), (T(11, 0), 'G5', .5, 1), (T(11, .5), 'Eb5', .5, 0), (T(11, 1), 'C5', 1, 0),
                     (T(11, 2), 'F#5', .5, 0), (T(11, 2.5), 'A5', .5, 0), (T(11, 3), 'C6', .5, 1)]:
    flute(t + jit(3), p, ln, .5, stac=bool(st))
flute(21.5, 'Bb5', .5, .5)
comp(T(11, 0), 'Am7b5', .2); comp(T(11, 2), 'D7b9', .2, .9)

# ================================================================ STEP 3 22–28: Gm9 (stamp 21.5), celesta arpeggios, letter tags 23–24.5
t = 21.5; hit(t, 'STEP 3 medallion stamp: vib Gm9')
vib(t, V['Gm9'], 2.2, .62, trem=.28); dk(t, 'kick_drum_left', .28, pan=0, gain=.45)
brushes(12, 15, .24)
for i, t in enumerate([23.0, 23.5, 24.0, 24.5]):
    p = ['D6', 'F6', 'A6', 'Bb6'][i]
    hit(t, f'letter tag {i + 1}: celesta {p} + light vib'); celesta(t, p, .5); vib(t, [['Bb4', 'D5', 'F5', 'A5'][i]], .5, .26, hard=True)
for t0, ps, lab in [(25.5, ['G5', 'Bb5', 'D6', 'F6', 'A6'], 'signature 1: celesta arpeggio'),
                    (26.5, ['Db6', 'F6', 'Ab6', 'B6', 'Eb7'], 'signature 2: celesta arpeggio (Db9)')]:
    hit(t0, lab)
    for k, p in enumerate(ps): celesta(t0 + k * .085, p, .32 + .03 * k)
comp(T(13, 0), 'Gm7', .16, 1.4); comp(T(14, 0), 'Gm7', .16); comp(T(14, 2), 'Db9', .18, .9)

# ================================================================ STEP 4 28–36: C9 (stamp 27.5), half-time, three ticks, total silence 35.5–36.0
t = 27.5; hit(t, 'STEP 4 medallion stamp: vib C9')
vib(t, V['C9'], 2.4, .62, trem=.28); dk(t, 'kick_drum_left', .28, pan=0, gain=.45)
brushes(15, 19, .22, half=True)
comp(30.0, 'C13', .15, 2.0); comp(32.0, 'Am7', .15, 2.0); comp(34.0, 'D7', .16, 1.8)
for t, p in [(31.25, 'E5'), (32.25, 'G5'), (32.75, 'C6')]:
    hit(t, f'tick: vib ding {p}'); vib(t, p, .5, .34, hard=True, pan=.1)
hit(35.5, 'TOTAL SILENCE 35.5–36.0 (all tails faded by 35.45)')

# ================================================================ PAYOFF 36–46: G major, sticks on the ride
t = 36.0; hit(t, 'APPROVE click: full band re-enters, vib glissando up')
gl = ['G4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'D6']
vib_run(t, gl, .045, .45, .7, ring=1.0)
dk(t, 'crash_right', .62, dur=2.6, pan=.35, gain=.6); dk(t, 'kick_drum_left', .6, pan=0, gain=.7)
ride(36.0, 44.0, .42); ride(44.0, 46.0, .3)
for bar in range(19, 24):
    for bt in (1, 3):
        dk(T(bar, bt) + jit(3), 'snare_2', .26, pan=.05, gain=.4); pedal(T(bar, bt), .45)
    for bt in (0, 2):
        if T(bar, bt) > 36.01: dk(T(bar, bt), 'kick_drum_left', .25, pan=0, gain=.4)
for i, (t, ch) in enumerate([(36.5, 'Gmaj9'), (37.5, 'Em9'), (38.5, 'Am9'), (39.5, 'D9')]):
    hit(t, f'payoff ring {i + 1}: vib {ch}')
    vib(t, V[ch], .9, .62 if t < 38.5 else .5, hard=True, trem=.2)
# flute: bright line before the narrator (out by 38.45)
for t, p, ln, st in [(36.5, 'D6', 1, 0), (37.0, 'B5', .5, 1), (T(19, 2.5), 'A5', .5, 0), (37.5, 'B5', 1, 0),
                     (38.0, 'G5', .5, 1), (T(20, 1.5), 'E5', .3, 0)]:
    flute(t + (jit(3) if t > 36.6 else 0), p, ln, .56, stac=bool(st))
for i, (t, p, c) in enumerate([(40.0, 'D6', 'F#6'), (40.5, 'F#6', 'A6'), (41.0, 'A6', 'D7')]):
    hit(t, f'reply returns {i + 1}: vib {p} + celesta {c}'); vib(t, p, .6, .42, hard=True, pan=-.1); celesta(t, c, .5)
comp(T(21, 0), 'Gmaj7', .18, 1.4); comp(T(21, 2), 'Gmaj7', .14, .8)
t = 42.0; hit(t, 'fold to bubble: descending celesta')
for k, p in enumerate(['B6', 'G6', 'E6', 'D6', 'B5']): celesta(t + k * .08, p, .5 - .05 * k)
t = 42.5; hit(t, 'meeting stamp: vib accent Em9')
vib(t, V['Em9'], 1.0, .58, hard=True); brush_sweep(t, .4, .7, shape='hit')
comp(T(22, 2), 'A7', .2, 1.0); comp(T(23, 0), 'Gm7', .2, 1.2); comp(T(23, 2), 'C13', .18, 1.2)
# flute answer in the gap 42.75–46
for t, p, ln, st in [(T(22, 1.5), 'B5', .5, 0), (T(22, 2), 'A5', 1, 0), (T(22, 3), 'G5', .5, 1), (T(22, 3.5), 'E5', .5, 0),
                     (T(23, 0), 'F5', 1, 0), (T(23, 1), 'D5', .5, 0), (T(23, 1.5), 'Bb5', .5, 0), (T(23, 2), 'A5', 1.5, 0),
                     (T(23, 3.5), 'G5', .8, 0)]:
    flute(t + jit(3), p, ln, .5, stac=bool(st))

# ================================================================ END 46–54: brushes + bass + held Fmaj9 (motor tremolo), flute tag, final chord
hit(46.0, 'end wipe: drop to brushes + bass')
brushes(24, 27, .2); brush_tap(53.0, .35)
t = 46.5; hit(t, 'END medallion stamp: held Fmaj9, motor tremolo')
vib(t, V['Fmaj9'], 5.0, .5, trem=.42)
vib(49.5, ['E4', 'G4', 'C5'], 2.5, .2, trem=.42, gain=.8)      # soft re-strike keeps the chord held under the narrator
hit(47.5, 'url pop: celesta ping'); celesta(47.5, 'C7', .32)
for t, p, ln, st in [(51.5, 'C5', .5, 0), (T(26, 3.5), 'D5', .5, 0), (52.0, 'F5', .5, 1), (T(27, .5), 'A5', .5, 0),
                     (52.5, 'G5', 1, 0), (53.0, 'E5', 1, 0)]:
    flute(t + jit(2), p, ln, .46, stac=bool(st))
hit(51.5, 'flute tag 51.5–53.5')
t = 53.0; hit(t, 'final soft vib chord Fmaj9 (rings to 54.0, fade 53.6–54.0)')
vib(t, ['A3', 'C4', 'E4', 'G4', 'D5'], 1.0, .34, trem=.3)

# ---------------------------------------------------------------- reverb, low-end shaping, silence mask, bus
stems['bass'] = (hpf(stems['bass'], 38, 2) + .9 * bp(stems['bass'], 180, 1200, 2)).astype(np.float32)   # tame sub, lift harmonics
ROOM = dict(drums=(.3, .1), bass=(.22, .06), vib=(.45, .2), lead=(.4, .17))
GAIN = dict(drums=.85, bass=1.05, vib=.95, lead=.8)
for k in stems:
    stems[k] = S.room(stems[k] * GAIN[k], size=ROOM[k][0], mix=ROOM[k][1]).astype(np.float32)

tt = np.arange(N) / SR
mask = np.ones(N)
def cos_fade(a, b):
    s = (tt >= a) & (tt < b); mask[s] *= .5 + .5 * np.cos(np.pi * (tt[s] - a) / (b - a))
cos_fade(35.30, 35.45); mask[(tt >= 35.45) & (tt < 36.0)] = 0
cos_fade(53.6, 54.0)
for k in stems: stems[k] *= mask[:, None].astype(np.float32)

mix = sum(stems.values())
from scipy.ndimage import maximum_filter1d, uniform_filter1d
ceil = 10 ** (-3.0 / 20)
pk = np.abs(mix).max(axis=1)
pre = ceil / max(np.percentile(pk[pk > 0], 99.95), 1e-9)
n = int(.005 * SR)
g = np.minimum(1, ceil / np.maximum(maximum_filter1d(pk * pre, 2 * n + 1), 1e-9))
g = uniform_filter1d(g, n) * pre
g = np.minimum(g, ceil / np.maximum(pk, 1e-9))
for k in stems: stems[k] *= g[:, None].astype(np.float32)
mix = sum(stems.values())
mix *= ceil / np.abs(mix).max()                    # peak exactly −3 dBFS
for k in stems: stems[k] *= ceil / np.abs(sum(stems.values())).max()
mix = sum(stems.values()).astype(np.float32)

os.makedirs(f'{OUT}/stems', exist_ok=True)
sf.write(f'{OUT}/score.wav', mix, SR, subtype='PCM_24')
for k, x in stems.items():
    sf.write(f'{OUT}/stems/{k}.wav', x.astype(np.float32), SR, subtype='PCM_24')
hits.sort(key=lambda h: h['t'])
json.dump(dict(bpm=120, beat=B, bar=BAR, duration=DUR, silences=[[35.5, 36.0]], hits=hits),
          open(f'{OUT}/hits.json', 'w'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- checks
y, sr = sf.read(f'{OUT}/score.wav')
print('length s', len(y) / sr, 'channels', y.shape[1], 'SR', sr)
print('peak dBFS %.2f' % (20 * np.log10(np.abs(y).max())))
seg = y[int(35.5 * sr):int(36.0 * sr)]
print('RMS 35.5–36.0 dBFS %.1f' % (20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)))
f, P = welch(y.mean(axis=1), sr, nperseg=8192)
lo = P[(f >= 20) & (f < 120)].sum(); mid = P[(f >= 120) & (f < 5000)].sum()
print('band 20–120 Hz %.1f dB, 120 Hz–5 kHz %.1f dB, low minus mid %.1f dB' % (10 * np.log10(lo), 10 * np.log10(mid), 10 * np.log10(lo / mid)))
USED = ['vibraphone', 'vibraphone_hard', 'flute', 'flute_stac', 'jazz_bass', 'drum_kit', 'hihat', 'glockenspiel']
print('\n'.join(S.credits(USED)))
