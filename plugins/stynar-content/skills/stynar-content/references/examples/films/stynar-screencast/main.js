// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.SUBS. Renderer adapted from the Lemo-Opuscar Mascot Screencast engine.
import { clamp, seg, eo, hash } from '/core/lib.js';
import * as UI from './ui.js';
import * as MS from './mascot.js';
import * as FM from './film.js';

const Q = new URLSearchParams(location.search), NOSUBS = Q.has('nosubs');
const wL = document.getElementById('wL'), spr = document.getElementById('spr'), hudEl = document.getElementById('hud');
const mbg = document.getElementById('mbg'), mbw = document.getElementById('mbw');
const words = await (await fetch('voices/words.json')).json();
words.__dur = await (await fetch('voices/dur.json')).json();
const lines = Object.fromEntries((await (await fetch('lines.json')).json()).map(l => [l.id, l]));
FM.build(words, lines);
window.DUR = FM.DUR;
window.EV = FM.EV.slice().sort((a, b) => a.t - b.t);
window.SUBS = FM.SUBS.map(s => ({ t0: s.t0, t1: s.t1, text: s.text.replace(/\|/g, ' ') }));
window.T = FM.T;
const CX = 540, CY = 675;
const tf = ([cx, cy, z]) => `translate(${CX}px,${CY}px) scale(${z}) translate(${-cx}px,${-cy}px)`;

function render(t) {
  const F = FM.frame(t), [cx, cy, z] = F.cam;
  wL.innerHTML = UI.desk(F.desk) + (F.app ? UI.appWin(F.app) : '');
  for (const el of [wL, spr]) el.style.transform = tf(F.cam);
  const cache = {};
  const A = (key, fx = .5, fy = 0) => { const el = cache[key] !== undefined ? cache[key] : (cache[key] = wL.querySelector(`[data-a="${key}"]`));
    if (!el) return null; const r = el.getBoundingClientRect(); return { x: (r.left + r.width * fx - CX) / z + cx, y: (r.top + r.height * fy - CY) / z + cy, w: r.width / z, h: r.height / z }; };
  // motion blur only on whips: camera speed → anisotropic blur on the untransformed wrapper
  const [px, py] = FM.camAt(t - 1 / 30), vx = (cx - px) * z, vy = (cy - py) * z;
  const bx = Math.min(30, Math.max(0, Math.abs(vx) - 28) * .3), by = Math.min(30, Math.max(0, Math.abs(vy) - 28) * .3);
  mbg.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`); mbw.style.filter = bx > .6 || by > .6 ? 'url(#mb)' : '';
  spr.innerHTML = sprites(F, t, A, z);
  hud(F, t, A, z, cx, cy);
}
function sprites(F, t, A, z) {
  const T = FM.T; let h = '';
  const act = F.actors[0], c = act.eval(t, A);
  if (c) {
    h += MS.sprite(c);
    if (c.pencil) h += MS.PENCIL(c.flip ? c.x - 11 * c.px - 6 * c.px : c.x + 7 * c.px, c.y - 9 * c.px, c.px);
    for (const j of act.jumps) if (t >= j.t1 && t < j.t1 + .4) { const L = act.eval(j.t1 + .001, A); if (L) h += MS.dust(L.x, L.y, seg(t, j.t1, j.t1 + .4), Math.max(3, L.px * .7), 6, j.t1 * 10); }
    const top = c.y - c.px * 16;
    const spk = (t0, d = .6, n = 6, r0 = 26, r1 = 70) => { if (t > t0 && t < t0 + d) { const k = seg(t, t0, t0 + d); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .3; h += MS.SPARK(c.x + Math.cos(a) * (r0 + k * r1), c.y - 40 + Math.sin(a) * (r0 * .8 + k * r1 * .7), 4, i % 2 ? '#F2C14E' : MS.GL, 1 - k); } } };
    if (t > T.land0 && t < T.land0 + .7) h += MS.BANG(c.x + 46, top - 50, 4, 1 - seg(t, T.land0 + .5, T.land0 + .7));
    spk(T.row + .45, .7); spk(T.approve, .7); spk(T.tog, .6, 8); spk(T.started, .7); spk(T.dockLand + .1, .8, 8, 30, 90);
    if (t > T.mail + .45 && t < T.ask) h += MS.DOTS(c.x + 52, top - 4, 4, 1 + Math.floor((t - T.mail) * 4) % 3);
    if (t > T.rows[3] + .3 && t < T.rows[3] + 1.1) h += MS.CHECK(c.x + 44, top - 22, 4, 1 - seg(t, T.rows[3] + .8, T.rows[3] + 1.1));
    if (t > T.enter2 + .5 && t < T.started) h += MS.ENVELOPE(c.x + 40, top - 10 - seg(t, T.enter2 + .5, T.started) * 30, 4, 1 - seg(t, T.started - .2, T.started));
  }
  const cu = F.cursor.eval(t, A);
  if (cu) {
    if (cu.sp > 900) for (let i = 1; i <= 4; i++) { const g = F.cursor.eval(t - i * .012, A); if (g) h += cursorSvg(g.x, g.y, 1, cu.op * .16 * (5 - i) / 4, z); }
    if (cu.ring > 0) h += `<div class="ring" style="left:${cu.x - 24 * cu.ring - 4}px;top:${cu.y - 24 * cu.ring - 4}px;width:${48 * cu.ring + 8}px;height:${48 * cu.ring + 8}px;opacity:${(1 - cu.ring) * .8};border-width:${3 / z}px"></div>`;
    h += cursorSvg(cu.x, cu.y, cu.sc, cu.op, z);
  }
  return h;
}
const cursorSvg = (x, y, sc, op, z) => { const s = 1.6 * sc / z;
  return `<svg style="position:absolute;left:${x - 2 * s}px;top:${y - 2 * s}px;opacity:${op};filter:drop-shadow(0 ${2 / z}px ${3 / z}px rgba(0,0,0,.3))" width="${22 * s}" height="${30 * s}" viewBox="0 0 22 30"><path d="M2 2 L2 24 L7.5 18.5 L11 27 L15 25.2 L11.6 17 L19 17 Z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`; };

function hud(F, t, A, z, cx, cy) {
  const H = F.hud; let h = '';
  const scr = p => ({ x: (p.x - cx) * z + CX, y: (p.y - cy) * z + CY });
  if (H.spot) { const p = A(H.spot.key, .5, .5); if (p) { const s = scr(p), r = Math.max(p.w, p.h) * z * .62 + 50;
    h += `<div class="spot" style="opacity:${H.spot.op};background:radial-gradient(ellipse ${r * 1.25}px ${r * .7}px at ${s.x}px ${s.y}px, transparent 55%, rgba(20,24,20,.55) 100%)"></div>`; } }
  if (H.chap && !H.wipe) h += `<div class="chap" style="opacity:${H.chap.op}"><b>${H.chap.no}</b>${H.chap.nm}</div>`;
  let capH = 0;
  if (H.cap && !NOSUBS) { const L = H.cap.text.split('|'); capH = 30 + L.length * 40;
    h += `<div class="cap" style="opacity:${H.cap.op};transform:translate(-50%,${H.cap.y}px)">${L.join('<br>')}</div>`; }
  if (H.keys) h += `<div class="keys" style="bottom:${56 + capH + 18}px;opacity:${H.keys.op};transform:translateY(${H.keys.y}px)">${H.keys.keys.map(k => `<i class="${H.keys.dn ? 'dn' : ''}">${k}</i>`).join('')}<span>${H.keys.label}</span></div>`;
  if (H.wipe) h += wipe(H.wipe, t);
  if (t < .45) h += `<div class="fade" style="opacity:${1 - eo(t / .45)}"></div>`;
  hudEl.innerHTML = h;
}
// chapter transition: green pixel blocks sweep up-right, the chapter title, the blocks clear the same way; a little cream mascot runs across
function wipe(Wp, t) {
  const S = 60, cols = 18, rows = 23, p = Wp.p; let s = '<div class="wipe">';
  const pal = ['#2E9A5B', '#27864E', '#3BAA69'];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = (c / cols) * .5 + ((rows - r) / rows) * .25 + hash(c * 13.1 + r * 7.7) * .12;
    const a = clamp((p / .42 - d) / .18), b = clamp(((p - .55) / .42 - d) / .18), k = a * (1 - b);
    if (k <= 0) continue; const sz = S * k;
    s += `<b style="left:${c * S + (S - sz) / 2}px;top:${r * S + (S - sz) / 2}px;width:${sz + .5}px;height:${sz + .5}px;background:${pal[Math.floor(hash(c * 3.7 + r * 11.3) * 3)]}"></b>`;
  }
  const lo = clamp(Math.min((p - .3) / .12, (.82 - p) / .1));
  if (lo > 0) {
    s += `<div class="wlabel" style="opacity:${lo};transform:translateY(calc(-50% + ${(1 - lo) * 16}px))"><div class="no">${Wp.no}</div><div class="nm">${Wp.nm}</div></div>`;
    const x = 160 + p * 760; s += MS.sprite({ x, y: 900, px: 6, legs: Math.floor(t * 12) % 2 ? 'walkA' : 'walkB', op: lo }).replace(/fill="#D97757"/g, 'fill="#F4FBF6"').replace(/fill="#C96A4B"/g, 'fill="#DDEFE3"').replace(/fill="#B85F40"/g, 'fill="#CFE6D7"');
  }
  return s + '</div>';
}
window.render = render;
{ const im = new Image(); im.src = 'img/stynar-logo.png'; await im.decode(); window.__logo = im; }   // the logo is decoded before the first frame
await document.fonts.load('16px Inter'); await document.fonts.load('40px News'); await document.fonts.load('14px Mono');
render(+(Q.get('t') || 0));
window.READY = true;
