// "Without a Dashboard": a Stynar how-to in the mid-century cartoon style. 1080×1350 (4:5), 120 BPM.
// Every time comes from timeline.json (the same numbers drive the score, the foley and the captions).
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure, dashed,
  paperFinish, kidney, boomerang, subpath, pointAt, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, hash } from './engine/toon.js';
import { drawOwner, drawHand, OUT } from './engine/chars.js';

export const W = 1080, H = 1350;
let TL = null, V = [], S = [], HIT = {}, EVS = [], BEAT = 0.5;

// ------------------------------------------------------------------ palette: Stynar greens, printed
const COL = {
  paper: '#F5F1E6', paperD: '#E4DCC6', ink: '#211E19', inkSoft: '#4A443B', white: '#FBF8EF',
  green: '#2E9A5B', greenD: '#1F5E3A', greenL: '#9CD3AF', greenT: '#DCEFE2',   // the product colour, the whole film
  accent: '#E2AC3A', accentD: '#B9841C',                                       // mustard: stars, the presenter
  mint: '#CBE6D3', blue: '#A9C6D3', sand: '#E8D3A6', pink: '#EFBDAA', forest: '#1F5E3A', coral: '#DE6A4D', ivory: '#EDE3CB',
};
const STEPCOL = [COL.mint, COL.blue, COL.sand, COL.pink];
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#211E19', k);
Object.assign(OUT, { top: COL.accent, topD: COL.accentD, band: COL.greenD, legs: '#3B4766', legsD: '#2A3350' });
PAL.paper = COL.paper; PAL.white = COL.white; PAL.ink = COL.ink;

const TEXT = {
  hook: { kicker: 'Cold email,', title: ['WITHOUT A', 'DASHBOARD'], bubble: 'Who do you want to reach?' },
  steps: ['Say who to reach', 'Every lead, researched', 'Written in your voice', 'You approve every send'],
  prompt: ['Heads of growth at seed-stage', 'SaaS teams in the US'],
  leadsTag: 'Leads found',
  lead: { name: 'Dana Reyes', role: 'Head of Growth', co: 'Kiteline · B2B SaaS', news: ['Kiteline opens', 'Denver office'], line: 'Saw Kiteline just opened a Denver office.' },
  researchTag: 'One researched line, per lead',
  letter: { hi: 'Hi Dana,', res: ['Saw Kiteline just opened a', 'Denver office. Congrats!'], offer: ['We help growth teams book', 'more first calls without', 'adding headcount.'], ask: 'Worth a quick chat next week?', sig: 'Sam' },
  letterTags: ['your opener', 'researched', 'your offer', 'your sign-off'],
  card: { title: 'Ready to send?', rows: ['The copy', 'The follow-ups', 'Who it goes to'], btn: 'APPROVE' },
  chat: { reply: 'New reply from Dana', meet: 'Meeting booked · Thu 10:30', stamp: 'BOOKED' },
  end: { name: 'Stynar', tag: 'Cold email that sounds like you.', url: 'stynar.com/chatgpt' },
};

// ------------------------------------------------------------------ timeline
export function setup(tl) {
  TL = tl; BEAT = tl.beat; HIT = tl.hits;
  S = tl.sections.map((s, i) => ({ ...s, kind: s.id.startsWith('step') ? 'step' : s.id, i: s.id.startsWith('step') ? +s.id.slice(4) - 1 : -1, idx: i }));
  V = tl.voice;
  buildEvents();
}
export const DUR = () => TL.dur;
export function section(t) { return S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1]; }
export function events() { return EVS; }
const ev = (t, type, o = {}) => EVS.push({ t: +t.toFixed(4), type, ...o });
let LINES = null;
export function setLines(lines) { LINES = Object.fromEntries(lines.map(l => [l.id, l.sub || l.text])); }
function subs() {
  const cues = V.map(v => {
    const txt = LINES[v.id], read = txt.length / 12 + 1;
    return { t0: v.t, t1: v.t + Math.max(1.8, v.dur + 0.6, read), text: txt };
  });
  for (let i = 0; i < cues.length - 1; i++) cues[i].t1 = Math.min(cues[i].t1, cues[i + 1].t0 - 0.04);
  cues[cues.length - 1].t1 = Math.min(cues[cues.length - 1].t1, TL.dur - 0.1);
  return cues;
}
export function srtCues() { return subs().map(s => ({ t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3), text: s.text })); }

// ------------------------------------------------------------------ helpers
function cam(ctx, cx, cy, z = 1, r = 0) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.rotate(r); ctx.translate(-cx, -cy); }
const w2s = (x, y, c) => { const dx = x - c.cx, dy = y - c.cy, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0); return [W / 2 + c.z * (co * dx - si * dy), H / 2 + c.z * (si * dx + co * dy)]; };
function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 9000, 9000); }
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
function floorBand(ctx, col, y) {
  plane(ctx, rect(-2000, y, 6000, 3000), shade(col, 0.14), { grain: 0.3 });
  ink(ctx, [[-60, y], [380, y + 1]], 4, { breaks: 0.2, seed: 801 }); ink(ctx, [[440, y + 1], [W + 60, y]], 4, { breaks: 0.25, seed: 802 });
}
function sMark(ctx, x, y, r, o = {}) {      // the Stynar mark redrawn as a printed medallion: green disc, open ring, slab S
  shape(ctx, ellipse(x, y, r, r, 48), { fill: o.fill || COL.green, line: Math.max(2.5, r * 0.06), seed: 600, grain: 0.25 });
  ink(ctx, ellipse(x, y, r * 0.78, r * 0.78, 40, -0.6, TAU - 1.3), Math.max(2, r * 0.07), { color: COL.white, seed: 601, taper: true });
  text(ctx, 'S', x + r * 0.02, y + r * 0.42, { font: `${Math.round(r * 1.18)}px Slab`, fill: COL.white, plate: COL.greenD, off: [r * 0.05, r * 0.05], align: 'center', rec: false });
}

// 1950s caption card (bottom band, up to two lines)
function subtitle(ctx, t) {
  const cue = subs().find(s => t >= s.t0 && t < s.t1); if (!cue) return;
  const a = Math.min(ss(seg(t, cue.t0, cue.t0 + 0.16)), 1 - ss(seg(t, cue.t1 - 0.16, cue.t1)));
  const f = fit(ctx, cue.text, '500 {px}px Jost', 40, 860, 2, 32);
  const lh = f.px * 1.22, w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 130, h = 34 + f.lines.length * lh, x = W / 2 - w / 2, y = H - 56 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 14), { fill: COL.paper, line: 3.2, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 32, y + h / 2, 14, { n: 8, inner: 0.4, fill: COL.accent, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 32, y + h / 2, 14, { n: 8, inner: 0.4, fill: COL.accent, off: [0, 0], rot: -t * 0.8 });
  f.lines.forEach((l, i) => text(ctx, l, W / 2, y + 17 + lh * (i + 0.5) + f.px * 0.34, { font: f.font, fill: COL.ink, align: 'center', rec: false }));
  ctx.restore();
}
// step header: ink disc + numeral, STEP n OF 4, slab title on a cream plate; slides in on twos
function stepHeader(ctx, t, s) {
  const k = eo(seg(twos(t), s.t0 + 0.05, s.t0 + 0.4)); if (k <= 0) return;
  const num = s.i + 1;
  ctx.save(); ctx.translate(-(1 - k) * 700, 0);
  shape(ctx, ellipse(100, 118, 50, 50, 40), { fill: COL.ink, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(num), 100, 139, { font: '58px Slab', fill: COL.paper, align: 'center', id: 'num' + num });
  text(ctx, `STEP ${num} OF 4`, 172, 94, { font: '600 22px Jost', fill: COL.ink, track: 6 });
  const f = fit(ctx, TEXT.steps[s.i], '{px}px Slab', 56, 860, 1, 38);
  text(ctx, f.lines[0], 170, 154, { font: f.font, fill: COL.ink, plate: COL.white, off: [4, 4] });
  ctx.restore();
}
// detail tag: paper card with a mustard star, pops on its beat
function tag(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return null;
  const f = fit(ctx, str, '500 {px}px Jost', o.px || 34, o.maxW || 560, 2, 24);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 92, h = 28 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: COL.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 36, y + h / 2, 16, { n: 8, inner: 0.42, fill: o.star || COL.accent, off: [0, 0], rot: t * 0.6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 64, y + 14 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: COL.ink, rec: k > 0.98 }));
  ctx.restore();
  return { x: X, y, w, h };
}
// the step stamp: a numbered medallion that lands on the outgoing subject one beat before the iris
function medallionAt(ctx, t, tStamp, x, y, i, r = 96) {
  const k = pop(t, tStamp, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: 0.84, fill: COL.white, off: [0, 0], rot: i * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: STEPCOL[i % 4], line: 5, seed: 730 + i, grain: 0.3 });
  text(ctx, String(i + 1), 0, r * 0.38, { font: `${Math.round(r * 1.1)}px Slab`, fill: COL.ink, plate: COL.white, off: [5, 5], align: 'center', rec: false });
  ctx.restore();
}
// 2-bone IK for the presenter's arm (local units, facing +x). Returns {a1, a2}.
function ikArm(pose, which, tx, ty, up = false) {
  const s = pose.s ?? 1, sh = which === 'F' ? [40, -384] : [-36, -386];
  const lx = (tx - pose.x) / s, ly = (ty - pose.y) / s, dx = lx - sh[0], dy = ly - sh[1];
  const d = Math.min(Math.hypot(dx, dy), 191), th = Math.atan2(dy, dx);
  const al = Math.acos(clamp((100 * 100 + d * d - 92 * 92) / (2 * 100 * d), -1, 1));
  const a1 = up ? th - al : th + al, ex = sh[0] + Math.cos(a1) * 100, ey = sh[1] + Math.sin(a1) * 100;
  return { a1, a2: Math.atan2(ly - ey, lx - ex) };
}

// ------------------------------------------------------------------ HOOK: a pile of dashboards falls away, one chat bubble is left
const CARDS = ['bars', 'pie', 'table', 'line', 'gauge', 'bars'];
const CARDCOL = [COL.blue, COL.coral, COL.sand, COL.pink, COL.accent, COL.mint];
function dashCard(ctx, kind, x, y, rot, colr, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shape(ctx, rect(-268, -116, 560, 260), { fill: shade(COL.paper, 0.35), line: 0, off: [12, 12], grain: 0, alpha: 0.5 });
  shape(ctx, rrect(-280, -130, 560, 260, 18), { fill: COL.white, line: 4, seed, grain: 0.2 });
  shape(ctx, rrect(-280, -130, 560, 46, 14), { fill: colr, line: 0, seed: seed + 1, grain: 0.3 });
  for (let i = 0; i < 3; i++) shape(ctx, ellipse(-250 + i * 24, -107, 7, 7, 10), { fill: COL.ink, line: 0, off: [0, 0], grain: 0 });
  ink(ctx, [[-150, -107], [40, -107]], 6, { color: shade(colr, 0.3), taper: false, seed: seed + 2 });
  if (kind === 'bars') { [60, 110, 80, 150, 120].forEach((h, i) => shape(ctx, rect(-230 + i * 90, 110 - h, 56, h), { fill: [COL.coral, COL.blue, COL.accent, COL.green, COL.pink][i], line: 3, seed: seed + 3 + i, grain: 0.2 })); }
  else if (kind === 'pie') { shape(ctx, ellipse(-120, 20, 82, 82, 40), { fill: COL.blue, line: 3.5, seed: seed + 3 }); shape(ctx, [[-120, 20], ...ellipse(-120, 20, 82, 82, 20, -1.57, 0.6)], { fill: COL.coral, line: 3, seed: seed + 4 }); for (let i = 0; i < 4; i++) ink(ctx, [[20, -30 + i * 36], [220 - i * 30, -30 + i * 36]], 8, { taper: false, seed: seed + 5 + i, color: COL.inkSoft }); }
  else if (kind === 'table') { for (let r = 0; r < 4; r++) { ink(ctx, [[-250, -50 + r * 44], [250, -50 + r * 44]], 3, { seed: seed + r, breaks: 0.2 }); for (let c = 0; c < 3; c++) ink(ctx, [[-230 + c * 170, -28 + r * 44], [-130 + c * 170 - (r * 13 % 40), -28 + r * 44]], 7, { taper: false, color: r ? COL.inkSoft : colr, seed: seed + 9 + r * 3 + c }); } }
  else if (kind === 'line') { const P = [[-240, 90], [-160, 40], [-80, 70], [0, -10], [80, 30], [160, -40], [240, -20]]; ink(ctx, P, 7, { seed: seed + 3, color: COL.coral }); ink(ctx, [[-250, 110], [250, 110]], 3, { seed: seed + 4 }); P.forEach((p, i) => shape(ctx, ellipse(p[0], p[1], 9, 9, 10), { fill: COL.white, line: 3, seed: seed + 5 + i })); }
  else if (kind === 'gauge') { shape(ctx, [...ellipse(0, 100, 150, 150, 30, Math.PI, TAU), [150, 100], [-150, 100]], { fill: COL.sand, line: 4, seed: seed + 3 }); shape(ctx, [...ellipse(0, 100, 150, 150, 14, Math.PI, Math.PI * 1.35), [0, 100]], { fill: COL.coral, line: 3, seed: seed + 4 }); ink(ctx, [[0, 100], [-70, 10]], 8, { seed: seed + 5 }); shape(ctx, ellipse(0, 100, 16, 16, 12), { fill: COL.ink, line: 0, off: [0, 0] }); }
  ctx.restore();
}
function chatBubble(ctx, x, y, w, h, o = {}) {
  const pts = rrect(x - w / 2, y - h / 2, w, h, 30), tl = [[x - w / 2 + 70, y + h / 2 - 2], [x - w / 2 + 50, y + h / 2 + 50], [x - w / 2 + 130, y + h / 2 - 2]];
  shape(ctx, move(pts, 12, 12), { fill: shade(o.under || COL.paper, 0.28), line: 0, off: [0, 0], grain: 0, alpha: 0.5 });
  shape(ctx, [...pts.slice(0, 18), ...tl.slice().reverse(), ...pts.slice(18)], { fill: o.fill || COL.white, line: 4.5, seed: o.seed || 620, grain: 0.15 });
}
function sceneHook(ctx, t, s) {
  bg(ctx, COL.paper);
  const c = { cx: 540, cy: 700, z: lerp(1, 1.04, ss(t / 6)) };
  ctx.save(); cam(ctx, c.cx, c.cy, c.z);
  rays(ctx, 540, 820, 30, 1400, COL.mint, { rot: t * 0.05, alpha: 0.6, r0: 60 });
  floorBand(ctx, COL.paper, 1130);
  // the bubble waits under the pile
  const bk = pop(t, 3.0, 0.32);
  if (bk > 0) {
    ctx.save(); ctx.translate(540, 820); ctx.scale(bk, bk); ctx.translate(-540, -820);
    chatBubble(ctx, 540, 820, 700, 200);
    sMark(ctx, 260, 820, 46);
    if (t > 3.3) text(ctx, TEXT.hook.bubble, 330, 834, { font: '500 38px Jost', fill: COL.ink });
    ctx.restore();
  }
  // the pile: top card falls first
  for (let i = 0; i < 6; i++) {
    const k = 5 - i, tf = HIT.card_falls[k], u = t - tf;
    const dir = k % 2 ? -1 : 1, base = (hash(i, 3) - 0.5) * 0.12, wob = 0.025 * Math.sin(twos(t) * 9 + i * 2);
    let x = 540 + (hash(i, 5) - 0.5) * 40, y = 1000 - i * 72, r = base + wob;
    if (u > -0.12 && u < 0) r += dir * 0.06 * ss(seg(u, -0.12, 0));          // anticipation: it leans first
    if (u >= 0) { x += dir * 1500 * u * u + dir * 120 * u; y += -260 * u + 2600 * u * u; r += dir * (0.06 + 3.4 * u * u); }
    if (y > 2200) continue;
    dashCard(ctx, CARDS[i], x, y, r, CARDCOL[i], 400 + i * 20);
  }
  ctx.restore();
  // title (screen space, top)
  const kw = seg(t, 0.9, 1.6);
  if (kw > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 160 + kw * 800, 300); ctx.clip();
    text(ctx, TEXT.hook.kicker, 540, 245, { font: '700 100px Oleo', fill: COL.ink, plate: COL.accent, off: [5, 4], align: 'center', rec: kw >= 1 });
    ctx.restore();
  }
  const tk = pop(t, HIT.title_slab, 0.3);
  if (tk > 0) {
    ctx.save(); ctx.translate(540, 360); ctx.scale(tk, tk); ctx.translate(-540, -360);
    text(ctx, TEXT.hook.title[0], 540, 352, { font: '76px Slab', fill: COL.ink, plate: COL.green, off: [6, 5], align: 'center', id: 'tA', rec: tk > 0.98 });
    text(ctx, TEXT.hook.title[1], 540, 440, { font: '96px Slab', fill: COL.ink, plate: COL.green, off: [6, 5], align: 'center', id: 'tB', rec: tk > 0.98 });
    ctx.restore();
  }
  medallionAt(ctx, t, HIT.medallion_stamps[0], 540, 820, 0);
  return { focus: [540, 820] };
}

// ------------------------------------------------------------------ STEP 1: the chat set, a prompt, leads stamp in
function leadTile(ctx, x, y, n) {
  shape(ctx, rrect(x, y, 196, 92, 14), { fill: COL.paper, line: 3.2, seed: 500 + n, grain: 0.15 });
  const skin = ['#F2C7A0', '#C98E62', '#8A5A3C', '#E8B48A', '#A86E48'][n % 5], hair = ['#3A2621', '#1E1714', '#7B4B2E', '#C9955D', '#2B2420'][(n * 3) % 5];
  shape(ctx, ellipse(x + 46, y + 46, 30, 30, 24), { fill: [COL.mint, COL.blue, COL.pink, COL.sand][n % 4], line: 3, seed: 520 + n, grain: 0.1 });
  shape(ctx, ellipse(x + 46, y + 50, 15, 18, 20), { fill: skin, line: 2.6, seed: 540 + n, grain: 0 });
  shape(ctx, ellipse(x + 46, y + 36, 16, 9, 16, Math.PI, TAU), { fill: hair, line: 0, seed: 560 + n, grain: 0 });
  ink(ctx, [[x + 92, y + 34], [x + 92 + 60 + (n * 17) % 34, y + 34]], 8, { taper: false, seed: 580 + n });
  ink(ctx, [[x + 92, y + 60], [x + 92 + 44 + (n * 29) % 40, y + 60]], 6, { taper: false, seed: 590 + n, color: COL.green });
}
function chatSet(ctx, t, s, col) {
  // a mid-century console set on tapered legs
  [[200, 930, 170, 1000], [880, 930, 910, 1000]].forEach(([a, b, c, d], i) => ink(ctx, [[a, b], [c, d]], 14, { taper: false, seed: 470 + i }));
  shape(ctx, move(rrect(100, 230, 880, 710, 50), 14, 14), { fill: shade(col, 0.25), line: 0, off: [0, 0], grain: 0, alpha: 0.5 });
  shape(ctx, rrect(100, 230, 880, 710, 50), { fill: COL.ivory, line: 5, seed: 471, grain: 0.3, shade: [{ pts: rect(860, 220, 140, 740), color: shade(COL.ivory, 0.1), alpha: 0.8 }] });
  shape(ctx, rrect(148, 272, 784, 560, 30), { fill: COL.white, line: 4.5, seed: 472, grain: 0.08 });
  for (let i = 0; i < 6; i++) ink(ctx, [[180, 862 + i * 9], [560, 862 + i * 9]], 3, { seed: 473 + i, taper: false, color: shade(COL.ivory, 0.35) });
  shape(ctx, ellipse(780, 885, 24, 24, 20), { fill: COL.accent, line: 3.5, seed: 480 }); shape(ctx, ellipse(860, 885, 24, 24, 20), { fill: COL.green, line: 3.5, seed: 481 });
  // the screen
  text(ctx, 'NEW CHAT', 190, 316, { font: '600 22px Jost', fill: COL.inkSoft, track: 6 });
  for (let i = 0; i < 3; i++) shape(ctx, ellipse(860 + i * 20, 308, 5, 5, 8), { fill: COL.inkSoft, line: 0, off: [0, 0], grain: 0 });
  ink(ctx, [[170, 336], [910, 336]], 2.5, { seed: 482, breaks: 0.3, color: COL.paperD });
  const bk = pop(t, 7.3, 0.28);
  if (bk > 0) {
    ctx.save(); ctx.translate(890, 360); ctx.scale(bk, bk); ctx.translate(-890, -360);
    shape(ctx, rrect(320, 356, 580, 126, 26), { fill: COL.greenT, line: 3.5, seed: 483, grain: 0.1 });
    const ty = seg(t, 7.5, 9.4), L = TEXT.prompt, n0 = L[0].length, nAll = n0 + L[1].length, c = Math.floor(ty * nAll);
    // typed on, but the whole prompt is reported from its first frame (readcheck)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 360, 352 + measure(ctx, L[0].slice(0, Math.min(c, n0)), '500 34px Jost'), 64); ctx.rect(0, 424, 352 + measure(ctx, L[1].slice(0, Math.max(0, c - n0)), '500 34px Jost'), 60); ctx.clip();
    text(ctx, L[0], 352, 408, { font: '500 34px Jost', fill: COL.ink, rec: bk > 0.98 });
    text(ctx, L[1], 352, 454, { font: '500 34px Jost', fill: COL.ink, rec: bk > 0.98 });
    ctx.restore();
    const sk = pop(t, HIT.send_click_step1, 0.25);
    shape(ctx, ellipse(880, 476, 26 + sk * 4, 26 + sk * 4, 24), { fill: sk > 0 ? COL.green : COL.paperD, line: 3.5, seed: 484, grain: 0.1 });
    ink(ctx, [[868, 478], [880, 466], [892, 478]], 4, { color: COL.white, taper: false, seed: 485 }); ink(ctx, [[880, 467], [880, 488]], 4, { color: COL.white, taper: false, seed: 486 });
    ctx.restore();
  }
  if (t > HIT.lead_tile_stamps[0] - 0.3) {
    const sk = pop(t, HIT.lead_tile_stamps[0] - 0.3, 0.25);
    if (sk > 0) { ctx.save(); ctx.translate(205, 560); ctx.scale(sk, sk); ctx.translate(-205, -560); sMark(ctx, 205, 560, 34); ctx.restore(); }
  }
  HIT.lead_tile_stamps.forEach((ts, n) => {
    const k = pop(t, ts, 0.22); if (k <= 0) return;
    const x = 264 + (n % 3) * 214, y = 516 + Math.floor(n / 3) * 104;
    ctx.save(); ctx.translate(x + 98, y + 46); ctx.scale(k, k); ctx.rotate((1 - k) * 0.3); ctx.translate(-(x + 98), -(y + 46)); leadTile(ctx, x, y, n); ctx.restore();
  });
}
function sceneStep1(ctx, t, s) {
  const col = STEPCOL[0];
  bg(ctx, col);
  const c = { cx: 540, cy: 660, z: lerp(1, 1.04, ss(seg(t, s.t0, s.t1))) };
  ctx.save(); cam(ctx, c.cx, c.cy, c.z);
  floorBand(ctx, col, 1000);
  chatSet(ctx, t, s, col);
  // the keyboard on the desk and two glove hands (the only movers)
  shape(ctx, rrect(250, 1010, 580, 74, 18), { fill: COL.ivory, line: 4, seed: 490, grain: 0.2 });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) shape(ctx, rrect(272 + k * 49 + r * 20, 1022 + r * 28, 38, 20, 5), { fill: COL.paper, line: 2.2, seed: 491 + r * 11 + k, grain: 0, off: [2, 2] });
  const typing = t >= 7.5 && t < 9.5, f = Math.floor(t * 12);
  const sendU = t - HIT.send_click_step1;
  [[420, -1], [650, 1]].forEach(([hx0, side], i) => {
    let lift = typing ? ((f + i) % 2 ? 0 : 16) * (hash(f, i) > 0.3 ? 1 : 0.4) : 0, kind = 'open', hx = hx0, hy = 1072;
    if (i === 1 && sendU > -0.45 && sendU < 0.5) { kind = 'point'; hx = 700; lift = sendU < -0.12 ? 34 * ss(seg(sendU, -0.45, -0.12)) : sendU < 0 ? 34 * (1 - seg(sendU, -0.12, 0)) : 8 * Math.sin(Math.PI * seg(sendU, 0, 0.25)); }
    const P = spline([[hx0 + side * 160, 1450], [hx0 + side * 60, 1260], [hx, hy + 60 - lift]], false, 6);
    ink(ctx, P, 52, { taper: false, wob: 0.06, seed: 495 + i });
    ink(ctx, move(P, 4, 3), 38, { taper: false, wob: 0.05, color: OUT.top, seed: 497 + i });
    drawHand(ctx, hx, hy + 40 - lift, -Math.PI / 2 + side * 0.15, kind, side, 1.25);
  });
  ctx.restore();
  stepHeader(ctx, t, s);
  const tg = tag(ctx, t, 11.55, TEXT.leadsTag, 540, ...[w2s(0, 862, c)[1]], { align: 'center' });
  const f2 = w2s(540, 660, c);
  medallionAt(ctx, t, HIT.medallion_stamps[1], f2[0], f2[1], 1);
  return { focus: f2 };
}

// ------------------------------------------------------------------ STEP 2: the lead, the research, one line lifts into the letter
function avatar(ctx, x, y, r, sk = 1) {
  shape(ctx, ellipse(x, y, r, r, 40), { fill: COL.mint, line: 4, seed: 300, grain: 0.15 });
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, TAU); ctx.clip();
  shape(ctx, ellipse(x, y + r * 0.95, r * 0.75, r * 0.5, 30), { fill: COL.coral, line: 3.5, seed: 301, grain: 0.2 });
  shape(ctx, ellipse(x, y + 4, r * 0.4, r * 0.5, 30), { fill: '#C98E62', line: 3.5, seed: 302, grain: 0 });
  shape(ctx, spline([[x - r * 0.46, y - 2], [x - r * 0.42, y - r * 0.46], [x, y - r * 0.62], [x + r * 0.44, y - r * 0.44], [x + r * 0.48, y + r * 0.1], [x + r * 0.3, y - r * 0.2], [x - r * 0.2, y - r * 0.28]], true, 6), { fill: '#1E1714', line: 0, seed: 303, grain: 0.2 });
  [-1, 1].forEach(d => shape(ctx, ellipse(x + d * r * 0.16, y + 2, 3.5, 5, 8), { fill: COL.ink, line: 0, off: [0, 0], grain: 0 }));
  ink(ctx, spline([[x - r * 0.12, y + r * 0.24], [x, y + r * 0.3], [x + r * 0.12, y + r * 0.24]], false, 4), 3, { seed: 304 });
  ctx.restore();
}
function newsSheet(ctx, x, y, mag = 1) {
  shape(ctx, rect(x, y, 540, 300), { fill: COL.white, line: 4, seed: 320, grain: 0.15, shade: [{ pts: rect(x + 470, y - 5, 80, 310), color: COL.paperD, alpha: 0.7 }] });
  text(ctx, 'THE BUSINESS DAILY', x + 270, y + 46, { font: '600 22px Jost', fill: COL.inkSoft, track: 5, align: 'center', pass: true });
  ink(ctx, [[x + 24, y + 62], [x + 516, y + 62]], 3, { seed: 321 });
  text(ctx, TEXT.lead.news[0], x + 30, y + 118, { font: '42px Slab', fill: COL.ink, id: 'news0' });
  text(ctx, TEXT.lead.news[1], x + 30, y + 166, { font: '42px Slab', fill: COL.ink, id: 'news1' });
  for (let i = 0; i < 4; i++) { ink(ctx, [[x + 30, y + 202 + i * 22], [x + 250, y + 202 + i * 22]], 5, { taper: false, seed: 322 + i, color: COL.paperD }); ink(ctx, [[x + 280, y + 202 + i * 22], [x + 510 - i * 30, y + 202 + i * 22]], 5, { taper: false, seed: 330 + i, color: COL.paperD }); }
}
function smallLetter(ctx, t, x, y, lineIn) {
  shape(ctx, move(rect(x, y, 640, 250), 12, 12), { fill: shade(COL.blue, 0.25), line: 0, off: [0, 0], grain: 0, alpha: 0.5 });
  shape(ctx, rect(x, y, 640, 250), { fill: COL.white, line: 4, seed: 340, grain: 0.12 });
  text(ctx, TEXT.letter.hi, x + 40, y + 56, { font: '500 30px Jost', fill: COL.ink, id: 'sl_hi' });
  if (!lineIn) dashed(ctx, rrect(x + 34, y + 76, 572, 48, 10).concat([[x + 34 + 10, y + 76]]), 3, 12, 9, t * 30, COL.inkSoft);
  for (let i = 0; i < 3; i++) ink(ctx, [[x + 40, y + 160 + i * 28], [x + 560 - i * 90, y + 160 + i * 28]], 6, { taper: false, seed: 341 + i, color: COL.paperD });
}
function greenLine(ctx, x, y, w, str, px, o = {}) {
  shape(ctx, rrect(x, y, w, px * 1.5, 10), { fill: COL.greenL, line: 0, seed: 350, grain: 0.3, off: [3, 2] });
  text(ctx, str, x + 14, y + px * 1.08, { font: `500 ${px}px Jost`, fill: COL.ink, id: o.id || 'gl', rec: o.rec !== false });
}
function sceneStep2(ctx, t, s) {
  const col = STEPCOL[1];
  bg(ctx, col);
  const tilt = ss(seg(t, HIT.line_lift - 0.2, HIT.line_drop_in_letter));
  const c = { cx: 540, cy: lerp(640, 700, tilt), z: 1.0 };
  ctx.save(); cam(ctx, c.cx, c.cy, c.z);
  kidney(ctx, 0, 0, 1).length;
  plane(ctx, kidney(900, 1060, 260, 0.2), tint(col, 0.25), { grain: 0.2 });
  // the lead card
  shape(ctx, move(rrect(110, 210, 860, 270, 28), 12, 12), { fill: shade(col, 0.25), line: 0, off: [0, 0], grain: 0, alpha: 0.5 });
  shape(ctx, rrect(110, 210, 860, 270, 28), { fill: COL.white, line: 4.5, seed: 310, grain: 0.15 });
  avatar(ctx, 230, 345, 82);
  text(ctx, TEXT.lead.name, 350, 318, { font: '54px Slab', fill: COL.ink, plate: COL.greenL, off: [4, 4] });
  text(ctx, TEXT.lead.role, 352, 374, { font: '500 36px Jost', fill: COL.ink });
  text(ctx, TEXT.lead.co, 352, 424, { font: '600 32px Jost', fill: COL.greenD });
  // the company file
  newsSheet(ctx, 110, 530);
  const hlU = seg(t, HIT.line_lift - 0.35, HIT.line_lift);
  if (hlU > 0) { ctx.save(); ctx.globalAlpha = 0.55; ctx.globalCompositeOperation = 'multiply'; shape(ctx, rect(132, 610, 440 * hlU, 110), { fill: COL.greenL, line: 0, off: [3, 2], grain: 0.3 }); ctx.restore(); }
  // magnifier sweep over the news (a lens that magnifies at native line weight)
  const [m0, m1] = HIT.magnifier_sweep, mu = seg(t, m0, m1), mOn = t > m0 - 0.3 && t < HIT.line_lift + 0.1;
  if (mOn) {
    const mx = lerp(180, 390, eio(mu)) + Math.sin(mu * Math.PI * 2) * 30, my = 650 + Math.sin(mu * Math.PI) * -12, R = 96, a = pop(t, m0 - 0.3, 0.3);
    ctx.save(); ctx.translate(mx, my); ctx.scale(a, a); ctx.translate(-mx, -my);
    ink(ctx, [[mx + R * 0.7, my + R * 0.7], [mx + R * 1.6, my + R * 1.6]], 26, { taper: false, seed: 360, color: COL.ink });
    ink(ctx, [[mx + R * 0.78, my + R * 0.78], [mx + R * 1.55, my + R * 1.55]], 16, { taper: false, seed: 361, color: '#8B5A35' });
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.clip();
    ctx.fillStyle = COL.white; ctx.fillRect(mx - R, my - R, 2 * R, 2 * R);
    ctx.translate(mx, my); ctx.scale(1.45, 1.45); ctx.translate(-mx, -my);
    text(ctx, TEXT.lead.news[0], 140, 648, { font: '42px Slab', fill: COL.ink, rec: false }); text(ctx, TEXT.lead.news[1], 140, 696, { font: '42px Slab', fill: COL.ink, rec: false });
    ctx.restore();
    ink(ctx, ellipse(mx, my, R, R, 48), 9, { closed: true, seed: 362, wob: 0.15 });
    sparkle(ctx, mx - R * 0.45, my - R * 0.45, 18, { fill: COL.white, alpha: 0.9 });
    ctx.restore();
  }
  // the researched line lifts and drops into the letter
  const LX = 220, LY = 880;
  const fly = seg(t, HIT.line_lift, HIT.line_drop_in_letter), landed = t >= HIT.line_drop_in_letter;
  smallLetter(ctx, t, LX, LY, landed);
  if (t >= HIT.line_lift) {
    const p0 = [140, 620], p1 = [LX + 34, LY + 76], u = eio(fly);
    const x = lerp(p0[0], p1[0], u) + Math.sin(u * Math.PI) * 160, y = lerp(p0[1], p1[1], u) - Math.sin(u * Math.PI) * 60;
    const sc = lerp(0.95, 1, u), rot = Math.sin(u * Math.PI) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    greenLine(ctx, 0, 0, 572, TEXT.lead.line, 26, { id: 'line' });
    ctx.restore();
    if (!landed) { // the pointing finger leads the line down
      drawHand(ctx, x + 560, y + 70, 2.4, 'point', 1, 1.5);
    }
    if (landed) { const k = 1 - seg(t, HIT.line_drop_in_letter, HIT.line_drop_in_letter + 0.4); if (k > 0) for (let i = 0; i < 5; i++) sparkle(ctx, LX + 40 + i * 140, LY + 70 - k * 30, 16 * k, { fill: COL.accent }); }
  }
  ctx.restore();
  stepHeader(ctx, t, s);
  tag(ctx, t, HIT.line_drop_in_letter - 0.25, TEXT.researchTag, 1040, w2s(0, 560, c)[1], { align: 'right', maxW: 300, px: 32 });
  const f = w2s(540, LY + 125, c);
  medallionAt(ctx, t, HIT.medallion_stamps[2], f[0], f[1], 2);
  return { focus: f };
}

// ------------------------------------------------------------------ STEP 3: the letter: your frame + one green line, signed
function sceneStep3(ctx, t, s) {
  const col = STEPCOL[2];
  bg(ctx, col);
  const c = { cx: 560, cy: 660, z: lerp(1, 1.04, ss(seg(t, s.t0, s.t1))) };
  ctx.save(); cam(ctx, c.cx, c.cy, c.z);
  plane(ctx, boomerang(900, 1080, 300, -0.3), tint(col, 0.3), { grain: 0.2 });
  sparkle(ctx, 960, 300, 30, { fill: COL.white }); sparkle(ctx, 1000, 760, 20, { fill: COL.white });
  ctx.save(); ctx.translate(450, 660); ctx.rotate(-0.015); ctx.translate(-450, -660);
  shape(ctx, move(rect(90, 215, 720, 905), 14, 14), { fill: shade(col, 0.25), line: 0, off: [0, 0], grain: 0, alpha: 0.5 });
  shape(ctx, rect(90, 215, 720, 905), { fill: COL.white, line: 4.5, seed: 200, grain: 0.12 });
  const L = TEXT.letter, F = '500 36px Jost';
  text(ctx, L.hi, 150, 320, { font: F, fill: COL.ink });
  const pulse = 1 + 0.06 * Math.sin(Math.PI * seg(t, HIT.letter_tags[1], HIT.letter_tags[1] + 0.4));
  ctx.save(); ctx.translate(140, 410); ctx.scale(1, pulse); ctx.translate(-140, -410);
  shape(ctx, rrect(132, 372, 560, 104, 12), { fill: COL.greenL, line: 0, seed: 201, grain: 0.3, off: [3, 2] });
  ctx.restore();
  text(ctx, L.res[0], 150, 412, { font: F, fill: COL.ink }); text(ctx, L.res[1], 150, 458, { font: F, fill: COL.ink });
  L.offer.forEach((l, i) => text(ctx, l, 150, 562 + i * 48, { font: F, fill: COL.ink }));
  text(ctx, L.ask, 150, 762, { font: F, fill: COL.ink });
  // the signature writes on with the pen
  const [s0, s1] = HIT.signature, su = seg(t, s0, s1);
  if (su > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(140, 820, 30 + 230 * su, 140); ctx.clip();
    text(ctx, L.sig, 150, 910, { font: '700 86px Oleo', fill: COL.ink, plate: COL.green, off: [4, 3], rec: su >= 1 });
    ctx.restore();
    ink(ctx, [[150, 930], [150 + 260 * su, 924]], 3, { seed: 202, breaks: 0.2 });
  }
  const pa = t < s0 ? ss(seg(t, s0 - 0.6, s0 - 0.1)) : 1, pe = t > s1 ? ss(seg(t, s1 + 0.05, s1 + 0.35)) : 0;
  if (pa > 0 && pe < 1) {
    const px = 160 + 240 * su + Math.sin(su * 26) * 8, py = 890 + Math.sin(su * 19) * 14 - (1 - pa) * 120 - pe * 260;
    ink(ctx, [[px, py], [px + 70, py - 90]], 12, { taper: false, seed: 203, color: COL.ink }); ink(ctx, [[px + 6, py - 8], [px + 66, py - 86]], 7, { taper: false, seed: 204, color: COL.green });
    drawHand(ctx, px + 110, py - 40, Math.PI + 0.75, 'grip', 1, 1.5);
  }
  ctx.restore();
  ctx.restore();
  stepHeader(ctx, t, s);
  const ys = [290, 400, 580, 870].map(y => w2s(0, y, c)[1] - 30);
  TEXT.letterTags.forEach((str, i) => tag(ctx, t, HIT.letter_tags[i], str, 1060, ys[i], { align: 'right', px: 30, maxW: 280, star: i === 1 ? COL.green : COL.accent }));
  const f = w2s(450, 700, c);
  medallionAt(ctx, t, HIT.medallion_stamps[3], f[0], f[1], 3);
  return { focus: f };
}

// ------------------------------------------------------------------ STEP 4: the summary card, three ticks, silence, APPROVE
const BTN = { x: 660, y: 860 };
function sceneStep4(ctx, t, s) {
  const col = STEPCOL[3];
  bg(ctx, col);
  const FY = 1120;
  floorBand(ctx, col, FY);
  rays(ctx, BTN.x, BTN.y, 30, 900, tint(col, 0.35), { rot: -t * 0.04, alpha: 0.5 * ss(seg(t, 34.0, 35.0)) * (t < HIT.total_silence[0] ? 1 : 0), r0: 90 });
  // the card
  shape(ctx, move(rrect(130, 205, 820, 320, 26), 12, 12), { fill: shade(col, 0.25), line: 0, off: [0, 0], grain: 0, alpha: 0.5 });
  shape(ctx, rrect(130, 205, 820, 320, 26), { fill: COL.white, line: 4.5, seed: 100, grain: 0.15 });
  text(ctx, TEXT.card.title, 540, 270, { font: '50px Slab', fill: COL.ink, plate: COL.greenL, off: [4, 4], align: 'center' });
  TEXT.card.rows.forEach((r, i) => {
    const y = 340 + i * 62, tk = HIT.ticks_step4[i];
    shape(ctx, rrect(200, y - 2, 40, 40, 8), { fill: t >= tk ? COL.green : COL.paper, line: 3.5, seed: 110 + i, grain: 0.1 });
    text(ctx, r, 270, y + 32, { font: '600 36px Jost', fill: COL.ink });
    const u = seg(t, tk, tk + 0.18); if (u > 0) ink(ctx, [[206, y + 16], [218, y + 32], [246, y - 6]], 7, { upto: u, taper: false, seed: 120 + i, color: COL.ink });
  });
  // the APPROVE pedestal and button
  const pressU = t - HIT.approve_click, press = pressU >= 0 ? 1 - 0.6 * seg(pressU, 0.12, 0.3) : 0;
  shape(ctx, [[BTN.x - 44, BTN.y + 10], [BTN.x + 44, BTN.y + 10], [BTN.x + 64, FY], [BTN.x - 64, FY]], { fill: COL.ivory, line: 4.2, seed: 130, grain: 0.25, shade: [{ pts: rect(BTN.x + 20, BTN.y, 60, 300), color: shade(COL.ivory, 0.12), alpha: 0.9 }] });
  shape(ctx, rrect(BTN.x - 76, BTN.y + 72, 152, 44, 8), { fill: COL.paper, line: 3, seed: 131, grain: 0.1 });
  text(ctx, TEXT.card.btn, BTN.x, BTN.y + 105, { font: '600 26px Jost', fill: COL.ink, track: 4, align: 'center' });
  shape(ctx, ellipse(BTN.x, BTN.y + 10, 80, 26, 40), { fill: COL.ivory, line: 4, seed: 132, grain: 0.2 });
  const by = BTN.y - 8 + press * 9;
  shape(ctx, [[BTN.x - 62, by], [BTN.x - 62, BTN.y + 8], ...ellipse(BTN.x, BTN.y + 8, 62, 20, 20, Math.PI, 0).reverse(), [BTN.x + 62, by]], { fill: COL.greenD, line: 0, seed: 133, grain: 0.2 });
  shape(ctx, ellipse(BTN.x, by, 62, 20, 40), { fill: COL.green, line: 4, seed: 134, grain: 0.25 });
  sparkle(ctx, BTN.x - 22, by - 4, 10, { fill: COL.white, alpha: 0.8 });
  // the presenter: a held body; only the arm and the eyes move
  const pose = { x: 470, y: FY, s: 1.05, dir: 1, view: 'q', face: 'neutral', look: [0, -4], blink: [29.6, 33.4].some(b => t > b && t < b + 0.13) ? 1 : 0 };
  const sil = HIT.total_silence[0];
  const hover = [BTN.x - 46, by - 92], downP = [BTN.x - 34, by - 44];   // wrist targets: the finger comes down onto the cap
  let tgt = null;
  if (t >= 34.0) {
    const up = ss(seg(twos(t), 34.0, 34.6));
    const ant = t < sil ? 0 : t < HIT.approve_click - 0.12 ? ss(seg(t, sil, HIT.approve_click - 0.12)) : 1 - seg(t, HIT.approve_click - 0.12, HIT.approve_click);
    tgt = [lerp(560, hover[0], up), lerp(1000, hover[1], up) - 30 * (t < HIT.approve_click - 0.12 ? ant : 0)];
    if (t >= HIT.approve_click - 0.12) tgt = [hover[0], lerp(hover[1] - 30, downP[1], seg(t, HIT.approve_click - 0.12, HIT.approve_click))];
    pose.armF = ikArm(pose, 'F', ...tgt, true); pose.handF = up > 0.5 ? 'point' : 'open';
    pose.face = 'focus'; pose.look = [6, 4];
  } else if (t >= HIT.ticks_step4[0] - 0.3) { pose.look = [2, -6]; }
  drawOwner(ctx, pose, t);
  stepHeader(ctx, t, s);
  return { focus: [BTN.x, by], btn: [BTN.x, by] };
}

// ------------------------------------------------------------------ PAYOFF: the sends and the replies print an atomic-age pattern
const RINGS = [{ r: 210, n: 6 }, { r: 330, n: 9 }, { r: 450, n: 12 }];
const PC = { x: 540, y: 640 };
function lane(rk, j) {
  const R = RINGS[rk], a = j / R.n * TAU + rk * 0.35, sw = 0.75;   // a curved arm: every send bends the same way
  const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24, rr = 70 + (R.r - 70) * u, aa = a - sw * (1 - u) * u * 2.2 - sw * 0.0; P.push([PC.x + Math.cos(aa) * rr, PC.y + Math.sin(aa) * rr]); }
  return P;
}
function envelope(ctx, x, y, a, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
  shape(ctx, rect(-20, -14, 40, 28), { fill: COL.white, line: 2.6, seed: 250, grain: 0, off: [2, 2] });
  ink(ctx, [[-20, -14], [0, 2], [20, -14]], 2.4, { taper: false, seed: 251 });
  ctx.restore();
}
function drawPattern(ctx, t, s) {
  rays(ctx, PC.x, PC.y, 30, 1100, tint(COL.forest, 0.1), { rot: t * 0.03, alpha: 0.7, r0: 80 });
  for (let i = 0; i < 18; i++) { const a = i * 2.39996, rr = 120 + (i * 37) % 420; shape(ctx, ellipse(PC.x + Math.cos(a) * rr * 1.1, PC.y + Math.sin(a) * rr * 1.25, 5, 5, 8), { fill: tint(COL.forest, 0.3), line: 0, off: [0, 0], grain: 0 }); }
  RINGS.forEach((R, rk) => {
    const t0 = HIT.payoff_rings[rk];
    ink(ctx, ellipse(PC.x, PC.y, R.r, R.r, 90), 2.5, { closed: true, color: tint(COL.forest, 0.25), breaks: 0.45, seed: 260 + rk, alpha: seg(t, t0 - 0.4, t0) });
    for (let j = 0; j < R.n; j++) {
      const P = lane(rk, j), td = t0 + j * 0.03, u = eio(seg(t, td, td + 0.75));
      if (u > 0) dashed(ctx, P, 4, 12, 9, 0, COL.greenL, u);
      if (u > 0 && u < 1) { const p = pointAt(P, u); envelope(ctx, p.x, p.y, p.a, 0.8 + 0.3 * u); }
      const dk = pop(t, td + 0.75, 0.25), end = P[P.length - 1];
      shape(ctx, ellipse(end[0], end[1], 17, 17, 16), { fill: dk > 0 ? COL.accent : tint(COL.forest, 0.2), line: 3, seed: 270 + rk * 20 + j, grain: 0.1 });
      if (dk > 0) star(ctx, end[0], end[1], 34 * dk, { n: 8, inner: 0.35, fill: COL.white, off: [0, 0], rot: j, alpha: 0.85 });
    }
  });
  // the fourth chord: a starburst ring of kidneys = the print's repeat
  const k4 = pop(t, HIT.payoff_rings[3], 0.35);
  if (k4 > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; plane(ctx, kidney(PC.x + Math.cos(a) * 540 * k4, PC.y + Math.sin(a) * 540 * k4, 46 * k4, a), tint(COL.forest, 0.18), { grain: 0.2 }); }
  // replies come home: mustard sparkles running back along the lanes
  HIT.replies_return.forEach((tr, q) => {
    [[2, 1 + q * 4], [1, 2 + q * 3], [0, (q * 2) % 6]].forEach(([rk, j], m) => {
      const u = seg(t, tr + m * 0.08, tr + m * 0.08 + 0.6); if (u <= 0 || u >= 1) return;
      const p = pointAt(lane(rk, j % RINGS[rk].n), 1 - eio(u)); sparkle(ctx, p.x, p.y, 26, { fill: COL.accent, rot: u * 3 });
    });
  });
  // the centre: the APPROVE button seen from above
  shape(ctx, ellipse(PC.x, PC.y, 78, 78, 48), { fill: COL.ivory, line: 4.5, seed: 280, grain: 0.2 });
  shape(ctx, ellipse(PC.x, PC.y, 60, 60, 48), { fill: COL.green, line: 4, seed: 281, grain: 0.25 });
  text(ctx, 'S', PC.x + 1, PC.y + 26, { font: '72px Slab', fill: COL.white, plate: COL.greenD, off: [3, 3], align: 'center', rec: false });
}
function scenePayoff(ctx, t, s) {
  bg(ctx, COL.forest);
  const fold = eio(seg(t, HIT.fold_to_bubble - 0.2, HIT.fold_to_bubble + 0.25));
  if (fold < 1) {
    ctx.save(); ctx.translate(PC.x, PC.y); ctx.rotate(-0.1 * ss(seg(t, s.t0, HIT.fold_to_bubble))); ctx.scale(1 - fold, 1 - fold); ctx.translate(-PC.x, -PC.y);
    drawPattern(ctx, t, s); ctx.restore();
  }
  const bk = pop(t, HIT.fold_to_bubble, 0.32);
  if (bk > 0) {
    rays(ctx, 540, 660, 30, 1100, tint(COL.forest, 0.1), { rot: t * 0.03, alpha: 0.7 * bk, r0: 80 });
    ctx.save(); ctx.translate(540, 660); ctx.scale(bk, bk); ctx.translate(-540, -660);
    chatBubble(ctx, 540, 640, 860, 470, { under: COL.forest, seed: 640 });
    sMark(ctx, 190, 490, 40);
    text(ctx, 'Stynar', 250, 504, { font: '40px Slab', fill: COL.ink, rec: false });
    // reply row
    shape(ctx, rrect(150, 548, 780, 96, 18), { fill: COL.greenT, line: 3.2, seed: 641, grain: 0.1 });
    envelope(ctx, 210, 596, 0, 1.3);
    ink(ctx, [[238, 568], [258, 556], [278, 568]], 4, { taper: false, seed: 642, color: COL.green });
    text(ctx, TEXT.chat.reply, 262, 608, { font: '600 34px Jost', fill: COL.ink, rec: bk > 0.98 });
    // meeting row
    shape(ctx, rrect(150, 664, 780, 160, 18), { fill: COL.paper, line: 3.2, seed: 643, grain: 0.1 });
    shape(ctx, rrect(176, 684, 110, 120, 12), { fill: COL.white, line: 3.2, seed: 644, grain: 0.1 });
    shape(ctx, rrect(176, 684, 110, 34, 10), { fill: COL.green, line: 0, seed: 645, grain: 0.2 });
    text(ctx, 'THU', 231, 780, { font: '38px Slab', fill: COL.ink, align: 'center', rec: false });
    text(ctx, TEXT.chat.meet, 312, 760, { font: '600 34px Jost', fill: COL.ink, rec: bk > 0.98 });
    const sk = pop(t, HIT.meeting_stamp, 0.22);
    if (sk > 0) {
      ctx.save(); ctx.translate(800, 800); ctx.rotate(-0.16); ctx.scale(2 - sk, 2 - sk); ctx.globalAlpha *= clamp(sk);
      shape(ctx, rrect(-112, -36, 224, 72, 10), { fill: null, line: 5, seed: 646, lineColor: COL.green, breaks: 0.25 });
      text(ctx, TEXT.chat.stamp, 0, 16, { font: '46px Slab', fill: COL.green, align: 'center', track: 4, rec: sk > 0.98 });
      ctx.restore();
    }
    ctx.restore();
  }
  return {};
}

// ------------------------------------------------------------------ END: the Stynar card, held still
function sceneEnd(ctx, t, s) {
  bg(ctx, COL.paper);
  const still = Math.min(t, HIT.end_url_pop + 0.4);   // everything stops moving: the frame to screenshot
  rays(ctx, 540, 520, 30, 1300, COL.mint, { rot: still * 0.04, alpha: 0.65, r0: 40 });
  floorBand(ctx, COL.paper, 1150);
  const mk = pop(t, HIT.end_medallion_stamp, 0.3);
  if (mk > 0) {
    ctx.save(); ctx.translate(540, 470); ctx.scale(mk, mk); ctx.rotate((1 - mk) * 0.5);
    star(ctx, 0, 0, 250, { n: 18, inner: 0.82, fill: COL.white, off: [0, 0] });
    sMark(ctx, 0, 0, 190);
    ctx.restore();
  }
  const wk = pop(t, HIT.end_medallion_stamp + 0.25, 0.3);
  if (wk > 0) {
    ctx.save(); ctx.translate(540, 800); ctx.scale(wk, wk); ctx.translate(-540, -800);
    text(ctx, TEXT.end.name, 540, 820, { font: '120px Slab', fill: COL.ink, plate: COL.green, off: [7, 6], align: 'center', rec: wk > 0.98 });
    ctx.restore();
  }
  const tw = seg(t, HIT.end_medallion_stamp + 0.5, HIT.end_medallion_stamp + 1.2);
  if (tw > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 840, 90 + tw * 920, 120); ctx.clip();
    text(ctx, TEXT.end.tag, 540, 916, { font: '700 58px Oleo', fill: COL.ink, plate: COL.accent, off: [4, 3], align: 'center', maxW: 960, rec: tw >= 1 });
    ctx.restore();
  }
  const uk = pop(t, HIT.end_url_pop, 0.3);
  if (uk > 0) {
    ctx.save(); ctx.translate(540, 1030); ctx.scale(uk, uk); ctx.translate(-540, -1030);
    shape(ctx, rrect(220, 985, 640, 92, 46), { fill: COL.white, line: 5, lineColor: COL.greenD, seed: 960, grain: 0.1, off: [6, 5] });
    text(ctx, TEXT.end.url, 540, 1047, { font: '600 48px Jost', fill: COL.ink, align: 'center', rec: uk > 0.98 });
    star(ctx, 190, 1031, 18, { n: 8, inner: 0.4, fill: COL.accent, off: [0, 0] }); star(ctx, 890, 1031, 18, { n: 8, inner: 0.4, fill: COL.accent, off: [0, 0] });
    ctx.restore();
  }
  return {};
}

// ------------------------------------------------------------------ renderer + transitions
const SCENES = { hook: sceneHook, step1: sceneStep1, step2: sceneStep2, step3: sceneStep3, step4: sceneStep4, payoff: scenePayoff, end: sceneEnd };
function drawSection(ctx, t, s) { ctx.save(); const r = SCENES[s.id](ctx, t, s) || {}; ctx.restore(); return r; }
export function renderFilm(ctx, t, Q) {
  setClock(t);
  const idx = S.indexOf(section(t)), s = S[idx], nx = S[idx + 1], pv = S[idx - 1];
  ctx.save();
  const irisOut = nx && nx.kind === 'step' && t >= nx.t0 - BEAT * 0.5 ? nx : null;
  const irisIn = s.kind === 'step' && pv && t < s.t0 + BEAT * 0.4 ? s : null;
  const pressIris = s.id === 'payoff' && t < s.t0 + 0.3;
  const blockIn = s.id === 'end' && t < s.t0 + 0.3;
  if (irisOut || irisIn) {
    const inc = irisOut || irisIn, prev = S[S.indexOf(inc) - 1];
    const k = eio(seg(t, inc.t0 - BEAT * 0.5, inc.t0 + BEAT * 0.4));
    const f = drawSection(ctx, Math.min(t, inc.t0 - 1e-3), prev).focus || [W / 2, H / 2];
    const cx = lerp(f[0], W / 2, k), cy = lerp(f[1], H / 2, k), r = lerp(96, 1100, k * k);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); drawSection(ctx, Math.max(t, inc.t0 + 1e-3), inc); ctx.restore();
    ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 960 });
    if (k < 0.5) { ctx.save(); ctx.globalAlpha = 1 - k * 2; ctx.translate(cx, cy); ctx.scale(1 + k * 3, 1 + k * 3);
      text(ctx, String(inc.i + 1), 0, 96 * 0.38, { font: '106px Slab', fill: COL.ink, plate: COL.white, off: [5, 5], align: 'center', rec: false }); ctx.restore(); }
  } else if (pressIris) {
    const f = drawSection(ctx, pv.t1 - 1e-3, pv).btn || [W / 2, H / 2];
    const k = eio(seg(t, s.t0, s.t0 + 0.3));
    const cx = lerp(f[0], PC.x, k), cy = lerp(f[1], PC.y, k), r = lerp(60, 1100, k * k);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); drawSection(ctx, t, s); ctx.restore();
    ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 961 });
  } else if (blockIn) {
    const k = eio(seg(t, s.t0, s.t0 + 0.3));
    drawSection(ctx, pv.t1 - 1e-3, pv);
    ctx.save(); ctx.beginPath(); ctx.rect(0, H * (1 - k), W, H); ctx.clip(); drawSection(ctx, t, s); ctx.restore();
    ink(ctx, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 6, { seed: 963 });
  } else drawSection(ctx, t, s);
  ctx.restore();
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) subtitle(ctx, t);
}

// ------------------------------------------------------------------ sound events (the same times drive the pictures)
function buildEvents() {
  EVS = [];
  V.forEach(v => ev(v.t, 'vo', { id: v.id }));
  HIT.card_falls.forEach((t, i) => { ev(t - 0.1, 'lean', { pan: i % 2 ? -0.3 : 0.3 }); ev(t + 0.22, 'card_slap', { pan: i % 2 ? -0.5 : 0.5, pitch: i }); });
  ev(0.9, 'pen_write', { dur: 0.7 }); ev(HIT.title_slab, 'stamp', { gain: 0.8 }); ev(HIT.title_slab, 'paper_swish', { gain: 0.6 });
  ev(3.0, 'pop', {}); ev(3.3, 'tap', { gain: 0.5 });
  HIT.medallion_stamps.forEach(t => { ev(t, 'stamp', {}); ev(t + 0.25, 'iris', { dur: 0.45 }); });
  // step 1
  ev(7.3, 'pop', { gain: 0.6 }); ev(7.5, 'typing', { dur: 1.9 }); ev(HIT.send_click_step1, 'send', {});
  ev(HIT.lead_tile_stamps[0] - 0.3, 'pop', { gain: 0.6 });
  HIT.lead_tile_stamps.forEach((t, i) => ev(t, 'tile', { n: i }));
  ev(11.55, 'pop', { gain: 0.6 });
  // step 2
  ev(HIT.magnifier_sweep[0] - 0.3, 'slide', {}); ev(HIT.magnifier_sweep[0], 'whistle', { up: 1 }); ev(HIT.magnifier_sweep[1] - 0.35, 'whistle', { up: 0 });
  ev(HIT.line_lift - 0.35, 'pen_write', { dur: 0.35 }); ev(HIT.line_lift, 'paper_swish', {}); ev(HIT.line_drop_in_letter, 'paper_land', {});
  ev(HIT.line_drop_in_letter - 0.25, 'pop', { gain: 0.6 });
  // step 3
  HIT.letter_tags.forEach(t => ev(t, 'pop', { gain: 0.55 }));
  ev(HIT.signature[0] - 0.6, 'grab', {}); ev(HIT.signature[0], 'pen_write', { dur: HIT.signature[1] - HIT.signature[0] });
  // step 4
  HIT.ticks_step4.forEach((t, i) => { ev(t, 'tick', { n: i }); });
  ev(34.0, 'whoosh', { dur: 0.45, gain: 0.4 });
  ev(HIT.approve_click, 'click_big', {}); ev(HIT.approve_click + 0.02, 'iris', { dur: 0.35 });
  // payoff
  HIT.payoff_rings.forEach((t, i) => ev(t, 'sends', { n: i }));
  RINGS.forEach((R, rk) => { for (let j = 0; j < R.n; j += 3) ev(HIT.payoff_rings[rk] + j * 0.03 + 0.75, 'land', { pan: Math.cos(j / R.n * TAU) * 0.6 }); });
  HIT.replies_return.forEach((t, i) => ev(t + 0.5, 'beep', { n: i }));
  ev(HIT.fold_to_bubble - 0.15, 'fold', {}); ev(HIT.fold_to_bubble, 'pop', {});
  ev(HIT.meeting_stamp, 'stamp', {});
  // end
  ev(HIT.end_wipe, 'paper_swish', {}); ev(HIT.end_medallion_stamp, 'stamp', {}); ev(HIT.end_medallion_stamp + 0.25, 'pop', { gain: 0.6 });
  ev(HIT.end_medallion_stamp + 0.5, 'pen_write', { dur: 0.7 }); ev(HIT.end_url_pop, 'pop', {});
  EVS.sort((a, b) => a.t - b.t);
}
