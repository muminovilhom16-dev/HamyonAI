// "Hamroh — Damas aksiyasi" · Whiteboard Explainer, 1080×1920, ~32 s. One continuous vertical board, no hands.
// Board regions stacked top → bottom; the camera rides down them, then whips back to the Damas for the end card.
import * as W from './engine/wb.js';
import { clamp, mulberry, TAU } from '/core/lib.js';

const { INK } = W;
const RED = '#c8363a';
export const VO = { v1: 0.5, v2: 3.3, v3: 5.6, v4: 9.5, v5: 12.3, v6: 15.2, v7: 21.6, v8: 24.6, v9: 28.4 };
export const END = 31.8;
const CX = 1200, RY = { r1: 950, r2: 2650, r3: 4100, r4: 5550, r5: 6900, r6: 8350 };

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const lines = await (await fetch('lines.json')).json();
  const dur = await (await fetch('voices/dur.json')).json();

  const tl = new W.Timeline(), T0 = W.text;
  // handwriting that never leaves the frame: shrink h until the line fits maxW
  const T = (s, x, y, o = {}) => { const mw = o.maxW ?? 860, probe = T0(s, x, y, { ...o, seed: 1 }); const h = probe.width > mw ? o.h * mw / probe.width : o.h; return T0(s, x, y, { ...o, h }); };
  const K = new W.Pen('black', INK.black, { park: [1250, 1550] });
  const R = new W.Pen('red', RED, { park: [1300, 1150] });
  const B = new W.Pen('blue', INK.blue, { park: [-200, 1400] });
  const PENS = [K, R, B];
  const magnets = [];

  // ghost marks of old lessons
  const ghosts = [], gR = mulberry(77);
  for (let i = 0; i < 34; i++) {
    const x = gR() * 2200 + 100, y = gR() * 9000 + 100, k = gR();
    const o = { w: 11, alpha: .05 + gR() * .05, color: gR() < .25 ? '#8aa0c8' : '#9aa0a8' };
    if (k < .35) ghosts.push(...T(['narx', '12%', 'yan', 'TV-3', '+1', 'ok', '2x', 'chek'][i % 8], x, y, { h: 50 + gR() * 40, ...o }));
    else if (k < .6) ghosts.push(W.circle(x, y, 40 + gR() * 90, o));
    else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 400, y + (gR() - .5) * 240, o));
    else ghosts.push(W.line(x, y, x + 160 + gR() * 380, y + (gR() - .5) * 60, o));
  }

  // ───────── R1 · the Damas (the prize, in red) + "DAMAS?"
  {
    const cx = CX, cy = RY.r1 + 80, P = (x, y) => [cx + x, cy + y];
    const arch = (wx, r) => { const p = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; p.push(P(wx + r * Math.cos(a), 40 - r * Math.sin(a) + 18)); } return p; };
    const body = [P(-350, 40), P(-350, -195), P(-325, -230), P(150, -230), P(205, -212), P(330, -72), P(358, -48), P(358, 40), P(292, 40),
      ...arch(210, 82), P(128, 40), P(-118, 40), ...arch(-200, 82), P(-282, 40), P(-350, 40)];
    tl.draw(R, W.poly(body, { w: 11 }), 0.15, { by: 1.45, tag: 'damas body' });
    tl.draw(K, [W.circle(...P(-200, 58), 64, { w: 11 }), W.circle(...P(210, 58), 64, { w: 11 }),
      W.circle(...P(-200, 58), 20, { w: 8 }), W.circle(...P(210, 58), 20, { w: 8 })], 0.55, { by: 1.6, tag: 'wheels' });
    tl.draw(K, [W.rect(...P(-310, -192), 170, 105, { w: 8 }), W.rect(...P(-118, -192), 170, 105, { w: 8 }),
      W.poly([P(78, -192), P(165, -192), P(282, -88), P(78, -88), P(78, -192)], { w: 8 }),
      W.line(...P(70, -198), ...P(70, 32), { w: 7 }), W.line(...P(30, -40), ...P(55, -40), { w: 7 }),
      W.circle(...P(326, -18), 13, { w: 7 })], 1.65, { by: 2.3, tag: 'windows' });
    tl.draw(B, [W.line(...P(-560, -150), ...P(-410, -150), { w: 9 }), W.line(...P(-600, -60), ...P(-410, -60), { w: 9 }), W.line(...P(-540, 30), ...P(-410, 30), { w: 9 }),
      W.line(...P(-430, 118), ...P(450, 118), { w: 8 })], 1.7, { by: 2.25, tag: 'speed' });
    const dm = T('DAMAS', cx - 60, cy - 330, { h: 150, align: 'center', maxW: 620 });
    tl.draw(R, dm, 1.5, { by: 2.35, tag: 'DAMAS' });
    tl.draw(B, T('?', dm.x0 + dm.width + 50, cy - 330, { h: 190 }), 2.4, { by: 2.85, tag: '?' });
  }

  // ───────── R2 · Hamroh shop
  {
    const cx = CX, cy = RY.r2;
    const shop = [W.line(cx - 235, cy - 480, cx + 235, cy - 480, { w: 9 })];
    for (let i = 0; i < 5; i++) shop.push(W.arc(cx - 188 + i * 94, cy - 480, 47, 0, Math.PI, { w: 8 }));
    shop.push(W.line(cx - 200, cy - 430, cx - 200, cy - 230, { w: 9 }), W.line(cx + 200, cy - 430, cx + 200, cy - 230, { w: 9 }),
      W.line(cx - 240, cy - 228, cx + 240, cy - 228, { w: 9 }), W.rect(cx - 45, cy - 360, 90, 130, { w: 8 }),
      W.rect(cx - 160, cy - 380, 80, 70, { w: 7 }), W.rect(cx + 80, cy - 380, 80, 70, { w: 7 }));
    tl.draw(B, shop, 3.35, { by: 4.4, tag: 'shop' });
    tl.draw(K, T('HAMROH', cx, cy, { h: 210, align: 'center', maxW: 820 }), 3.4, { by: 4.25, tag: 'HAMROH' });
    tl.draw(R, W.curve([[cx - 400, cy + 55], [cx, cy + 75], [cx + 400, cy + 45]], { w: 11 }), 4.15, { by: 4.4, tag: 'underline' });
    tl.draw(R, T("marhamat!", cx, cy + 260, { h: 130, align: 'center', maxW: 700 }), 4.35, { by: 5.05, tag: 'marhamat' });
  }

  // ───────── R3 · 5 000 000 so'm = 1 imkoniyat (+ more purchases, more chances)
  let magnetAt;
  {
    const cx = CX, cy = RY.r3, iy = cy - 330;
    const tv = [W.rect(cx - 440, iy - 150, 220, 140, { w: 8 }), W.line(cx - 330, iy - 10, cx - 330, iy + 30, { w: 8 }), W.line(cx - 385, iy + 32, cx - 275, iy + 32, { w: 8 })];
    const fr = [W.rect(cx - 70, iy - 210, 140, 245, { w: 8 }), W.line(cx - 70, iy - 120, cx + 70, iy - 120, { w: 7 }),
      W.line(cx + 45, iy - 185, cx + 45, iy - 145, { w: 7 }), W.line(cx + 45, iy - 95, cx + 45, iy - 40, { w: 7 })];
    const ac = [W.roundRect(cx + 220, iy - 150, 230, 95, 22, { w: 8 }), W.line(cx + 245, iy - 85, cx + 425, iy - 85, { w: 6 }),
      W.line(cx + 260, iy - 30, cx + 255, iy + 10, { w: 6 }), W.line(cx + 335, iy - 30, cx + 335, iy + 15, { w: 6 }), W.line(cx + 410, iy - 30, cx + 415, iy + 10, { w: 6 })];
    tl.draw(K, [...tv, ...fr, ...ac], 5.65, { by: 7.0, tag: 'icons' });
    tl.draw(R, T("5 000 000 so'm", cx, cy - 10, { h: 120, align: 'center', maxW: 880 }), 5.8, { by: 7.0, tag: '5mln' });
    tl.draw(B, W.arrow(cx, cy + 30, cx, cy + 140, { w: 9 }), 7.05, { by: 7.35, tag: 'arrow' });
    const tk = { x: cx - 320, y: cy + 160, w: 640, h: 160 };
    const ticket = [W.poly([[tk.x, tk.y], [tk.x + tk.w, tk.y], [tk.x + tk.w, tk.y + 55]], { w: 9 }), W.arc(tk.x + tk.w, tk.y + 80, 25, -Math.PI / 2, -Math.PI * 1.5, { w: 9, dir: -1 }),
      W.poly([[tk.x + tk.w, tk.y + 105], [tk.x + tk.w, tk.y + tk.h], [tk.x, tk.y + tk.h], [tk.x, tk.y + 105]], { w: 9 }),
      W.arc(tk.x, tk.y + 80, 25, Math.PI / 2, -Math.PI / 2, { w: 9 }), W.line(tk.x, tk.y + 55, tk.x, tk.y, { w: 9 }),
      W.dashed([[tk.x + 110, tk.y + 15], [tk.x + 110, tk.y + tk.h - 15]], { w: 6 })];
    tl.draw(B, ticket, 7.35, { by: 7.95, tag: 'ticket' });
    tl.draw(K, T('+1 IMKONIYAT', tk.x + 375, tk.y + 112, { h: 64, align: 'center', maxW: 470 }), 7.5, { by: 8.5, tag: '1 imk' });
    magnetAt = 8.75; magnets.push({ x: tk.x + 55, y: tk.y + 120, t: magnetAt, size: 70, color: RED });
    tl.cue(magnetAt, 'magnet');
    tl.draw(B, T('10 mln = 2 ta', cx, cy + 470, { h: 82, align: 'center', maxW: 620 }), 9.7, { by: 10.45, tag: '10mln' });
    tl.draw(B, T('15 mln = 3 ta', cx, cy + 600, { h: 82, align: 'center', maxW: 620 }), 10.55, { by: 11.3, tag: '15mln' });
    tl.draw(R, [W.line(cx + 345, cy + 560, cx + 372, cy + 588, { w: 10 }), W.line(cx + 372, cy + 588, cx + 430, cy + 500, { w: 10 })], 11.35, { by: 11.6, tag: 'tick' });
  }

  // ───────── R4 · calendar: until 25 December
  {
    const cx = CX, cy = RY.r4;
    tl.draw(K, [W.roundRect(cx - 280, cy - 400, 560, 620, 30, { w: 9 }), W.line(cx - 280, cy - 260, cx + 280, cy - 260, { w: 8 }),
      W.line(cx - 140, cy - 440, cx - 140, cy - 370, { w: 10 }), W.line(cx + 140, cy - 440, cx + 140, cy - 370, { w: 10 })], 12.35, { by: 12.95, tag: 'cal' });
    tl.draw(R, T('25', cx, cy + 90, { h: 290, align: 'center', maxW: 420 }), 12.75, { by: 13.45, tag: '25' });
    tl.draw(K, T('DEKABR', cx, cy - 290, { h: 80, align: 'center', maxW: 440 }), 13.0, { by: 13.55, tag: 'DEKABR' });
    tl.draw(R, W.circle(cx + 10, cy - 50, 215, { w: 10, lap: .35, ry: 185 }), 13.5, { by: 13.95, tag: 'circle25' });
    tl.draw(B, T('-gacha!', cx, cy + 400, { h: 130, align: 'center', maxW: 600 }), 13.9, { by: 14.55, tag: 'gacha' });
  }

  // ───────── R5 · 30 December, live draw on social media, random program
  {
    const cx = CX, cy = RY.r5;
    tl.draw(R, T('30-DEKABR', cx, cy - 560, { h: 130, align: 'center', maxW: 820 }), 15.35, { by: 16.5, tag: '30dek' });
    tl.draw(K, [W.roundRect(cx - 230, cy - 460, 460, 820, 50, { w: 10 }), W.roundRect(cx - 195, cy - 400, 390, 690, 18, { w: 6 }),
      W.line(cx - 40, cy + 325, cx + 40, cy + 325, { w: 8 })], 16.1, { by: 17.0, tag: 'phone' });
    const live = T('LIVE', cx + 30, cy - 300, { h: 80, align: 'center', maxW: 220 });
    tl.draw(R, [W.circle(live.x0 - 45, cy - 330, 18, { w: 14, lap: .6 }), ...live], 17.3, { by: 17.95, tag: 'LIVE' });
    tl.draw(B, T('jonli efir', cx, cy - 180, { h: 62, align: 'center', maxW: 330 }), 17.9, { by: 18.5, tag: 'jonli' });
    tl.draw(B, T('RANDOM', cx, cy - 50, { h: 74, align: 'center', maxW: 330 }), 18.6, { by: 19.25, tag: 'RANDOM' });
    const dx = cx - 70, dy = cy + 20, ds = 140, dot = (x, y) => W.circle(dx + x, dy + y, 9, { w: 12, lap: .5 });
    tl.draw(K, [W.roundRect(dx, dy, ds, ds, 18, { w: 8 }), dot(35, 35), dot(105, 35), dot(70, 70), dot(35, 105), dot(105, 105)], 19.3, { by: 19.95, tag: 'dice' });
    const star = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 62; star.push([cx - 150 + Math.cos(a) * r, cy + 240 + Math.sin(a) * r]); }
    tl.draw(R, [W.poly(star, { w: 8 }), ...T("G'OLIB!", cx + 45, cy + 265, { h: 72, align: 'center', maxW: 250 })], 20.05, { by: 20.95, tag: 'golib' });
  }

  // ───────── R6 · address + Instagram
  {
    const cx = CX, cy = RY.r6;
    const road = (pts, gap) => {
      const off = s => pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * gap * s, p[1] + dx / l * gap * s]; });
      return [W.curve(off(1), { w: 7 }), W.curve(off(-1), { w: 7 })];
    };
    tl.draw(B, [...road([[cx - 430, cy - 300], [cx - 150, cy - 330], [cx + 150, cy - 290], [cx + 430, cy - 320]], 28),
      ...road([[cx + 40, cy - 560], [cx + 10, cy - 420], [cx - 30, cy - 200], [cx - 60, cy - 90]], 26)], 21.65, { by: 22.4, tag: 'roads' });
    magnets.push({ x: cx - 10, y: cy - 305, t: 22.55, size: 120, color: RED, pin: true }); tl.cue(22.55, 'magnet', { big: 1 });
    tl.draw(K, T('Chelak filiali', cx, cy + 20, { h: 110, align: 'center', maxW: 820 }), 22.4, { by: 23.25, tag: 'chelak' });
    tl.draw(K, T("eski Nur to'yxonasi", cx, cy + 165, { h: 80, align: 'center', maxW: 820 }), 23.25, { by: 24.1, tag: 'nur' });
    const handle = T('@hamroh_payariq', cx + 80, cy + 400, { h: 72, align: 'center', maxW: 680 });
    const ix = handle.x0 - 150, iy = cy + 318;
    tl.draw(R, [W.roundRect(ix, iy, 110, 110, 30, { w: 9 }), W.circle(ix + 55, iy + 56, 26, { w: 8 }), W.circle(ix + 86, iy + 24, 5, { w: 10, lap: .5 })], 24.7, { by: 25.4, tag: 'insta' });
    tl.draw(K, handle, 25.3, { by: 26.9, tag: 'handle' });
    tl.draw(R, W.curve([[handle.x0, cy + 440], [cx + 85, cy + 452], [handle.x0 + handle.width, cy + 436]], { w: 9 }), 26.95, { by: 27.3, tag: 'hu' });
  }

  // ───────── end card back at the Damas
  {
    const cx = CX, cy = RY.r1 + 80;
    tl.draw(R, T('SHOSHILING!', cx, cy + 360, { h: 140, align: 'center', maxW: 860 }), 29.15, { by: 30.1, tag: 'shosh' });
    tl.draw(K, T('Hamroh', cx, cy + 545, { h: 100, align: 'center', maxW: 500 }), 28.8, { by: 29.5, tag: 'hamroh end' });
    tl.draw(B, [W.curve([[cx - 470, cy + 400], [cx, cy + 418], [cx + 470, cy + 395]], { w: 9 }), W.curve([[cx - 430, cy + 425], [cx, cy + 445], [cx + 430, cy + 422]], { w: 8 })], 30.15, { by: 30.55, tag: 'u2' });
  }
  tl.end();

  // ───────── camera: rides down the board, then sweeps back up over the whole board
  const cam = new W.Camera([
    [0, CX, RY.r1 + 40, 1.12], [3.0, CX, RY.r1 + 20, 1.18, 0, 'l'],
    [3.55, CX, RY.r2 - 80, 1.15], [5.25, CX, RY.r2 - 70, 1.18, 0, 'l'],
    [5.75, CX, RY.r3 + 140, 1.0], [11.75, CX, RY.r3 + 170, 1.03, 0, 'l'],
    [12.3, CX, RY.r4 - 60, 1.08], [14.75, CX, RY.r4 - 50, 1.12, 0, 'l'],
    [15.3, CX, RY.r5 - 20, 1.0], [21.1, CX, RY.r5 - 10, 1.03, 0, 'l'],
    [21.65, CX, RY.r6 - 60, 1.05], [27.75, CX, RY.r6 - 40, 1.09, 0, 'l'],
    [28.25, CX, 4600, .23], [28.85, CX, RY.r1 + 230, 1.0],
    [END, CX, RY.r1 + 215, 1.04, 0, 'l'],
  ]);
  for (const [t, d, v] of [[3.0, .55, .7], [5.2, .55, .7], [11.75, .55, .7], [14.75, .55, .7], [21.1, .55, .7], [27.75, 1.1, 1.1]]) tl.cue(t, 'whoosh', { d, v });

  const board = new W.Board(tl, { W: 2400, H: 9200, ghosts });
  for (const m of magnets) board.objs.push({
    draw: (ctx, t, c) => {
      if (t < m.t - .4) return;
      const u = clamp((m.t - t) / .4), lift = u * u;
      if (m.pin) W.drawPinMagnet(ctx, m.x, m.y, c, { size: m.size, lift, color: m.color });
      else drawDisc(ctx, m, c, lift);
    },
  });
  for (const P of PENS) board.objs.push({ draw: (ctx, t, c) => W.drawMarker(ctx, P, W.penPose(P, t, cam), c, t) });

  // burned subtitles (bottom, above the Reels caption zone)
  const subs = [];
  for (const L of lines) {
    const t0 = VO[L.id], t1 = Math.max(t0 + 1.8, t0 + dur[L.id] + .5), words = L.text.split(' ');
    const rows = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > 34 && cur) { rows.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    rows.push(cur);
    subs.push({ t0, t1, rows, id: L.id });
  }
  const nosubs = new URLSearchParams(location.search).has('nosubs');
  board.overlays.push({
    draw: (ctx, t) => {
      if (nosubs) return;
      const s = subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
      const a = clamp((t - s.t0) / .15) * clamp((s.t1 - t) / .15);
      ctx.globalAlpha = a; ctx.font = '46px AD'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lh = 62, h = s.rows.length * lh + 36, w = Math.max(...s.rows.map(r => ctx.measureText(r).width)) + 70, y0 = 1560 - h / 2;
      ctx.fillStyle = 'rgba(253,252,248,.92)'; ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
      ctx.beginPath(); ctx.roundRect(540 - w / 2, y0, w, h, 22); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = RED; ctx.fillRect(540 - w / 2 + 26, y0 + 18, 8, h - 36);
      ctx.fillStyle = '#23262c'; s.rows.forEach((r, i) => ctx.fillText(r, 548, y0 + 18 + lh / 2 + i * lh + 2));
    },
  });

  const ev = [...tl.ev];
  for (const [id, t] of Object.entries(VO)) ev.push({ t, type: 'vo', id });
  // pan / loudness hints for strokes: screen x of the stroke start
  for (const e of ev) if (e.x !== undefined) { const c = cam.at(e.t), [sx] = W.toScreen(c, e.x, e.y); e.pan = +clamp((sx - 540) / 540, -1, 1).toFixed(2) * .6; e.z = +c.z.toFixed(2); }
  ev.sort((a, b) => a.t - b.t);
  return {
    dur: END, ev, cues: {}, subs,
    render: (ctx, t) => board.render(ctx, t, cam),
    texts: t => { const s = subs.find(s => t >= s.t0 && t < s.t1); return s ? [{ id: s.id, text: s.rows.join(' '), x0: 60, y0: 1460, x1: 1020, y1: 1660 }] : []; },
  };
}

// round glossy magnet (holds the "1 imkoniyat" ticket)
function drawDisc(ctx, m, c, lift) {
  const [sx, sy] = W.toScreen(c, m.x, m.y), r = m.size / 2 * c.z, up = lift * 40 * c.z;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.filter = `blur(${(6 + lift * 14) * c.z}px)`; ctx.fillStyle = `rgba(60,30,20,${.35 - lift * .15})`;
  ctx.beginPath(); ctx.arc(sx + (6 + up * .6), sy + (9 + up), r, 0, TAU); ctx.fill(); ctx.restore();
  const k = 1 + lift * .08, g = ctx.createRadialGradient(sx - r * .35, sy - up - r * .4, r * .1, sx, sy - up, r * k);
  g.addColorStop(0, '#f39a92'); g.addColorStop(.5, m.color); g.addColorStop(1, '#7e1c1f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy - up, r * k, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(sx - r * .35, sy - up - r * .42, r * .25, r * .12, -.6, 0, TAU); ctx.fill();
}
