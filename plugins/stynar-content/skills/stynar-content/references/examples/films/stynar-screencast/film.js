// "Stynar inside Claude": timeline. VO at fixed times, visual beats hung on spoken words, camera, mascot, cursor, UI state, sound events.
// Actor / Cursor / camera mechanics adapted from the Lemo-Opuscar Mascot Screencast engine.
import { clamp, lerp, seg, ss, eio, eo, back, hash } from '/core/lib.js';
import { WIN } from './ui.js';

export const BPM = 100, B = 60 / BPM;
export const DUR = 54.0;
export const VO = { v01: 0.6, v02: 5.6, v03: 9.9, v04: 12.8, v05: 18.4, v06: 22.0, v07: 25.6, v08: 30.45, v09: 35.95, v10: 38.9, v11: 43.0, v12: 46.8 };
let WORDS = {};
const nrm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const W = (id, word, n = 0) => { const ws = WORDS[id] || []; let k = 0;
  for (const [w, a] of ws) if (nrm(w) === nrm(word) && k++ === n) return VO[id] + Math.max(0, a);
  throw new Error(`word ${word} not in ${id}`); };

export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
function typing(t0, text, cps = 14, seed = 1) {
  const T = []; let t = t0;
  for (let i = 0; i < text.length; i++) { const r = hash(seed * 31 + i * 7.3);
    t += (1 / cps) * (.55 + r * .9) + (text[i] === ' ' ? .03 : 0); T.push(t); ev(t, 'key', { v: .6 + r * .4 }); }
  return T;
}
const typed = (T, text, t) => { let n = 0; while (n < T.length && T[n] <= t) n++; return text.slice(0, n); };

// ───────── camera (one take; a later move starts from the earlier one's current value)
const EASE = { eio, ss, eo, whip: x => { x = clamp(x); return x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2; } };
const CAM0 = [540, 675, 1.0], MOVES = [];
const cam = (t0, d, to, e = 'eio') => MOVES.push({ t0, d, to, e });
export function camAt(t) {
  let v = CAM0.slice(); v[2] = Math.log(v[2]);
  for (const m of MOVES) { if (t <= m.t0) break; const p = EASE[m.e]((t - m.t0) / m.d);
    v = [lerp(v[0], m.to[0], p), lerp(v[1], m.to[1], p), lerp(v[2], Math.log(m.to[2]), p)]; }
  const z = Math.max(1, Math.exp(v[2])), hw = 540 / z, hh = 675 / z;          // never show beyond the monitor
  return [clamp(v[0] + Math.sin(t * .7) * 1.0, hw, 1080 - hw), clamp(v[1] + Math.sin(t * .53 + 1) * .8, hh, 1350 - hh), z];
}

// ───────── the mascot
class Actor {
  constructor(px = 5) { this.px = px; this.segs = []; this.jumps = []; }
  add(s) { this.segs.push(s); return this; }
  stand(t0, t1, at, o = {}) { return this.add({ k: 'stand', t0, t1, at, ...o }); }
  walk(t0, t1, from, to, o = {}) { for (let t = t0 + .06; t < t1; t += .11) ev(t, 'step', { v: .5 }); return this.add({ k: 'walk', t0, t1, from, to, ...o }); }
  jump(t0, t1, from, to, h = 90, o = {}) { this.jumps.push({ t0, t1 }); ev(t0 - .02, 'jump', { d: t1 - t0 }); ev(t1, 'land', { v: o.big ? 1 : .6 }); return this.add({ k: 'jump', t0, t1, from, to, h, ...o }); }
  hide(t0, t1) { return this.add({ k: 'hide', t0, t1 }); }
  seg(t) { let s = null; for (const x of this.segs) { if (x.t0 <= t && t < x.t1) return x; if (x.t0 <= t) s = x; } return s; }
  eval(t, A) {
    const s = this.seg(t); if (!s || s.k === 'hide') return null;
    const px = s.px || this.px; let pos, legs = 'stand', flip = s.flip || false, sq = 0, rot = 0, arms = 'down', eyes = 'n';
    const P = f => typeof f === 'function' ? f(A, t) : f;
    if (s.k === 'stand') pos = P(s.at);
    if (s.k === 'walk') { const a = P(s.from), b = P(s.to); if (!a || !b) return null; const p = ss(seg(t, s.t0, s.t1));
      pos = { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) }; legs = Math.floor(t * 9) % 2 ? 'walkA' : 'walkB'; flip = b.x < a.x; }
    if (s.k === 'jump') { const a = P(s.from), b = P(s.to); if (!a || !b) return null; const p = seg(t, s.t0, s.t1);
      const ap = Math.min(a.y, b.y) - s.h, cy = 2 * ap - (a.y + b.y) / 2;
      pos = { x: lerp(a.x, b.x, p), y: (1 - p) ** 2 * a.y + 2 * (1 - p) * p * cy + p * p * b.y }; legs = 'tuck';
      flip = b.x < a.x - 2 ? true : b.x > a.x + 2 ? false : flip; sq = p < .5 ? -.22 * (1 - p * 2) : -.12 * (p * 2 - 1); arms = 'up'; }
    if (!pos) return null;
    for (const j of this.jumps) {
      if (t >= j.t0 - .14 && t < j.t0) sq = Math.max(sq, .28 * ss(seg(t, j.t0 - .14, j.t0)));
      if (t >= j.t1 && t < j.t1 + .22) { const k = seg(t, j.t1, j.t1 + .22); sq = .34 * (1 - k) * Math.cos(k * 7); }
    }
    if (s.k === 'stand' && !s.still) { const bp = ((t % B) + B) % B; if (bp < .12) sq += .07 * Math.sin(bp / .12 * Math.PI); }
    const bl = Math.floor(t / 2.7), bt = t - bl * 2.7 - hash(bl * 3.7) * 1.8;
    if (bt > 0 && bt < .1) eyes = 'blink';
    if (s.eyes) { const e = typeof s.eyes === 'function' ? s.eyes(t) : s.eyes; if (e && !(eyes === 'blink' && 'nlr'.includes(e))) eyes = e; }
    if (s.arms) arms = typeof s.arms === 'function' ? s.arms(t) : s.arms;
    const x = Math.round(pos.x / (px / 2)) * (px / 2);
    return { x, y: pos.y, px, flip, sq, rot, legs, arms, eyes, op: 1, shadow: s.k === 'jump' ? 0 : 1, pencil: s.pencil };
  }
}
class Cursor {
  constructor() { this.moves = []; this.clicks = []; this.vis = []; }
  show(t0, t1) { this.vis.push([t0, t1]); return this; }
  move(t0, t1, to, arc = 36) { this.moves.push({ t0, t1, to, arc }); return this; }
  click(t) { this.clicks.push(t); ev(t, 'click'); return this; }
  eval(t, A) {
    let op = 0; for (const [a, b] of this.vis) op = Math.max(op, Math.min(seg(t, a, a + .15), 1 - seg(t, b - .2, b)));
    if (op <= 0) return null;
    let p = null, prev = null;
    for (const m of this.moves) { const to = m.to(A, t); if (!to) continue;
      if (t < m.t0) break;
      if (!prev) { p = to; prev = to; continue; }
      const k = seg(t, m.t0, m.t1), e = eio(k), from = prev, dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy) || 1;
      p = { x: lerp(from.x, to.x, e) - dy / L * m.arc * Math.sin(Math.PI * e), y: lerp(from.y, to.y, e) + dx / L * m.arc * Math.sin(Math.PI * e), sp: Math.abs(Math.sin(Math.PI * k)) * L / (m.t1 - m.t0) };
      prev = k >= 1 ? to : from; if (k < 1) break; }
    if (!p) return null;
    let sc = 1, ring = 0; for (const c of this.clicks) { if (t >= c && t < c + .1) sc = .82; if (t >= c && t < c + .45) ring = seg(t, c, c + .45); }
    return { ...p, op, sc, ring };
  }
}
// anchors (when an element is absent, keep its last position)
const at = (key, fx = .5, fy = 0, dx = 0, dy = 0) => { let last = null; return A => { const p = A(key, fx, fy); if (p) last = { x: p.x + dx, y: p.y + dy }; return last; }; };
const pt = (x, y) => () => ({ x, y });

export const SUBS = [], T = {};
let M, CUR, TY = {};
export function build(words, lines) {
  WORDS = words; EV.length = 0; MOVES.length = 0; SUBS.length = 0;
  M = new Actor(5); CUR = new Cursor();
  const dur = words.__dur, ids = Object.keys(VO);
  ids.forEach((id, i) => { const t = VO[id]; ev(t, 'vo', { id });
    const need = Math.max(1.8, dur[id] + .6), nxt = i + 1 < ids.length ? VO[ids[i + 1]] - .12 : DUR - .3;
    SUBS.push({ id, t0: t, t1: Math.min(nxt, t + need + .4), text: (lines[id].sub || lines[id].text), burn: id !== 'v12' }); });   // the last line is written on the desktop, so it is not burned in (it stays in the .srt)

  // ═════ times (hung on spoken words)
  T.land0 = 1.55;
  T.ch = [[5.0, '01', 'Add a connector'], [12.05, '02', 'Name it'], [21.3, '03', 'Connect'], [29.9, '04', 'Use it in a chat']];
  T.ch.forEach(([t0]) => ev(t0, 'wipe'));
  T.custom = W('v02', 'customize'); T.conn = W('v02', 'connectors');
  T.add = W('v03', 'add') ; T.addCustom = W('v03', 'add', 1); T.dlg = T.addCustom + .35;
  T.nameT = W('v04', 'steiner') - .15; TY.name = typing(T.nameT, 'Stynar', 11, 2);
  T.paste = W('v04', 'paste') + .05; T.url = T.paste + .12; ev(T.paste, 'paste');
  T.cont = 17.25; T.step2 = T.cont + .3;
  T.rec = W('v05', 'recommended'); T.addBtn = W('v05', 'add'); T.row = T.addBtn + .35;
  T.connect = W('v06', 'connect'); T.sw = T.connect + .4;
  T.read = W('v07', 'read'); T.write = W('v07', 'make'); T.approve = W('v07', 'approve'); T.swOut = T.approve + .3;
  T.plus = W('v08', 'plus'); T.hovConn = W('v08', 'connectors'); T.tog = W('v08', 'steiner') + .1; T.menuOut = T.tog + .7;
  T.typeT = 36.2; TY.prompt = typing(T.typeT, 'Find heads of marketing at Series A SaaS companies in London, and draft a campaign.', 50, 5);
  T.enter = TY.prompt[TY.prompt.length - 1] + .18; ev(T.enter, 'enter');
  T.tool1 = T.enter + .5; T.rows = [0, 1, 2, 3].map(i => W('v10', 'leads') - .25 + i * .2); T.toolDone = T.rows[3] + .25;
  T.mail = W('v10', 'drafts') - .1; T.ask = 42.75; T.spot = W('v11', 'nothing') - .05; T.spotEnd = W('v11', 'yes') + .6;
  T.yesT = 45.05; TY.yes = typing(T.yesT, 'Yes, start it', 22, 9); T.enter2 = TY.yes[TY.yes.length - 1] + .15; ev(T.enter2, 'enter');
  T.tool2 = T.enter2 + .35; T.started = T.tool2 + .55;
  T.shrink = 47.2; T.endT = 47.75; T.urlT = W('v12', 'link') - .2; T.dockLand = 48.25; T.wave = 51.6;
  ev(T.tog, 'toggle'); ev(T.approve + .02, 'chime'); ev(T.started, 'chime'); ev(T.shrink, 'whoosh', { d: .7 }); ev(T.row, 'pop'); ev(T.dlg, 'pop'); ev(T.sw, 'pop');
  ev(T.tool1, 'tick'); ev(T.toolDone, 'tick'); ev(T.tool2, 'tick'); T.rows.forEach(r => ev(r, 'blip'));
  ev(T.ask - .15, 'silence', { d: .4 });

  // ═════ camera (the main pane is centred near x 653)
  cam(.2, 4.4, [589, 650, 1.1], 'ss');                            // drift toward the chat box while the mascot lands
  cam(5.5, .5, [470, 520, 1.42]);                                 // (under the wipe) sidebar + greeting
  cam(T.conn - .1, .7, [640, 420, 1.45]);                         // the Connectors page
  cam(T.add - .45, .55, [732, 380, 1.55]);                        // + Add
  cam(T.dlg - .05, .6, [653, 520, 1.42]);                         // the dialog
  cam(12.55, .5, [653, 470, 1.6]);                                // (under the wipe) the fields
  cam(T.paste, .8, [660, 520, 1.66]);                             // push to the URL
  cam(T.step2 - .1, .6, [653, 560, 1.4]);
  cam(T.row - .1, .7, [640, 420, 1.42]);                          // the new row
  cam(21.8, .5, [700, 400, 1.5]);                                 // (under the wipe) Connect
  cam(T.sw - .05, .6, [510, 590, 1.32]);                          // the Stynar window
  cam(T.read - .4, .7, [510, 760, 1.5]);                          // the choices
  cam(T.swOut, .7, [640, 420, 1.42]);                             // back to the row
  cam(30.4, .4, [653, 1000, 1.4]);                                // (under the wipe) the chat box
  cam(T.plus - .3, .6, [600, 920, 1.5]);                          // the + menu
  cam(T.menuOut + .1, .7, [653, 1060, 1.45]);                     // the caret
  cam(T.enter, .5, [653, 520, 1.4], 'whip');                      // whip up to the answer
  cam(T.rows[0] - .2, 1.4, [653, 600, 1.4]);                      // follow the leads
  cam(T.ask - .1, .9, [653, 830, 1.5]);                           // push-in + vignette freeze
  cam(T.spotEnd, .6, [653, 760, 1.3]);
  cam(T.shrink - .2, .8, [540, 675, 1.0]);                        // the whole desktop
  cam(T.dockLand + .6, DUR - T.dockLand - .6, [540, 690, 1.03], 'ss');

  // ═════ the mascot
  const pbTop = at('pb', .88, 0), title = at('greet', .5, 0);
  M.hide(0, .85).jump(.85, T.land0, pt(560, -40), pbTop, 30, { big: true })
    .stand(T.land0, 5.0, pbTop, { eyes: t => t < 2.6 ? 'happy' : t < 3.4 ? 'u' : 'n', arms: t => t > 2.6 && t < 3.6 ? 'wave' : 'down' })
    .hide(5.0, 5.9)
    .stand(5.9, T.custom + .05, title, { eyes: 'l' })
    .jump(T.custom + .05, T.custom + .5, title, at('row-conn', .6, 0), 60)
    .stand(T.custom + .5, T.conn + .3, at('row-conn', .6, 0), { eyes: 'l' })
    .jump(T.conn + .3, T.conn + .8, at('row-conn', .6, 0), at('add', .5, 0), 70)
    .stand(T.conn + .8, T.dlg + .2, at('add', .5, 0), { eyes: t => t < T.add - .2 ? 'l' : t < T.addCustom ? 'd' : 'wide' })
    .jump(T.dlg + .2, T.dlg + .7, at('add', .5, 0), at('dlg', .82, 0), 60)
    .stand(T.dlg + .7, 12.2, at('dlg', .82, 0), { eyes: 'd' })
    .hide(12.2, 13.05)
    .stand(13.05, T.nameT + .2, at('dlg', .82, 0), { eyes: 'd' })
    .jump(T.nameT + .2, T.nameT + .6, at('dlg', .82, 0), at('f-name', .78, 0), 50)
    .stand(T.nameT + .6, T.url + .2, at('f-name', .78, 0), { eyes: t => t < TY.name[5] + .1 ? 'l' : 'happy' })
    .jump(T.url + .2, T.url + .6, at('f-name', .78, 0), at('f-url', .86, 0), 40)
    .stand(T.url + .6, T.step2, at('f-url', .86, 0), { eyes: 'l', arms: t => t > T.url + .8 && t < T.url + 1.6 ? 'up' : 'down' })
    .stand(T.step2, T.addBtn + .15, at('dlg', .86, 0), { eyes: t => t < T.rec ? 'n' : 'd' })
    .jump(T.addBtn + .15, T.row + .45, at('dlg', .86, 0), at('row-stynar', .62, 0), 70, { big: true })
    .stand(T.row + .45, 21.4, at('row-stynar', .62, 0), { eyes: 'happy', arms: t => t < T.row + 1.2 ? 'up' : 'down' })
    .hide(21.4, 22.25)
    .stand(22.25, T.sw + .15, at('row-stynar', .62, 0), { eyes: 'r' })
    .jump(T.sw + .15, T.sw + .65, at('row-stynar', .62, 0), at('sw', .8, 0, 0, 0), 80)
    .stand(T.sw + .65, T.read - .2, at('sw', .8, 0), { eyes: 'd' })
    .jump(T.read - .2, T.read + .2, at('sw', .8, 0), at('acc-write', .82, 0), 50)
    .stand(T.read + .2, T.swOut, at('acc-write', .82, 0), { eyes: t => t < T.write ? 'l' : t < T.approve ? 'd' : 'happy', arms: t => t > T.approve && t < T.swOut ? 'up' : 'down' })
    .jump(T.swOut, T.swOut + .6, at('acc-write', .82, 0), at('row-stynar', .62, 0), 60)
    .stand(T.swOut + .6, 29.9, at('row-stynar', .62, 0), { eyes: 'happy' })
    .hide(29.9, T.tog - .45)
    .jump(T.tog - .45, T.tog, at('psub', .6, 0, 0, -160), at('tog', .5, 0), 40, { big: true })
    .stand(T.tog, T.menuOut, at('tog', .5, 0), { eyes: t => t < T.tog + .3 ? 'shut' : 'happy', arms: t => t < T.tog + .5 ? 'up' : 'down' })
    .jump(T.menuOut, T.menuOut + .5, at('tog', .5, 0), at('pb', .84, 0), 60)
    .stand(T.menuOut + .5, T.enter, at('pb', .84, 0), { eyes: 'l' })
    .jump(T.enter, T.enter + .45, at('pb', .84, 0), at('u1', .3, 0), 120)
    .stand(T.enter + .45, T.rows[0] - .1, at('u1', .3, 0), { eyes: 'd' })
    .walk(T.rows[0] - .1, T.rows[3] + .3, at('leads', .08, 0), at('leads', .9, 0))
    .stand(T.rows[3] + .3, T.mail, at('leads', .9, 0), { eyes: 'happy' })
    .jump(T.mail, T.mail + .45, at('leads', .9, 0), at('mail', .8, 0), 50)
    .stand(T.mail + .45, T.ask + .1, at('mail', .8, 0), { eyes: 'd', pencil: true })
    .stand(T.ask + .1, T.enter2, at('mail', .8, 0), { eyes: t => t < T.spot + .6 ? 'r' : 'u', still: true })
    .jump(T.enter2, T.enter2 + .45, at('mail', .8, 0), at('u2', .3, 0), 80)
    .stand(T.enter2 + .45, T.shrink, at('u2', .3, 0), { eyes: t => t < T.started ? 'd' : 'happy', arms: t => t > T.started && t < T.started + .7 ? 'up' : 'down' })
    .jump(T.shrink, T.dockLand, at('u2', .3, 0), at('dock-stynar', .5, 0), 160, { big: true })
    .stand(T.dockLand, DUR, at('dock-stynar', .5, 0), { eyes: t => t < T.urlT ? 'u' : t < 50.6 ? 'happy' : 'n', arms: t => t > T.wave && t < T.wave + 1.4 ? 'wave' : 'down' });

  // ═════ the cursor (the user)
  CUR.show(5.9, 21.3).show(22.25, 29.8).show(30.8, 35.9).show(44.6, 46.4);
  CUR.move(0, 5.9, at('sb-new', .5, .5, 40, 0)).move(T.custom - .55, T.custom - .05, at('sb-customize', .3, .5)).click(T.custom)
    .move(T.conn - .5, T.conn - .05, at('row-conn', .25, .5)).click(T.conn)
    .move(T.add - .5, T.add - .05, at('add', .5, .5)).click(T.add)
    .move(T.addCustom - .4, T.addCustom - .05, at('mi-custom', .4, .5)).click(T.addCustom)
    .move(13.1, T.nameT - .2, at('f-name', .3, .5)).click(T.nameT - .1)
    .move(T.paste - .45, T.paste - .1, at('f-url', .3, .5)).click(T.paste - .05)
    .move(T.cont - .55, T.cont - .05, at('d-continue', .5, .5)).click(T.cont)
    .move(T.rec - .2, T.rec + .4, at('r-id', .1, .5))
    .move(T.addBtn - .5, T.addBtn - .05, at('d-add', .5, .5)).click(T.addBtn)
    .move(22.3, T.connect - .05, at('connect', .5, .5)).click(T.connect)
    .move(T.read - .5, T.read - .05, at('acc-read', .1, .3))
    .move(T.write - .4, T.write - .05, at('acc-write', .1, .3)).click(T.write)
    .move(T.approve - .5, T.approve - .05, at('approve', .5, .5)).click(T.approve)
    .move(30.8, T.plus - .05, at('plus', .5, .5)).click(T.plus)
    .move(T.hovConn - .4, T.hovConn - .05, at('pm-conn', .4, .5))
    .move(T.hovConn + .2, T.tog - .6, at('pr-stynar', .4, .5))
    .move(T.menuOut, T.menuOut + .4, at('pb', .4, .4)).click(T.menuOut + .45)
    .move(44.6, T.yesT - .1, at('pb', .4, .4)).click(T.yesT - .05);
  ev(T.dockLand + .2, 'hit');
}

// ───────── per frame: UI state
export function frame(t) {
  const F = { t, hud: {}, actors: [M], cursor: CUR, cam: camAt(t), desk: {} };
  const A = { page: 'home', prompt: {}, sideOn: 'new' };
  F.app = A;
  if (t < 5.4) { A.prompt = { focus: t > T.land0 }; }
  else if (t < T.conn) { A.page = 'home'; A.sideHov = t > T.custom - .4 ? 'customize' : null; if (t >= T.custom) { A.page = 'customize'; A.sideOn = 'customize'; A.hovConn = t > T.conn - .4; } }
  else if (t < 21.4) {
    A.page = 'connectors'; A.sideOn = 'customize';
    A.addHot = t > T.add - .3 && t < T.addCustom + .3;
    if (t >= T.add && t < T.dlg + .1) { A.addMenu = back(seg(t, T.add, T.add + .25)) * (1 - seg(t, T.dlg - .05, T.dlg + .1)); A.addHl = t > T.addCustom - .35; }
    if (t >= T.dlg && t < T.row) {
      const out = seg(t, T.addBtn + .05, T.row);
      A.dlg = { p: Math.min(seg(t, T.dlg, T.dlg + .3), 1 - out), step: t < T.step2 ? 1 : 2,
        name: typed(TY.name, 'Stynar', t), url: t >= T.url ? 'https://mcp.stynar.com' : '', focus: t < T.paste - .05 ? (t > T.nameT - .1 ? 'name' : null) : 'url',
        caret: Math.floor(t * 2.4) % 2 === 0, hot: (t > T.cont - .3 && t < T.cont + .15) || (t > T.addBtn - .3 && t < T.addBtn + .1), hov: t > T.rec + .2 };
    }
    if (t >= T.row) A.row = { op: seg(t, T.row, T.row + .25) };
  }
  else if (t < 29.9) {
    A.page = 'connectors'; A.sideOn = 'customize';
    A.row = { op: 1, hot: t > T.connect - .3 && t < T.connect + .2, connected: t >= T.swOut + .2 };
    if (t >= T.sw && t < T.swOut + .3) A.sw = { p: Math.min(seg(t, T.sw, T.sw + .3), 1 - seg(t, T.swOut, T.swOut + .3)), choice: t >= T.write ? 'write' : null, hot: t > T.approve - .3 && t < T.approve + .2 };
  }
  else {
    A.page = 'chat'; A.sideOn = 'new';
    const P = A.prompt; P.focus = true;
    if (t >= T.plus && t < T.menuOut + .2) P.menu = { p: Math.min(back(seg(t, T.plus, T.plus + .25)), 1 - seg(t, T.menuOut, T.menuOut + .2)), hl: t > T.hovConn - .1, sub: t > T.hovConn ? Math.min(seg(t, T.hovConn, T.hovConn + .2), 1 - seg(t, T.menuOut, T.menuOut + .2)) : 0, on: t >= T.tog };
    if (t >= T.typeT && t < T.enter) { P.text = typed(TY.prompt, 'Find heads of marketing at Series A SaaS companies in London, and draft a campaign.', t); P.caret = Math.floor(t * 2.4) % 2 === 0 || P.text.length > 0; }
    else if (t >= T.yesT && t < T.enter2) { P.text = typed(TY.yes, 'Yes, start it', t); P.caret = true; }
    else P.caret = t > T.menuOut + .45 && Math.floor(t * 2.4) % 2 === 0 && t < T.shrink;
    const ms = [];
    if (t >= T.enter) {
      const k = eo(seg(t, T.enter, T.enter + .35));
      ms.push({ k: 'u', id: 'u1', html: 'Find heads of marketing at Series A SaaS companies in London, and draft a campaign.', tf: `translateY(${(1 - k) * 380}px)`, op: Math.min(1, k * 3) });
    }
    if (t >= T.tool1) ms.push({ k: 'tool', name: 'find_leads', done: t >= T.toolDone, op: seg(t, T.tool1, T.tool1 + .15) });
    if (t >= T.rows[0] - .1) ms.push({ k: 'leads', rows: [['Priya Shah', 'Head of Marketing', 'Lumen · London'], ['Tom Okafor', 'VP Marketing', 'Ledgerly · London'], ['Sara Lind', 'Head of Growth Mktg', 'Brightpath · London'], ['Dev Patel', 'Head of Marketing', 'Orbitly · London']]
      .map(([n, r, c], i) => ({ n, r, c, op: seg(t, T.rows[i], T.rows[i] + .12) })), op: seg(t, T.rows[0] - .1, T.rows[0]) });
    if (t >= T.mail) ms.push({ k: 'mail', op: seg(t, T.mail, T.mail + .2), tf: `translateY(${(1 - eo(seg(t, T.mail, T.mail + .3))) * 10}px)` });
    if (t >= T.ask) ms.push({ k: 'ask', op: seg(t, T.ask, T.ask + .2) });
    if (t >= T.enter2) { const k = eo(seg(t, T.enter2, T.enter2 + .35)); ms.push({ k: 'u', id: 'u2', html: 'Yes, start it', tf: `translateY(${(1 - k) * 300}px)`, op: Math.min(1, k * 3) }); }
    if (t >= T.tool2) ms.push({ k: 'tool', name: 'start_campaign', done: t >= T.started, op: seg(t, T.tool2, T.tool2 + .15) });
    if (t >= T.started) ms.push({ k: 't', html: 'Campaign started. Replies will show up here.', op: seg(t, T.started, T.started + .2) });
    A.msgs = ms; A.scroll = t >= T.enter2 ? -260 * eo(seg(t, T.enter2, T.enter2 + .5)) : 0;
  }
  // the ending: the window shrinks into the dock, the desktop speaks
  if (t >= T.shrink - .6) F.desk.dock = seg(t, T.shrink - .6, T.shrink - .2);
  if (t >= T.shrink) { const k = eio(seg(t, T.shrink, T.shrink + .6)); A.winSt = { op: 1 - seg(t, T.shrink + .35, T.shrink + .6), tf: `translate(${k * 340}px,${k * 560}px) scale(${1 - k * .92})` }; if (k >= 1) F.app = null; }
  if (t >= T.endT) { F.desk.end = eo(seg(t, T.endT, T.endT + .5)); F.desk.url = back(seg(t, T.urlT, T.urlT + .3)); }
  hud(F, t);
  return F;
}
const WP_IN = .45, WHOLD = .7, WOUT = .45;   // chapter wipe: 1.6 s in all
function hud(F, t) {
  const H = F.hud;
  const s = SUBS.find(x => t >= x.t0 && t < x.t1 && x.burn);
  if (s) H.cap = { text: s.text, op: Math.min(seg(t, s.t0, s.t0 + .12), 1 - seg(t, s.t1 - .15, s.t1)), y: (1 - eo(seg(t, s.t0, s.t0 + .2))) * 10 };
  for (const [t0, no, nm] of T.ch) {
    if (t >= t0 && t < t0 + WP_IN + WHOLD + WOUT) { const u = t - t0;   /* blocks sweep in, hold with the chapter title, sweep out */
      H.wipe = { p: u < WP_IN ? u / WP_IN * .47 : u < WP_IN + WHOLD ? .47 + (u - WP_IN) / WHOLD * .06 : .53 + (u - WP_IN - WHOLD) / WOUT * .47, no, nm }; }
    if (t >= t0 + .6 && t < t0 + 6.0) H.chap = { no, nm, op: Math.min(seg(t, t0 + .6, t0 + .9), 1 - seg(t, t0 + 5.7, t0 + 6.0)) };
  }
  const KC = [[T.paste - .4, ['⌘', 'V'], 'paste', [T.paste]], [T.enter - .5, ['↵'], 'send', [T.enter]], [T.enter2 - .45, ['↵'], 'send', [T.enter2]]];
  for (const [t0, keys, label, press] of KC) if (t >= t0 && t < t0 + 1.3) H.keys = { keys, label, op: Math.min(seg(t, t0, t0 + .15), 1 - seg(t, t0 + 1.05, t0 + 1.3)), dn: press.some(p => t >= p && t < p + .18), y: (1 - back(seg(t, t0, t0 + .3))) * 20 };
  if (t > T.spot - .2 && t < T.spotEnd + .3) H.spot = { key: 'ask', op: Math.min(seg(t, T.spot - .2, T.spot + .2), 1 - seg(t, T.spotEnd, T.spotEnd + .3)) };
}
