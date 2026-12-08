"""Caption cues, same rule as film.js (from the line start, at least max(1.8, speech + 0.6) s + 0.4, up to just before the next line) → out/cues.json.
All lines go into the .srt; the last line is not burned in (it is written on the desktop)."""
import json, os
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
VO = {'v01': 0.6, 'v02': 5.6, 'v03': 9.9, 'v04': 12.8, 'v05': 18.4, 'v06': 22.0, 'v07': 25.6, 'v08': 30.45, 'v09': 35.95, 'v10': 38.9, 'v11': 43.0, 'v12': 46.8}
DUR = 54.0
D = json.load(open(os.path.join(H, 'voices', 'dur.json'))); L = {l['id']: l for l in json.load(open(os.path.join(H, 'lines.json')))}
ids = list(VO); out = []
for i, k in enumerate(ids):
    t0 = VO[k]; need = max(1.8, D[k] + .6); nxt = VO[ids[i + 1]] - .12 if i + 1 < len(ids) else DUR - .3
    out.append({'t0': t0, 't1': round(min(nxt, t0 + need + .4), 3), 'text': (L[k].get('sub') or L[k]['text']).replace('|', ' ')})
json.dump(out, open(os.path.join(H, 'out', 'cues.json'), 'w'), indent=1)
