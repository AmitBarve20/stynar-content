"""Caption cues (same rule as the page: from the line start, at least max(1.8, speech + 0.6) s, up to just before the next line) → out/cues.json"""
import json, os
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TL = json.load(open(os.path.join(H, 'timeline.json'))); D = json.load(open(os.path.join(H, 'voices', 'dur.json')))
L = {l['id']: l for l in json.load(open(os.path.join(H, 'lines.json')))}
ids = list(TL['voice']); out = []
for i, k in enumerate(ids):
    t0 = TL['voice'][k]; need = max(1.8, D[k] + 0.6); nxt = TL['voice'][ids[i + 1]] - 0.12 if i + 1 < len(ids) else TL['dur'] - 0.3
    t1 = min(nxt, t0 + need + 0.5); assert t1 - t0 >= need - 0.02, (k, t1 - t0, need)
    out.append({'t0': round(t0, 3), 't1': round(t1, 3), 'text': (L[k].get('sub') or L[k]['text']).replace('|', ' ')})
json.dump(out, open(os.path.join(H, 'out', 'cues.json'), 'w'), indent=1)
