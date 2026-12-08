// "Pip-S": a 16×16 pixel character in Claude's clay colour, built from the Stynar logo's ring: a clay disc with a dark ring broken into
// two arrows (the logo's circular arrow), two eyes and stubby legs. No letter on it. Props share the same pixel grid.
export const G = '#D97757', GD = '#B85F40', GL = '#E8A07F', WH = '#FFFFFF', EYE = '#2A2622';   // Claude's clay
const W = 16, H = 14;   // body box; legs add 2 rows below

const S_ROWS = ['.wwww.', 'ww..w.', 'ww....', '.wwww.', '....ww', '.w..ww', '.wwww.'];   // 6×7 pixel S
// returns [[c, r, kind]]: 1 body, 2 eye, 3 ring, 4 S, 5 limb, 6 shade
export function grid({ eyes = 'n', arms = 'down', legs = 'stand' } = {}) {
  const P = new Map(), put = (c, r, v) => P.set(c + ',' + r, v);
  const inside = (c, r) => ((c + .5 - W / 2) / (W / 2)) ** 2 + ((r + .5 - H / 2) / (H / 2)) ** 2 <= 1.0;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!inside(c, r)) continue;
    const edge = !inside(c - 1, r) || !inside(c + 1, r) || !inside(c, r - 1) || !inside(c, r + 1);
    if (edge) {
      const a = Math.atan2(r + .5 - H / 2, c + .5 - W / 2);           // the ring breaks at top-right and bottom-left: two arrows
      const gap = (a > -1.05 && a < -.55) || (a > 2.1 && a < 2.6);
      put(c, r, gap ? 1 : 3);
    } else put(c, r, r >= H - 3 ? 6 : 1);
  }
  // arrowheads at the ring breaks (one pixel each, outside the gaps)
  put(13, 1, 3); put(14, 2, 3); put(2, 11, 3); put(1, 12, 3);
  // (no letter on the belly: a plain clay disc with the logo's arrow ring)
  const E = { n: [[5, 2], [5, 3], [10, 2], [10, 3]], l: [[4, 2], [4, 3], [9, 2], [9, 3]], r: [[6, 2], [6, 3], [11, 2], [11, 3]],
    u: [[5, 1], [5, 2], [10, 1], [10, 2]], d: [[5, 3], [5, 4], [10, 3], [10, 4]], blink: [[5, 3], [10, 3]],
    happy: [[4, 3], [5, 2], [6, 3], [9, 3], [10, 2], [11, 3]], wide: [[5, 1], [5, 2], [5, 3], [10, 1], [10, 2], [10, 3]],
    shut: [[4, 3], [5, 3], [6, 3], [9, 3], [10, 3], [11, 3]] }[eyes] || [];
  for (const [c, r] of E) put(c, r, 2);
  const A = { down: [[-1, 8], [-1, 9], [16, 8], [16, 9]], up: [[-1, 3], [-1, 4], [-2, 2], [16, 3], [16, 4], [17, 2]],
    wave: [[-1, 8], [-1, 9], [16, 3], [16, 4], [17, 2]], point: [[-1, 8], [-1, 9], [16, 6], [17, 6], [18, 6]], tuck: [] }[arms] || [];
  for (const [c, r] of A) put(c, r, 5);
  const L = { stand: [[5, 2], [10, 2]], walkA: [[5, 2], [10, 1]], walkB: [[5, 1], [10, 2]], tuck: [[5, 1], [10, 1]], none: [] }[legs] || [];
  for (const [c, h] of L) for (let r = H; r < H + h; r++) { put(c, r, 5); put(c + 1, r, 5); }
  return [...P].map(([k, v]) => { const [c, r] = k.split(',').map(Number); return [c, r, v]; });
}
const COL = { 1: G, 2: EYE, 3: GD, 4: WH, 5: GD, 6: '#C96A4B' };
// x,y = midpoint under the feet (world coords); px = pixel side; sq>0 squash, <0 stretch; flip faces left
export function sprite({ x, y, px = 5, flip = false, sq = 0, rot = 0, op = 1, shadow = 0, ...pose }) {
  const Gd = grid(pose); let s = '';
  const X0 = -3, VW = 22, VH = 16;   // viewBox covers arms that stick out
  for (let [c, r, v] of Gd) { if (flip && v !== 4) c = W - 1 - c; /* the S never mirrors */ s += `<rect x="${c - X0}" y="${r}" width="1.04" height="1.04" fill="${COL[v]}"/>`; }
  const sy = 1 - sq, sx = 1 + sq * .7, w = VW * px * sx, h = VH * px * sy;
  const sh = shadow > 0 ? `<div style="position:absolute;left:${x - 7 * px}px;top:${y - px * .4}px;width:${14 * px}px;height:${px * .8}px;border-radius:50%;background:rgba(0,0,0,${.14 * shadow})"></div>` : '';
  return sh + `<svg class="px" viewBox="0 0 ${VW} ${VH}" width="${w}" height="${h}" style="left:${x - w / 2 + (flip ? 0 : 0)}px;top:${y - h}px;opacity:${op};transform:rotate(${rot}rad);transform-origin:50% 60%" shape-rendering="crispEdges">${s}</svg>`;
}
export function pixart(rows, { x, y, px = 5, pal, op = 1 }) {
  let s = ''; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (pal[ch]) s += `<rect x="${c}" y="${r}" width="1.04" height="1.04" fill="${pal[ch]}"/>`; }));
  const Wd = rows[0].length, Hd = rows.length;
  return `<svg class="px" viewBox="0 0 ${Wd} ${Hd}" width="${Wd * px}" height="${Hd * px}" style="left:${x}px;top:${y}px;opacity:${op}" shape-rendering="crispEdges">${s}</svg>`;
}
export const BANG = (x, y, px = 5, op = 1) => pixart(['.kkk.', 'kwwwk', 'kwkwk', 'kwkwk', 'kwwwk', 'kwkwk', 'kwwwk', '.kkk.'], { x, y, px, op, pal: { w: '#fff', k: EYE } });
export const DOTS = (x, y, px = 5, n = 3, op = 1) => n < 1 ? '' : pixart(['kk.kk.kk'.slice(0, n * 3 - 1), 'kk.kk.kk'.slice(0, n * 3 - 1)], { x, y, px, op, pal: { k: EYE } });
export const PENCIL = (x, y, px = 5, op = 1) => pixart(['......kk', '.....yyk', '....yyy.', '...yyy..', '..yyy...', '.pyy....', 'ppy.....', 'k.......'], { x, y, px, op, pal: { y: '#F2C14E', k: EYE, p: '#E8A898' } });
export const SPARK = (x, y, px = 5, col = '#F2C14E', op = 1) => pixart(['..y..', '..y..', 'yy.yy', '..y..', '..y..'], { x: x - 2.5 * px, y: y - 2.5 * px, px, op, pal: { y: col } });
export const CHECK = (x, y, px = 5, op = 1) => pixart(['.....g', '....gg', 'g..gg.', 'gggg..', '.gg...'], { x, y, px, op, pal: { g: '#2F9E4F' } });
export const ENVELOPE = (x, y, px = 5, op = 1) => pixart(['kkkkkkkk', 'kwkwwkwk', 'kwwkkwwk', 'kwwwwwwk', 'kkkkkkkk'], { x, y, px, op, pal: { k: GD, w: '#fff' } });
export function dust(x, y, t, px = 4, n = 6, seed = 1) {
  if (t <= 0 || t >= 1) return ''; let s = '';
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, k = (i >> 1) + 1, e = 1 - Math.pow(1 - t, 2);
    const dx = side * (14 + k * 13 + ((seed * 7 + i * 13) % 9)) * e, dy = -(6 + k * 4) * Math.sin(Math.PI * t * .9), sz = px * (1 - t * .7);
    s += `<div style="position:absolute;left:${x + dx - sz / 2}px;top:${y + dy - sz}px;width:${sz}px;height:${sz}px;background:#D9CFC3;opacity:${1 - t}"></div>`;
  }
  return s;
}
