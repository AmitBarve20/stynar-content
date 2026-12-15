"""Score + foley + voice → out/mix.wav, all timed from events.json (one source with the picture).
Two resolutions: a hi-fi band (piano, upright bass, light kit, glockenspiel; real samples) is Claude's world; a pulse-wave chip voice
is the Stynar mascot (its notes on landings, the toggle, the chimes and the end-card hit). G major, 100 BPM.
Structure: soft piano under the hook → band in on the mascot's landing → tom fill + crash into each chapter wipe → drums drop at 41.2 →
total stop (room tone only) for the silence before the promise → band back on "yes" → thins on the shrink → big chord on the dock hit →
a calm two-bar groove under the last line → final chord rings out.
Foley synths, ducking and mix chain adapted from the Lemo-Opuscar Mascot Screencast demo's sound.py; the music is new."""
import sys, os, json, numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, noise, add, compress, limit, click as sclick
from core.audio import sampler as S
HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); E = EVJ['ev']; DUR = EVJ['dur']
rng = np.random.default_rng(11); S.seed(11)
NS = int((DUR + 1.0) * SR); B = .6
def tt(d): return np.arange(int(round(d * SR))) / SR
def db(x): return 10 ** (x / 20)
def first(tp): return next(e['t'] for e in E if e['type'] == tp)
def all_(tp): return [e for e in E if e['type'] == tp]
hz = S.hz

def pulse(f, d, duty=.25, vol=1., att=.003, rel=.05, slide=None):
    t = tt(d); fr = np.full(len(t), float(f)) if slide is None else f * (slide ** (t / d))
    ph = np.cumsum(fr) / SR; x = np.zeros(len(t))
    for k in range(1, 24):
        fk = fr * k; m = fk < 16000
        x += m * (np.sin(np.pi * k * duty) / k) * np.cos(2 * np.pi * k * (ph - duty / 2))
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel).clip(0)
    return (x * e * vol * .5).astype(np.float32)
def crush(x, bits=5): q = 2 ** bits; return (np.round(x * q) / q).astype(np.float32)
def nz(d, lo, hi, vol=1., tau=None):
    x = bp(rng.standard_normal(int(d * SR)), lo, hi) * vol
    if tau: x *= np.exp(-tt(d)[:len(x)] / tau)
    return x.astype(np.float32)

# ───────── key times (all from events.json)
T_LAND = first('land')                                   # the mascot lands on the chat box: band in
WIPES = [e['t'] for e in all_('wipe')]
SIL = next(e for e in E if e['type'] == 'silence'); S0, S1 = SIL['t'], SIL['t'] + SIL['d']
ENTERS = [e['t'] for e in all_('enter')]; T_YES = ENTERS[1]
CHIMES = [e['t'] for e in all_('chime')]
T_SHRINK = next(e['t'] for e in E if e['type'] == 'whoosh'); T_HIT = first('hit')
T_DROP = S0 - 1.4                                         # drums drop out to build into the pause
VOS = [(e['t'], e['id']) for e in all_('vo')]

# ═════════ score
band = np.zeros((NS, 2), np.float32); chip = np.zeros((NS, 2), np.float32); EVN = []
def N(t, inst, p, d, v, pan=0., g=1.): EVN.append((t, inst, p, d, v, pan, g))
PROG = [('G2', ['B3', 'D4', 'F#4', 'A4']), ('E2', ['G3', 'B3', 'D4', 'E4']), ('C2', ['E3', 'G3', 'B3', 'D4']), ('D2', ['F#3', 'A3', 'C4', 'E4'])]
def chord_at(t): return PROG[int(np.floor((t - T_LAND) / (4 * B) + 1e-6)) % 4]

# hook: a soft broken Gmaj9 on the piano from 0.6
for i, t in enumerate(np.arange(.6, T_LAND - .01, B / 2)): N(t, 'piano', ['G4', 'B4', 'D5', 'A5'][i % 4], .5, .26, -.15)

def groove(t0, t1, drums=True, light=False):
    for n in range(int(round(t0 / B)), int(round(t1 / B))):
        t = n * B; bi = int(round((t - T_LAND) / B)) % 4; root, ch = chord_at(t + 1e-3)
        if S0 - .05 <= t < S1: continue
        if drums and not light:
            if bi in (0, 2): N(t, 'drum_kit', 'kick_drum_left', .3, .7, 0)
            if bi in (1, 3): N(t, 'drum_kit', 'snare_2', .3, .3, .05); N(t, 'claps', None, .3, .35, .08)
        if drums:
            for h in (0, .5): N(t + h * B, 'drum_kit', 'hi_hat_closed', .1, .26 if h == 0 else .16, .3)
        N(t, 'jazz_bass', root, .32, .62, 0)
        if bi == 3: N(t + B / 2, 'jazz_bass', S.name(S.midi(root) + 7), .2, .4, 0)
        if bi == 0: [N(t, 'piano', p, 1.7, .36, -.15) for p in ch]
        elif not light and bi == 2: [N(t + B / 2, 'piano', p, .25, .24, -.15) for p in ch[1:]]
groove(T_LAND, T_DROP)
groove(T_DROP, S0 - .05, drums=False)                     # build: piano + bass only, then the stop
for w in WIPES:                                           # tom fill + crash into each chapter wipe
    for k, tm in enumerate(['tom_1', 'tom_2', 'tom_3', 'tom_4']): N(w - B + k * B / 4, 'drum_kit', tm, .3, .45 + .1 * k, (k - 1.5) * .3)
    N(w, 'drum_kit', 'crash_left', 2.0, .45, -.2)
# back on "yes": crash + groove until the shrink, then thin
N(T_YES, 'drum_kit', 'crash_right', 2.4, .6, .2); N(T_YES, 'drum_kit', 'kick_drum_left', .4, .9, 0)
groove(T_YES, T_SHRINK)
groove(T_SHRINK, T_HIT - .05, drums=False, light=True)
# the dock hit: a big Gmaj9 (piano + bass + glockenspiel arpeggio)
N(T_HIT, 'drum_kit', 'crash_left', 3.0, .55, -.2); N(T_HIT, 'drum_kit', 'kick_drum_left', .4, .9, 0); N(T_HIT, 'jazz_bass', 'G1', 3.4, .75, 0)
for j, p in enumerate(['G2', 'D3', 'B3', 'F#4', 'A4', 'D5']): N(T_HIT + j * .03, 'piano', p, 4.2, .48, -.15 + j * .05)
for j, p in enumerate(['G5', 'B5', 'D6', 'F#6', 'A6']): N(T_HIT + .12 + j * B / 4, 'glockenspiel', p, 1.4, .4, .3)
# a calm groove under the last line, then the final chord rings out
groove(T_HIT + 2.4, DUR - 2.4, light=True)
TF = DUR - 2.2
N(TF, 'jazz_bass', 'G2', 2.4, .5, 0); [N(TF + j * .04, 'piano', p, 2.4, .34, -.1) for j, p in enumerate(['D3', 'B3', 'F#4', 'A4'])]
N(TF + .05, 'glockenspiel', 'D6', 2.0, .3, .3)
mix_band = S.render(EVN, dur=DUR + 1.0); band[:len(mix_band)] += mix_band[:NS]

# chip layer: the mascot's own theme, in gaps without voice, plus notes on its actions
THEME = [('D6', 0, .5), ('B5', .5, .5), ('G5', 1, .5), ('A5', 1.5, .5), ('B5', 2, 1), ('D6', 3, .5), ('E6', 3.5, 1.5)]
def theme(t0, vol=.3, glock=True):
    for p, o, d in THEME:
        ts = t0 + o * B / 2; add(chip, pulse(hz(p), d * B / 2 * .9, .25, vol), ts, 1, .15)
        if glock: add(band, S.note('glockenspiel', p, d * B / 2, .45), ts, .5, .15)
theme(T_LAND + .05, .26)
theme(T_HIT + 1.3, .3)
LAND_NOTES = ['G5', 'B5', 'D6', 'A5', 'B5', 'G5', 'D6', 'E6']
for i, e in enumerate(all_('land')): add(chip, pulse(hz(LAND_NOTES[i % 8]), .09, .25, .12), e['t'], 1, .2)
t = first('toggle'); [add(chip, pulse(hz(p), .08, .25, .2), t + k * .06, 1, .2) for k, p in enumerate(['G5', 'D6', 'G6'])]
for c in CHIMES:
    for k, p in enumerate(['B5', 'D6', 'G6']): add(chip, pulse(hz(p), .1, .25, .2), c + k * .07, 1, .1); add(band, S.note('glockenspiel', p, .7, .45), c + k * .07, .5, .1)
music = band + chip
music = S.room(music, size=.35, mix=.12)
# the pause before the promise: the music stops dead (tails cut)
gm = np.ones(NS); a0, a1 = int(S0 * SR), int(S1 * SR); f = int(.03 * SR)
gm[a0 - f:a0] = np.linspace(1, 0, f); gm[a0:a1] = 0; gm[a1:a1 + f] = np.linspace(0, 1, f)
music *= gm[:, None]

# ═════════ foley
fx = np.zeros((NS, 2), np.float32)
def key(v=.8, heavy=False):
    d = .09; t = tt(d); th = np.sin(2 * np.pi * (170 + rng.uniform(-20, 20)) * t) * np.exp(-t / .018) * .5
    ck = nz(d, 2500, 7000, .5, .006) + nz(d, 900, 2200, .3, .012)
    return ((th + ck[:len(th)]) * v * (1.5 if heavy else 1)).astype(np.float32)
def tick(v=.5, f=2600): t = tt(.05); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .008) * v + nz(.05, 3000, 8000, .15 * v, .004)[:len(t)]).astype(np.float32)
def pop(v=.6, f0=520, f1=980): t = tt(.12); fr = f0 * (f1 / f0) ** np.minimum(1, t / .05); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .035) * v).astype(np.float32)
def swish(d=.35, v=.5, lo=400, hi=4000):
    x = rng.standard_normal(int(d * SR)); t = tt(d)[:len(x)]; return (bp(x, lo, hi) * np.sin(np.pi * t / d) ** 2 * v).astype(np.float32)
def boom(v=1., f0=90, d=.9): v *= .45; t = tt(d); fr = f0 * np.exp(-t * 2.2) + 32; return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .3) * v).astype(np.float32)
def near_vo(t): return any(abs(t - v) < .06 for v, _ in VOS)       # keep effects off word onsets
for e in E:
    t0, tp = e['t'], e['type']; soft = .4 if near_vo(t0) else 1.
    if tp == 'key': add(fx, key(e.get('v', .7) * .55), t0, .5 * soft, -.1 + rng.uniform(-.1, .1))
    elif tp == 'enter': add(fx, key(1, True), t0, .38 * soft, 0); add(fx, swish(.3, .22, 800, 6000), t0 + .05, 1, 0)
    elif tp == 'paste': add(fx, key(.8) + np.pad(key(.6), (int(.06 * SR), 0))[:int(.09 * SR)], t0, .45 * soft, 0)
    elif tp == 'click': add(fx, sclick(1.1, .8), t0, .45 * soft, .1)
    elif tp == 'pop': add(fx, pop(.32), t0, soft, 0)
    elif tp == 'toggle': add(fx, sclick(1.4, .9), t0, .5, .2); add(fx, pop(.25, 700, 1200), t0 + .02, 1, .2)
    elif tp == 'tick': add(fx, tick(.3, 3200) + np.pad(tick(.2, 4200), (int(.05 * SR), 0))[:int(.05 * SR)], t0, soft, -.2)
    elif tp == 'blip': add(fx, pulse(hz(['G5', 'B5', 'D6', 'G6'][all_('blip').index(e)]), .06, .125, .18), t0, 1, -.2)
    elif tp == 'chime': add(fx, pop(.22, 900, 1500), t0, 1, 0)
    elif tp == 'wipe': add(fx, swish(.6, .26, 300, 3500), t0, 1, 0)
    elif tp == 'whoosh': add(fx, swish(e.get('d', .7), .34, 250, 3000), t0, 1, .3)
    elif tp == 'jump': d = min(.16, e.get('d', .3) * .4); add(fx, pulse(330, d, .25, .16, slide=2.4), t0, soft, .1)
    elif tp == 'land': add(fx, pulse(110, .06, .5, .22 * e.get('v', .6)), t0, soft, 0); add(fx, crush(nz(.05, 200, 2000, .25 * e.get('v', .6), .015)), t0, soft, 0)
    elif tp == 'step': add(fx, crush(nz(.02, 1500, 6000, .07, .005), 4), t0, 1, .1)
    elif tp == 'hit': add(fx, boom(.5, 100, .6), t0, 1, 0)
fx *= gm[:, None]

# ═════════ voice + ducking + room tone
vo = np.zeros((NS, 2), np.float32)
for t0, vid in VOS:
    y, sr = sf.read(os.path.join(HERE, 'voices', vid + '.wav'), dtype='float32')
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR).astype(np.float32); y = compress(y, .3, 3.0); add(vo, y, t0, 1.0, 0)
env = np.abs(vo[:, 0]); k = int(.12 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); env = np.clip(env / (env.max() * .25), 0, 1)
music *= (1 - .62 * env)[:, None]                         # about −8 dB under the voice
music = music / (np.abs(music).max() + 1e-9) * .5
fx = fx / (np.abs(fx).max() + 1e-9) * .42
vo = vo / (np.abs(vo).max() + 1e-9) * .9
room = lp(rng.standard_normal(NS), 500, 2).astype(np.float32) * .004
mix = music + fx * db(2) + vo + np.stack([room, np.roll(room, 997)], 1)
fade = np.ones(NS); fo = int(.6 * SR); end = int(DUR * SR); fade[end - fo:end] = np.linspace(1, 0, fo); fade[end:] = 0
mix = limit(mix * fade[:, None], .95)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR)
s = mix[int(S0 * SR) + 200:int(S1 * SR) - 200]
print('mix.wav', round(len(mix) / SR, 3), 's · silence RMS', round(20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12), 1), 'dBFS · notes', len(EVN))
cr = S.credits(['piano', 'jazz_bass', 'drum_kit', 'claps', 'glockenspiel'])
print('\n'.join(cr) if isinstance(cr, list) else cr)
