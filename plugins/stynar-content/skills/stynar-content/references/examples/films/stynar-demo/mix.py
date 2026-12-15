"""Mix: score (music/score.wav) + Kokoro narration + material-true foley + room tone -> out/mix.wav
Run: LIB=<library> "$LIB/.venv/bin/python" mix.py   (needs events.json, voices/, music/score.wav)
Three layers: ambience (room tone + a quiet clock tick on the half-note grid), foley (cardboard cards, paper, typing,
rubber stamps, pen, plastic button), music ducked ~8 dB under the voice.
Silence: 35.5–36.0 s is total (ambience too); the first sound after it is the APPROVE click."""
import sys, os, json, numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, norm, brown, clack, whoosh, thump, ding, pop, add, compress, limit
D = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(D, 'events.json'))); TL = json.load(open(os.path.join(D, 'timeline.json')))
DUR = E['dur']; N = int(round(DUR * SR)); EV = E['ev']; BEAT = TL['beat']
SIL = TL['hits']['total_silence']
rng = np.random.default_rng(54)
def nz(d): return rng.standard_normal(len(t_(d)))
def env_ad(d, a=.004, tau=.1):
    x = env_exp(d, tau); n = int(a * SR)
    if n: x[:n] *= np.linspace(0, 1, n)
    return x
def M(*xs): n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def sine(f, d): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, len(t_(d))).astype(float)) / SR)

# ---------------- foley by material ----------------
def card_slap(p=0):               # a stiff paper card landing flat: papery slap + small low thud
    d = .3
    return norm(M(bp(nz(d), 900, 5000) * env_exp(d, .018), sine(120 * 2 ** (-p / 24), d) * env_exp(d, .04) * .5))
def lean(): d = .14; return norm(bp(nz(d), 1500, 6000)) * np.sin(np.pi * t_(d) / d) ** 2 * .6
def plastic(p=1.0, d=.18): return norm(hp(nz(d), 1500) * env_exp(d, .003) + sine(620 * p, d) * env_exp(d, .025) * .6 + sine(1340 * p, d) * env_exp(d, .015) * .3)
def stamp():
    d = .3; tt = t_(d); return norm(sine(140 * (1 - .4 * tt), d) * env_exp(d, .035) + lp(nz(d), 1800) * env_exp(d, .012) * .9)
def paper_swish(d=.3): return norm(bp(nz(d), 1800, 8000)) * np.sin(np.pi * t_(d) / d) ** 2
def paper_land(): return norm(M(paper_swish(.12) * .6, bp(nz(.15), 600, 3000) * env_exp(.15, .02)))
def pen_write(d=.5): x = bp(nz(d), 2000, 7000) * (0.5 + .5 * np.abs(np.sin(2 * np.pi * 11 * t_(d)))); return norm(x) * np.sin(np.pi * t_(d) / d)
def slide_whistle(up=True, d=.36):
    f = np.linspace(700, 1500, len(t_(d))) if up else np.linspace(1500, 800, len(t_(d)))
    return norm(sine(f * (1 + .01 * np.sin(2 * np.pi * 6 * t_(d))), d) + .1 * bp(nz(d), 1000, 3000)) * np.sin(np.pi * t_(d) / d) ** .6
def key_click(): return norm(M(plastic(2.2 + rng.random() * .4, .05) * .7, lp(nz(.05), 3000) * env_exp(.05, .004)))
def typing(d):
    x = np.zeros(int(d * SR) + SR // 4); t = 0.0
    while t < d:
        k = key_click(); o = int(t * SR); x[o:o + len(k)] += k[:len(x) - o] * (.6 + .4 * rng.random()); t += 1 / 12 + rng.uniform(-.015, .02)
    return norm(x)
def send(): return norm(M(plastic(1.7, .1), np.pad(ding(1.2)[:int(.25 * SR)] * .25, (int(.03 * SR), 0))))
def tile(n): d = .16; f = 880 * 2 ** ((n % 9) / 12 * 1.5); return norm(M(plastic(1.3, .08) * .5, sine(f, d) * env_ad(d, .003, .05) * .5))
def tick(n): return norm(M(pen_write(.16), plastic(1.5 + n * .1, .08) * .6))
def grab(): return norm(lp(nz(.12), 1500) * env_exp(.12, .02))
def click_big():                   # THE button: two-stage mechanical click + chime
    d = .6; x = np.zeros(len(t_(d)))
    a = norm(clack(.9, 1)[:int(.1 * SR)]); x[:len(a)] += a
    b = plastic(1.4, .12); o = int(.035 * SR); x[o:o + len(b)] += b * .8
    ch = ding(1)[:len(x)]; x[:len(ch)] += ch * .5
    return norm(x)
def sends(): return norm(M(whoosh(.5, 1) * .6, paper_swish(.5) * .6))
def land(): return norm(paper_land()) * .7
def beep(n): d = .22; f = [1318.5, 1568, 2093][n % 3]; return norm(sine(f, d) * env_ad(d, .004, .07) + sine(f * 2.01, d) * env_exp(d, .03) * .2)
def fold(): d = .35; tt = t_(d); return norm(bp(nz(d), 800, 6000) * np.linspace(.3, 1, len(tt))) * np.sin(np.pi * tt / d)
def iris(d): tt = t_(d); return norm(bp(nz(d), 1000, 6000) * np.linspace(1, .2, len(tt))) * np.sin(np.pi * tt / d)
def wood_tick(): return norm(clack(1.1, 1)[:int(.1 * SR)])

fx = np.zeros((N, 2)); vo = np.zeros((N, 2)); amb = np.zeros((N, 2))
for e in EV:
    t, ty, gn, pan = e['t'], e['type'], e.get('gain', 1.0), e.get('pan', 0.0)
    if ty == 'vo': continue
    elif ty == 'lean': add(fx, lean(), t, .25, pan)
    elif ty == 'card_slap': add(fx, card_slap(e.get('pitch', 0)), t, .55, pan)
    elif ty == 'pen_write': add(fx, pen_write(e.get('dur', .5)), t, .2, -.2)
    elif ty == 'stamp': add(fx, stamp(), t, .75 * gn)
    elif ty == 'paper_swish': add(fx, paper_swish(.3), t, .35 * gn, .3)
    elif ty == 'pop': add(fx, pop(1), t, .3 * gn, .2)
    elif ty == 'tap': add(fx, key_click(), t, .4 * gn, .2)
    elif ty == 'iris': add(fx, iris(e.get('dur', .4)), t, .22)
    elif ty == 'typing': add(fx, typing(e.get('dur', 1.5)), t, .32, .1)
    elif ty == 'send': add(fx, send(), t, .55, .3)
    elif ty == 'tile': add(fx, tile(e.get('n', 0)), t, .3, -.4 + .1 * e.get('n', 0))
    elif ty == 'slide': add(fx, paper_swish(.25), t, .2, -.4)
    elif ty == 'whistle': add(fx, slide_whistle(e.get('up', 0) == 1), t, .16, -.2)
    elif ty == 'paper_land': add(fx, paper_land(), t, .5, .1)
    elif ty == 'grab': add(fx, grab(), t, .35)
    elif ty == 'tick': add(fx, tick(e.get('n', 0)), t, .5, -.2)
    elif ty == 'whoosh': add(fx, whoosh(e.get('dur', .35), 1), t, .3 * gn)
    elif ty == 'click_big': add(fx, click_big(), t, 1.0)
    elif ty == 'sends': add(fx, sends(), t, .35, [-.4, .4, -.2, .2][e.get('n', 0) % 4])
    elif ty == 'land': add(fx, land(), t, .2, pan)
    elif ty == 'beep': add(fx, beep(e.get('n', 0)), t, .28, -.2 + .2 * e.get('n', 0))
    elif ty == 'fold': add(fx, fold(), t, .3)
    else: print('unhandled event', ty)

# ---------------- narration ----------------
voice_env = np.zeros(N)
for e in EV:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(D, 'voices', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR)
    y = compress(norm(y, .9), thr=.3, ratio=3.0)
    add(vo, y, e['t'], .85, 0)
    s = int(e['t'] * SR); voice_env[s:s + len(y)] = 1

# ---------------- ambience ----------------
room = lp(brown(DUR), 900) * .018
amb += np.stack([room, np.roll(room, 311)], 1)
for k in range(int(DUR / (2 * BEAT))):
    add(amb, wood_tick(), k * 2 * BEAT, .025, -.6)

# ---------------- music + ducking ----------------
mus, msr = sf.read(os.path.join(D, 'music', 'score.wav'))
if msr != SR: mus = soxr.resample(mus, msr, SR)
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
k = int(.12 * SR); sm = np.convolve(voice_env, np.ones(k) / k, 'same')
mus = mus * (1 - sm * (1 - 10 ** (-8 / 20)))[:, None]

# ---------------- the silence before APPROVE ----------------
def gate(buf, a, b, fade=.03):
    s, e = int(a * SR), int(b * SR); f = int(fade * SR)
    m = np.ones(N); m[s:e] = 0; m[s - f:s] = np.linspace(1, 0, f); m[e:e + f] = np.linspace(0, 1, f)
    buf *= m[:, None]
gate(amb, SIL[0] - 0.02, SIL[1] - 0.005, .02); gate(fx, SIL[0], SIL[1] - 0.005, .02)

mix = mus * .85 + fx * .9 + vo + amb
mix = limit(mix, .95)
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mix.astype(np.float32), SR)
s0, s1 = int(SIL[0] * SR), int(SIL[1] * SR) - 50
print('mix.wav', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), 'silence rms dB', round(20 * np.log10(np.sqrt(np.mean(mix[s0:s1] ** 2)) + 1e-12), 1))
