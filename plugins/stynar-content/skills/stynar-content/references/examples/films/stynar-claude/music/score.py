"""Stynar x Claude sketchnote score (original music), 53.0 s.
Small, wooden and plucked: marimba (main), pizzicato cello/contrabass line, solo-violin pizzicato,
kalimba accents, glockenspiel sparkle, harp + vibraphone chords, bowed vibraphone for one airy held moment.
No drums, no pads. D major, 100 BPM (beat 0.6 s); each section's chord + a kalimba note land exactly on its cue.
Run from the library root:
  cd /Users/amit-adda/lemo-opuscar && .venv/bin/python "/Users/amit-adda/Downloads/Stynar video/stynar-claude/music/score.py"
"""
import sys, os, json
LIB = '/Users/amit-adda/lemo-opuscar'
sys.path.insert(0, LIB); sys.path.insert(0, '.')
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, welch
from scipy.ndimage import uniform_filter1d
from core.audio import sampler as S
from core.audio.sfx import SR, add

OUT = os.path.dirname(os.path.abspath(__file__))
S.seed(653)
rng = np.random.default_rng(653)

B = 0.6
DUR = 53.0
N = int(round(DUR * SR))

CUE = dict(title=4.3, step1=6.6, step2=12.6, step3=19.8, step4=28.8, payoff=34.0, yes=42.3, pull=43.2, close=46.4, tag=49.5, last=51.8)
VOICE = [(0.8, 5.23), (7.0, 3.36), (11.1, 1.67), (13.6, 6.01), (20.8, 2.99), (24.5, 4.38),
         (29.7, 3.84), (34.7, 1.16), (36.7, 3.16), (40.6, 2.33), (44.8, 3.98)]


def talking(t): return any(a - .05 <= t < a + d + .1 for a, d in VOICE)


stems = {k: np.zeros((N, 2), np.float32) for k in ('marimba', 'bass', 'plucks', 'bells', 'chords')}
hits = []
def hit(t, label): hits.append(dict(t=round(float(t), 4), label=label))
def jit(ms=6): return float(rng.uniform(-ms, ms)) / 1000


def mar(t, p, v=.32, pan=.12, d=.45, g=.55):
    add(stems['marimba'], S.note('marimba', p, d, vel=v), t + jit(), g, pan)

def pizz(t, p, v=.55, g=.8, d=.7):
    inst = 'contrabass_pizz' if p < 45 else 'cellos_pizz'
    add(stems['bass'], S.note(inst, p, d, vel=v), t, g, -.08)

def vpz(t, p, v=.45, pan=.35, g=.5):
    add(stems['plucks'], S.note('violin_pizz', p, .35, vel=v), t + jit(4), g, pan)

def kal(t, p, v=.5, pan=-.25, g=.7):
    add(stems['plucks'], S.note('kalimba', p, 1.2, vel=v), t, g, pan)

def glk(t, p, v=.32, pan=.3, g=.42, d=1.0):
    add(stems['bells'], S.note('glockenspiel', p, d, vel=v), t, g, pan)

def harp(t, ps, v=.5, strum=.045, d=2.5, g=.8):
    for i, p in enumerate(ps):
        add(stems['chords'], S.note('harp', p, d, vel=v * (1 - .03 * i)), t + i * strum, g, -.35 + .7 * i / max(1, len(ps) - 1))

def vib(t, ps, d=2.5, v=.42, g=.5):
    for i, p in enumerate(ps):
        add(stems['chords'], S.note('vibraphone', p, d, vel=v), t + .012 * i, g, -.15 + .1 * i)


# chord table: bass (pizz, >= MIDI 38 only as a short pluck), marimba tones (mid), harp/vib voicing
CH = {
    'D':  dict(bass=38, fifth=45, m=[62, 66, 69, 74], v=[62, 66, 69, 76]),
    'Bm': dict(bass=47, fifth=54, m=[59, 62, 66, 71], v=[59, 62, 66, 73]),
    'G':  dict(bass=43, fifth=50, m=[59, 62, 67, 71], v=[59, 62, 66, 67]),
    'Em': dict(bass=40, fifth=47, m=[59, 64, 67, 71], v=[55, 59, 62, 64]),
    'A':  dict(bass=45, fifth=52, m=[61, 64, 69, 73], v=[57, 61, 64, 71]),
}


def section(a, b, ch, fills, kal_note, label, sparkle=None, pattern=(0, 2, 1, 3)):
    """chord + kalimba ON the cue, then a steady beat pulse; sparse while she talks, small figures in the gaps"""
    c = CH[ch]
    hit(a, f'{label}: {ch} chord + kalimba {S.name(kal_note)}')
    kal(a, kal_note, .55)
    pizz(a, c['bass'], .6)
    harp(a, c['v'][:3], .32, strum=.03, d=1.6, g=.55)
    if sparkle: glk(a + .02, sparkle, .26, g=.36); hit(a + .02, f'{label}: glockenspiel sparkle')
    k = 1; t = a + B
    while t < b - .1:
        busy = not talking(t)
        if k % 2 == 0: pizz(t, c['fifth'] if k % 4 == 2 else c['bass'], .45, .7)          # plucks on the beat
        if busy:
            mar(t, c['m'][pattern[k % 4]], .36)
        elif k % 2 == 1:
            mar(t, c['m'][pattern[k % 4]], .26, d=.35)                                     # sparse under the voice
        t += B; k += 1
    for (ft, notes) in fills:                                                              # fills in the gaps
        for i, p in enumerate(notes):
            if p: mar(ft + i * B / 2, p, .38, pan=-.05 + .05 * i)
        hit(ft, f'{label}: marimba fill')


# ---------------------------------------------------------------- 4.3 title (D)
a = CUE['title']
hit(a, 'title: music enters, harp roll D + glockenspiel')
harp(a, [50, 57, 62, 66, 69, 74, 78], .5, strum=.07, d=2.2, g=.75)
glk(a + .08, 81, .3); glk(a + .38, 86, .26, pan=.4)
pizz(a, 38, .55)
for i, t in enumerate(np.arange(a + 2 * B, CUE['step1'] - .05, B)):
    mar(t, [62, 69][i % 2], .26, d=.35)
hit(a + 2 * B, 'title: gentle marimba pulse begins')

# ---------------------------------------------------------------- four steps
section(CUE['step1'], CUE['step2'], 'Bm', [(10.5, [66, 71])], 74, 'step 1', sparkle=86)
section(CUE['step2'], CUE['step3'], 'G', [(12.9, [71, 74, 79]), (19.5, [67])], 71, 'step 2', sparkle=83, pattern=(1, 3, 0, 2))
section(CUE['step3'], CUE['step4'], 'Em', [(24.0, [64, 67])], 76, 'step 3', sparkle=88, pattern=(2, 0, 3, 1))
# step 3: the one airy held moment, bowed vibraphone, short and quiet (not a pad)
for i, p in enumerate([64, 67, 71]):
    add(stems['chords'], S.note('vibraphone_bowed', p, 2.6, vel=.35, attack=.5, release=1.0), CUE['step3'] + .05 * i, .3, -.2 + .2 * i)
hit(CUE['step3'], 'step 3: bowed vibraphone breath (Em)')
section(CUE['step4'], CUE['payoff'], 'A', [(29.1, [69, 73]), (33.6, [69, 73])], 73, 'step 4', sparkle=85, pattern=(0, 1, 2, 3))

# ---------------------------------------------------------------- 34.0 payoff: lift, violin plucks, gentle build to 42.3
P = [(34.0, 'D'), (36.4, 'G'), (38.8, 'Em'), (40.0, 'A')]
hit(34.0, 'payoff: D lift, kalimba A4, pizzicato violins enter'); kal(34.0, 69, .55); glk(34.02, 90, .28)
harp(34.0, [50, 57, 62, 66, 69], .4, strum=.035, d=2.0, g=.6)
for j, (a, ch) in enumerate(P):
    b = P[j + 1][0] if j + 1 < len(P) else CUE['yes']
    c = CH[ch]
    if j: pizz(a, c['bass'], .6); hit(a, f'payoff: {ch}')
    k = 0; t = a
    while t < b - .05:
        busy = not talking(t)
        lvl = .26 + .1 * (t - 34.0) / 8.3                                                  # momentum builds gently
        if k % 2 == 0 and k: pizz(t, c['fifth'] if k % 4 == 2 else c['bass'], .45, .7)
        mar(t, c['m'][(k * 3) % 4], lvl + (.06 if busy else 0), d=.35)
        vpz(t + B / 2, c['m'][(k + 2) % 4] + 12, .32 + (.12 if busy else 0), g=.42 if not busy else .5)
        if busy or t > 41.2:                                                               # eighth-note marimba in the gaps / final run-up
            mar(t + B / 2, c['m'][(k + 1) % 4], lvl, pan=-.1, d=.3)
        t += B; k += 1
# run-up into YES (41.7-42.3)
for i, p in enumerate([69, 71, 73]): vpz(41.7 + i * .2, p + 12, .5, g=.5)
hit(41.7, 'payoff: violin pizz run-up to YES')

# ---------------------------------------------------------------- 42.3 YES circled: happiest moment
y = CUE['yes']
hit(y, 'YES circled: glockenspiel + kalimba figure (D)')
pizz(y, 38, .65); harp(y, [62, 66, 69, 74], .38, strum=.02, d=1.0, g=.5)
for i, (gp, kp) in enumerate([(86, 69), (90, 74), (93, None)]):
    glk(y + i * .15, gp, .4 + .04 * i, g=.48, pan=.25 + .05 * i)
    if kp: kal(y + i * .15, kp, .55, g=.62)
mar(y + .6, 74, .33); mar(y + .9, 78, .3)

# ---------------------------------------------------------------- 43.2 pull-back: glockenspiel climb 43.2-45.6, rest 45.9-46.3
a = CUE['pull']
hit(a, 'pull-back: glockenspiel climb (D major arpeggio, 2.4 s)')
pizz(a, 45, .5)
climb = [79, 81, 86, 90, 93, 98, 102]       # G5 A5 D6 F#6 A6 D7 F#7: rising over the A/D
for i, p in enumerate(climb):
    t = a + i * .4
    glk(t, p, .28 + .03 * i, g=.4, pan=.1 + .05 * i, d=.6)
    if i % 2 == 0: mar(t, p - 24, .28, d=.3)
hit(45.9, 'rest (half a beat) 45.9-46.3')

# ---------------------------------------------------------------- 46.4 closing chord, rings on
c = CUE['close']
hit(c, 'closing chord D: harp strum + vibraphone + glockenspiel + low pizz D')
harp(c, [50, 57, 62, 66, 69, 74, 78], .55, strum=.035, d=3.5, g=.8)
vib(c, [62, 66, 69, 76], d=3.0, v=.45, g=.55)
glk(c + .02, 86, .4, g=.45, d=2.0)
pizz(c, 38, .65, .9, d=1.2)
mar(47.6, 69, .24, d=.35); mar(48.8, 66, .24, d=.35)       # sparse under the last line
hit(47.6, 'sparse marimba under last line')

# ---------------------------------------------------------------- 49.5-51.5 tag, 51.8 final vib chord
t0 = CUE['tag']
hit(t0, 'tag: quiet marimba/kalimba')
for (dt, ins, p) in [(0, 'k', 69), (.3, 'm', 66), (.6, 'm', 64), (.9, 'k', 71), (1.2, 'm', 69), (1.5, 'm', 66), (1.8, 'k', 74)]:
    (kal(t0 + dt, p, .4, g=.55) if ins == 'k' else mar(t0 + dt, p, .3, d=.4))
pizz(t0, 45, .4, .6); pizz(t0 + 1.8, 38, .45, .65)
l = CUE['last']
hit(l, 'final soft vibraphone D chord, rings to 53.0 (fade 52.5-53.0)')
vib(l, [62, 66, 69, 74], d=1.2, v=.36, g=.55)

# ---------------------------------------------------------------- shaping
def bpf(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
def hpf(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)

stems['bass'] = (.52 * hpf(stems['bass'], 45, 2) + .9 * bpf(stems['bass'], 160, 1200)).astype(np.float32)   # pizz with harmonics, no sub rumble
ROOM = dict(marimba=(.4, .18), bass=(.25, .08), plucks=(.4, .18), bells=(.5, .22), chords=(.5, .22))
GAIN = dict(marimba=1.0, bass=1.15, plucks=.9, bells=.85, chords=.9)
for k in stems:
    stems[k] = S.room(stems[k] * GAIN[k], size=ROOM[k][0], mix=ROOM[k][1]).astype(np.float32)

tt = np.arange(N) / SR
# stay light in 300 Hz-4 kHz while she talks (about -3 dB, smoothed)
vm = np.zeros(N)
for a0, d0 in VOICE: vm[(tt >= a0) & (tt < a0 + d0)] = 1
vm = uniform_filter1d(vm, int(.15 * SR))
for k in ('marimba', 'plucks', 'chords', 'bells'):
    band = bpf(stems[k], 300, 4000)
    stems[k] = (stems[k] - .3 * vm[:, None] * band).astype(np.float32)

mask = np.ones(N)
mask[tt < CUE['title']] = 0
def cos_fade(a, b):
    s = (tt >= a) & (tt < b); mask[s] *= .5 + .5 * np.cos(np.pi * (tt[s] - a) / (b - a))
cos_fade(45.75, 45.9); mask[(tt >= 45.9) & (tt < 46.3)] = 0
cos_fade(52.5, 53.0)
mask[-1] = 0
for k in stems: stems[k] *= mask[:, None].astype(np.float32)

mix = sum(stems.values())
ceil = 10 ** (-3.0 / 20)
s = ceil / np.abs(mix).max()
for k in stems: stems[k] *= np.float32(s)
mix = sum(stems.values()).astype(np.float32)

os.makedirs(f'{OUT}/stems', exist_ok=True)
sf.write(f'{OUT}/score.wav', mix, SR, subtype='PCM_24')
for k, x in stems.items():
    sf.write(f'{OUT}/stems/{k}.wav', x.astype(np.float32), SR, subtype='PCM_24')
hits.sort(key=lambda h: h['t'])
json.dump(dict(bpm=100, beat=B, key='D major', duration=DUR, silences=[[0.0, 4.3], [45.9, 46.3]], hits=hits),
          open(f'{OUT}/hits.json', 'w'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- checks
y, sr = sf.read(f'{OUT}/score.wav')
def rmsdb(seg): return 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)
print('length s', len(y) / sr, '(exact 53.0:', len(y) == int(round(53.0 * sr)), ') channels', y.shape[1], 'SR', sr)
print('peak dBFS %.2f' % (20 * np.log10(np.abs(y).max())))
print('RMS 0-4.3 s dBFS %.1f' % rmsdb(y[:int(4.3 * sr)]))
print('RMS 45.9-46.3 s dBFS %.1f' % rmsdb(y[int(45.9 * sr):int(46.3 * sr)]))
print('RMS 4.3-53 s dBFS %.1f' % rmsdb(y[int(4.3 * sr):]))
f, Pw = welch(y.mean(axis=1), sr, nperseg=8192)
lo = Pw[(f >= 20) & (f < 120)].sum(); mid = Pw[(f >= 120) & (f < 5000)].sum()
print('band 20-120 Hz %.1f dB, 120 Hz-5 kHz %.1f dB, low minus mid %.1f dB' % (10 * np.log10(lo), 10 * np.log10(mid), 10 * np.log10(lo / mid)))
USED = ['marimba', 'cellos_pizz', 'contrabass_pizz', 'violin_pizz', 'kalimba', 'glockenspiel', 'harp', 'vibraphone', 'vibraphone_bowed']
print('\n'.join(S.credits(USED)))
print('hits', len(hits))
