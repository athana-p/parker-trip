// ================= POSTCARDS: 3:2, drawn in code, cached per (id, side, res) =================
const PC_W = 900, PC_H = 600;
const FONT = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei","WenQuanYi Zen Hei",sans-serif';

// ---- shared paper props ----
function lantern(c, x, y, s) {          // khom loi sky lantern
  glow(c, x, y + 4 * s, 34 * s, '255,200,120', 0.5);
  const p = new Path2D(); p.moveTo(x - 9 * s, y - 10 * s); p.quadraticCurveTo(x, y - 16 * s, x + 9 * s, y - 10 * s);
  p.lineTo(x + 7 * s, y + 10 * s); p.quadraticCurveTo(x, y + 12 * s, x - 7 * s, y + 10 * s); p.closePath();
  castShadow(c, p, 2, 0.5, 1.5, 0.12); piece(c, p, '#f7c66c', { mul: 0.5, scr: 0.3 });
  piece(c, ell(x, y + 10.5 * s, 6 * s, 1.8 * s), '#e0874b', { mul: 0.5, scr: 0 });
}
function wavyGlints(c, cx, y0, n, w0, seed, col1 = '#fde6a0', col2 = '#fbd27e') {
  for (let i = 0; i < n; i++) {
    const w = w0 - i * (w0 / (n + 2)) + (i % 2) * 8, y = y0 + i * 9;
    tornPiece(c, [[cx - w / 2, y], [cx + w / 2, y + 1], [cx + w / 2 - 4, y + 5], [cx - w / 2 + 3, y + 4.5]], i % 2 ? col2 : col1, { amp: 1.2, seed: seed + i, rim: 0, shadow: 0 });
  }
}
function plumeria(c, x, y, r, seed) {   // frangipani
  const rr = rng(seed), a0 = rr() * TAU, p = new Path2D();
  for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * TAU; p.addPath(ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.62, r * 0.36, a + 0.35)); }
  castShadow(c, p, 2, 1, 2.5, 0.2); piece(c, p, '#fff8ee', { mul: 0.5, scr: 0.2 });
  piece(c, circ(x, y, r * 0.42), '#f7cf5e', { mul: 0.5, scr: 0.1 });
}
function leaf(c, x, y, L, w, ang, col) {
  const p = new Path2D(), dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  p.moveTo(x, y); p.quadraticCurveTo(x + dx * L / 2 + nx * w, y + dy * L / 2 + ny * w, x + dx * L, y + dy * L);
  p.quadraticCurveTo(x + dx * L / 2 - nx * w, y + dy * L / 2 - ny * w, x, y); p.closePath();
  castShadow(c, p, 2, 1, 2.5, 0.2); piece(c, p, col, { mul: 0.7, scr: 0.2 });
}

// ---- architecture kit (cartoon palette, shared by all postcards) ----
const ARCH = { red: '#e04a3a', redD: '#b8322c', green: '#2f9573', gold: '#f5c04a', goldD: '#d9982f', goldL: '#ffe08c', cream: '#fff3dc', wood: '#9a5530', woodD: '#6e3a22' };
function pp(c, p, col, sh = 0.2, o = {}) { if (sh) castShadow(c, p, o.blur ?? 2.5, 1, 2.5, sh); piece(c, p, col, { mul: o.mul ?? 0.55, scr: o.scr ?? 0.25 }); }
function slab(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; return poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]); }
// gold naga bargeboard along a roof slope a→b, flame crest on top, tail curling up at the eave
function bargeboard(c, a, b, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  let nx = uy, ny = -ux; if (ny > 0) { nx = -nx; ny = -ny; }
  const crest = new Path2D();
  for (let s = 10; s < L - 10; s += 11) { const x = a[0] + ux * s, y = a[1] + uy * s; crest.addPath(poly([[x - ux * 4 + nx * 2, y - uy * 4 + ny * 2], [x + nx * 9 + ux * 3, y + ny * 9 + uy * 3], [x + ux * 4 + nx * 2, y + uy * 4 + ny * 2]])); }
  pp(c, crest, ARCH.gold, 0.12);
  pp(c, slab(a, b, 7), ARCH.gold, 0.2);
  const [bx, by] = b, p = new Path2D();
  p.moveTo(bx - side * 3, by + 3); p.quadraticCurveTo(bx + side * 11, by + 4, bx + side * 12, by - 8); p.quadraticCurveTo(bx + side * 13, by - 17, bx + side * 6, by - 14);
  p.quadraticCurveTo(bx + side * 8, by - 8, bx + side * 3, by - 3); p.closePath();
  pp(c, p, ARCH.gold, 0.15);
}
function chofa(c, x, y, s = 1) {   // slender golden finial on the ridge
  const p = new Path2D(); p.moveTo(x - 3 * s, y + 4 * s); p.quadraticCurveTo(x - 2 * s, y - 14 * s, x + 7 * s, y - 22 * s); p.quadraticCurveTo(x + 9 * s, y - 24 * s, x + 7 * s, y - 18 * s);
  p.quadraticCurveTo(x + 2 * s, y - 10 * s, x + 3 * s, y + 4 * s); p.closePath(); pp(c, p, ARCH.gold, 0.15);
}
// front gable: red roof edge, green band, deep-red panel with a gold sunburst, gold bargeboards
function gable(c, cx, py, half, h, fin = true) {
  const by = py + h, tri = d => poly([[cx, py + d * 2.2], [cx + half - d * 1.9, by - d * 0.15], [cx - half + d * 1.9, by - d * 0.15]]);
  pp(c, poly([[cx, py], [cx + half + 6, by + 4], [cx - half - 6, by + 4]]), ARCH.red, 0.28);
  pp(c, tri(7), ARCH.green, 0.12); pp(c, tri(13), ARCH.redD, 0.12); pp(c, tri(18), ARCH.gold, 0.1); pp(c, tri(21), ARCH.redD, 0.1);
  clipped(c, tri(21), () => {
    const rays = new Path2D();
    for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.3, L = h * 0.8, x = cx + Math.cos(a) * L, y = by + Math.sin(a) * L; rays.addPath(poly([[cx - 3, by], [x, y], [cx + 3, by]])); }
    piece(c, rays, ARCH.gold, { mul: 0.5, scr: 0.25 });
    pp(c, circ(cx, by, h * 0.17), ARCH.goldL, 0.12);
  });
  pp(c, rectP(cx - half + 2, by - 2, half * 2 - 4, 7), ARCH.gold, 0.2);
  bargeboard(c, [cx, py + 3], [cx - half - 4, by + 2], -1); bargeboard(c, [cx, py + 3], [cx + half + 4, by + 2], 1);
  if (fin) chofa(c, cx, py + 2, 1.1);
}
// a lower side roof seen from the front, stepping down and outwards
function wing(c, cx, dir, x0, y0, x1, y1, th = 14) {
  const A = [cx + dir * x0, y0], B = [cx + dir * x1, y1];
  pp(c, poly([A, B, [B[0] + dir * 5, B[1] + 3], [B[0] + dir * 5, B[1] + th], [A[0], B[1] + th]]), ARCH.red, 0.25);
  pp(c, rectP(Math.min(A[0], B[0] + dir * 5), B[1] + th - 4, Math.abs(B[0] + dir * 5 - A[0]), 4), ARCH.redD, 0);
  pp(c, slab([A[0], A[1] + 6], [B[0], B[1] + 6], 5), ARCH.green, 0.1);
  bargeboard(c, A, B, dir);
}
function lannaTemple(c, cx) {
  // facade
  pp(c, rectP(cx - 78, 248, 156, 112), ARCH.cream, 0.2);
  for (const dx of [-66, -27, 27, 66]) { pp(c, rectP(cx + dx - 4.5, 252, 9, 110), ARCH.red, 0.15); pp(c, rectP(cx + dx - 7, 252, 14, 5), ARCH.gold, 0.1); }
  const door = new Path2D(); door.moveTo(cx - 15, 362); door.lineTo(cx - 15, 290); door.arc(cx, 290, 15, Math.PI, 0); door.lineTo(cx + 15, 362); door.closePath();
  pp(c, door, ARCH.gold, 0.2); pp(c, rectP(cx - 10, 292, 9, 70), ARCH.redD, 0); pp(c, rectP(cx + 1, 292, 9, 70), ARCH.redD, 0);
  // roofs, back to front
  for (const d of [-1, 1]) wing(c, cx, d, 70, 236, 142, 280);
  for (const d of [-1, 1]) wing(c, cx, d, 44, 196, 110, 250);
  gable(c, cx, 114, 52, 66);
  gable(c, cx, 146, 84, 100, false);
}
function goldChedi(c, cx, by) {
  glow(c, cx, by - 150, 80, '255,220,140', 0.45);
  const tier = (w, y, h, col) => { pp(c, rectP(cx - w / 2, y, w, h), col, 0.2); piece(c, rectP(cx - w / 2, y, w, 3), ARCH.goldL, { mul: 0.4, scr: 0.2 }); };
  tier(92, by - 22, 22, '#e2a63a'); tier(74, by - 38, 16, '#efb945'); tier(58, by - 50, 12, '#f5c652');
  const bell = new Path2D(); bell.moveTo(cx - 31, by - 50); bell.bezierCurveTo(cx - 33, by - 82, cx - 18, by - 104, cx, by - 104); bell.bezierCurveTo(cx + 18, by - 104, cx + 33, by - 82, cx + 31, by - 50); bell.closePath();
  pp(c, bell, ARCH.gold, 0.22);
  clipped(c, bell, () => {
    piece(c, ell(cx + 24, by - 70, 18, 44), ARCH.goldD, { mul: 0.4, scr: 0.1 });
    piece(c, ell(cx - 17, by - 82, 5, 20, 0.25), ARCH.goldL, { mul: 0.3, scr: 0.2 });
    pp(c, rectP(cx - 40, by - 66, 80, 5), '#ffd36b', 0.12);
  });
  pp(c, rectP(cx - 9, by - 116, 18, 12), '#e8ad40', 0.15);
  for (let i = 0; i < 7; i++) pp(c, ell(cx, by - 119 - i * 6, 13 - i * 1.4, 3), i % 2 ? ARCH.goldD : ARCH.gold, 0.1);
  pp(c, poly([[cx, by - 192], [cx - 3.5, by - 158], [cx + 3.5, by - 158]]), ARCH.gold, 0.12);
  pp(c, ell(cx, by - 168, 7, 2), ARCH.goldD, 0.1); pp(c, ell(cx, by - 176, 5, 1.6), ARCH.goldD, 0.1);
}
function merlonPts(x0, x1, y, mH, mW, gap) { const pts = [[x0, y]]; for (let x = x0 + gap / 2; x + mW <= x1; x += mW + gap) pts.push([x, y], [x, y - mH], [x + mW, y - mH], [x + mW, y]); pts.push([x1, y]); return pts; }
function bricks(c, x0, x1, y0, rows, seed) {
  const rb = rng(seed);
  for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * 14; x < x1 - 20; x += 28) if (rb() < 0.33) piece(c, rectP(x + 2, y0 + r * 12, 22, 8), rb() < 0.6 ? '#ea8550' : '#c55a33', { mul: 0.45, scr: 0.2 });
}
// old city wall with merlons; optional gate (Tha Phae-style): raised tower, arched opening, open wooden doors
function cityWall(c, W, top, bot, gx) {
  const cap = '#f39d68';
  tornPiece(c, merlonPts(-20, W + 20, top, 16, 24, 22).concat([[W + 20, bot], [-20, bot]]), '#d9693f', { amp: 0.8, seed: 60, rimCol: cap, rimA: 0.9, shadow: 0.24, mul: 0.7 });
  piece(c, rectP(-20, top, W + 40, 5), cap, { mul: 0.5, scr: 0.2 });
  bricks(c, -20, W + 20, top + 12, 4, 61);
  piece(c, rectP(-20, bot - 12, W + 40, 12), '#b14f2c', { mul: 0.6 });
  if (gx == null) return;
  const gt = top - 24;
  tornPiece(c, merlonPts(gx - 62, gx + 62, gt, 14, 20, 16).concat([[gx + 62, bot], [gx - 62, bot]]), '#e27848', { amp: 0.6, seed: 62, rimCol: cap, rimA: 0.9, shadow: 0.3, mul: 0.7 });
  piece(c, rectP(gx - 62, gt, 124, 5), cap, { mul: 0.5, scr: 0.2 });
  bricks(c, gx - 62, gx + 62, gt + 12, 6, 63);
  piece(c, rectP(gx - 62, bot - 12, 124, 12), '#b14f2c', { mul: 0.6 });
  pp(c, rectP(gx - 15, gt + 6, 30, 11), ARCH.gold, 0.15); pp(c, rectP(gx - 12, gt + 8, 24, 7), ARCH.redD, 0);
  const op = new Path2D(); op.moveTo(gx - 22, bot); op.lineTo(gx - 22, top + 16); op.arc(gx, top + 16, 22, Math.PI, 0); op.lineTo(gx + 22, bot); op.closePath();
  piece(c, op, '#5a2c20', { mul: 0.6, scr: 0.1 });
  clipped(c, op, () => { piece(c, rectP(gx - 22, bot - 16, 44, 16), '#f2c98f', { mul: 0.4, scr: 0.2 }); glow(c, gx, bot - 10, 30, '255,220,160', 0.5); });
  for (const d of [-1, 1]) {
    const p = poly([[gx + d * 22, top - 2], [gx + d * 36, top + 4], [gx + d * 36, bot], [gx + d * 22, bot]]);
    pp(c, p, ARCH.wood, 0.25);
    clipped(c, p, () => { for (let k = 1; k < 3; k++) piece(c, rectP(gx + d * (22 + k * 4.7) - 0.8, top - 4, 1.6, bot - top + 8), ARCH.woodD, { mul: 0.5, scr: 0 }); });
    c.save(); c.fillStyle = ARCH.gold; for (let y = top + 12; y < bot - 6; y += 12) for (const k of [0.3, 0.75]) { c.beginPath(); c.arc(gx + d * (22 + 14 * k), y + d * 0, 1.4, 0, TAU); c.fill(); } c.restore();
  }
}

// ---- 1. Chiang Mai old city: moat, brick wall, temple roof (+ Doi Suthep, sky lanterns) ----
function pcChiangMai(c, W, H) {
  piece(c, rectP(0, 0, W, H), '#bfb2d8', { scr: 0.25 });
  [[60, '#cbb4d4'], [118, '#d9b5c6'], [172, '#e7bcb5'], [222, '#f0c8aa'], [266, '#f6d7a8']].forEach(([y, col], i) =>
    strip(c, -20, W + 20, x => y + 9 * Math.sin(x / (170 + i * 30) + i) + 3 * fbm1(x / 60, i), H, col, { seed: 30 + i, shadow: 0.1, amp: 3.5 }));
  glow(c, 820, 262, 300, '255,214,150', 0.55);
  tornPiece(c, ellipsePts(820, 266, 32, 32, 48), '#fde3a0', { amp: 1.5, seed: 7, shadow: 0, rimCol: '#fff5d6' });
  // Doi Suthep with its tiny golden chedi on top
  const mtn = x => 322 - 92 * Math.exp(-(((x - 680) / 170) ** 2)) - 30 * Math.exp(-(((x - 220) / 230) ** 2)) + 4 * fbm1(x / 60, 4);
  strip(c, -20, W + 20, mtn, H, '#a98cb2', { seed: 40, rimCol: '#dccde4', shadow: 0.12 });
  glow(c, 680, 226, 26, '255,220,150', 0.6);
  piece(c, poly([[680, 212], [675, 231], [685, 231]]), '#f5c04a', { mul: 0.5, scr: 0.3 });
  [[460, 112, 1], [548, 72, 0.8], [612, 150, 0.9], [404, 182, 0.7], [842, 104, 0.75], [690, 58, 0.6]].forEach(([x, y, s]) => lantern(c, x, y, s));
  // tree line, then the temple and chedi behind the wall
  strip(c, -20, W + 20, x => 338 - 12 * Math.max(0, fbm1(x / 70, 9) + 0.4) * 1.6, H, '#5f9a80', { seed: 41, rimCol: '#a8d0b8', shadow: 0.14, amp: 3 });
  lannaTemple(c, 250);
  goldChedi(c, 470, 342);
  cityWall(c, W, 356, 420, 712);
  // bougainvillea spilling over the wall
  [[150, 350, 56], [520, 350, 50]].forEach(([x, y, w], j) => {
    const r2 = rng(70 + j);
    for (let k = 0; k < 9; k++) leaf(c, x + (r2() - 0.5) * w, y + r2() * 10, 14, 5, r2() * TAU, '#4f9a52');
    for (let k = 0; k < 18; k++) { const px = x + (r2() - 0.5) * w * 1.1, py = y - 6 + r2() * (16 + (k % 3) * 10); piece(c, circ(px, py, 4.5 + r2() * 3), r2() < 0.5 ? '#e8559a' : '#f58cbf', { mul: 0.45, scr: 0.25 }); }
  });
  // moat
  strip(c, -20, W + 20, x => 418 + 1.5 * fbm1(x / 120, 3), H, '#46a3a6', { seed: 80, rimCol: '#a6dcd6', amp: 1.5, shadow: 0.2 });
  const rr = rng(81);
  for (let k = 0; k < 22; k++) { const x = rr() * W, y = 426 + rr() * 20; tornPiece(c, [[x, y], [x + 30 + rr() * 30, y], [x + 26, y + 3], [x + 4, y + 3]], '#3a8f93', { amp: 1, seed: 90 + k, rim: 0, shadow: 0, mul: 0.4 }); }
  strip(c, -20, W + 20, x => 446 + 2 * fbm1(x / 140, 5), H, '#66bdb8', { seed: 82, rimCol: '#c4ece4', amp: 1.8, shadow: 0.12 });
  wavyGlints(c, 820, 430, 5, 120, 100);
  [[180, 458], [250, 452], [410, 462]].forEach(([x, y], i) => {
    const pad = new Path2D(); pad.moveTo(x, y); pad.arc(x, y, 16, 0.3, TAU - 0.3); pad.closePath();
    castShadow(c, pad, 2, 1, 2, 0.2); piece(c, pad, i % 2 ? '#5fae5a' : '#6dbb63', { mul: 0.6 });
  });
  const bud = new Path2D(); bud.moveTo(243, 448); bud.quadraticCurveTo(232, 432, 243, 420); bud.quadraticCurveTo(254, 432, 243, 448); piece(c, bud, '#f0a0b6', { mul: 0.5, scr: 0.3 });
  // near bank: stone edge, grass, path
  strip(c, -20, W + 20, x => 470 + 2 * fbm1(x / 90, 6), H, '#e2c48f', { seed: 83, rimCol: '#f6e8c8', amp: 2, shadow: 0.24 });
  strip(c, -20, W + 20, x => 486 + 4 * fbm1(x / 120, 7), H, '#8fc46a', { seed: 84, rimCol: '#d8edb8', shadow: 0.2 });
  const rg = rng(85); for (let k = 0; k < 30; k++) tuft(c, rg() * W, 492 + rg() * 20, 10 + rg() * 8, rg() < 0.5 ? '#6fae55' : '#7dba60', 300 + k);
  strip(c, -20, W + 20, x => 522 + 4 * fbm1(x / 150, 8), H, '#f3d9a4', { seed: 86, rimCol: '#fdf2da', shadow: 0.22 });
  const rp = rng(87); for (let k = 0; k < 40; k++) piece(c, ell(rp() * W, 540 + rp() * 56, 2 + rp() * 4, 1.5 + rp() * 1.5), ['#d6bb8e', '#cdb2a2', '#e0c79a'][k % 3], { scr: 0.2 });
}
// props + Parker go on top of the static scene (still part of the cached card)
function pcChiangMaiFront(c, W, H, res) {
  pcChiangMai(c, W, H);
  // mango sticky rice on a banana leaf
  const lf = ell(700, 566, 46, 13); castShadow(c, lf, 3, 1, 3, 0.25); piece(c, lf, '#6f9e57', { mul: 0.7 });
  const rice = new Path2D(); rice.moveTo(668, 566); rice.quadraticCurveTo(672, 540, 690, 542); rice.quadraticCurveTo(706, 544, 708, 566); rice.closePath();
  castShadow(c, rice, 2, 1, 2, 0.2); piece(c, rice, '#fbf6ea', { mul: 0.5, scr: 0.3 });
  for (let i = 0; i < 3; i++) { const p = ell(718 + i * 9, 560 - i * 3, 13, 6, -0.3); castShadow(c, p, 1.5, 0.5, 1.5, 0.2); piece(c, p, '#f6c04e', { mul: 0.5, scr: 0.25 }); }
  // Parker, sitting by the moat, happy
  const k = 0.8, bx = { w: BOX_SIT.w * k, h: BOX_SIT.h * k, ox: BOX_SIT.ox * k, oy: BOX_SIT.oy * k };
  placePuppet(c, puppetCanvas(bx, res, x => { x.scale(k, k); drawSitB(x, 'happy', 0.1); }), bx, 590, 576, res);
  // frangipani in the near corner
  leaf(c, 30, 600, 90, 18, -1.1, '#5f8f4f'); leaf(c, 60, 610, 80, 16, -0.6, '#6e9c5a'); leaf(c, 836, 608, 86, 17, -2.2, '#5f8f4f');
  plumeria(c, 70, 548, 20, 1); plumeria(c, 108, 572, 17, 2); plumeria(c, 40, 584, 15, 3); plumeria(c, 860, 560, 18, 4);
  // light
  glow(c, 820, 262, 520, '255,206,150', 0.22);
  vignette(c, W, H, '176,140,170', 0.42, 1.0);
}

// ---- helpers shared by the postcards ----
// Parker as a die-cut sticker inside a card (flip = facing left)
function pcParker(c, res, box, k, fn, x, y, flip = false) {
  const bx = { w: box.w * k, h: box.h * k, ox: (flip ? box.w - box.ox : box.ox) * k, oy: box.oy * k };
  placePuppet(c, puppetCanvas(bx, res, p => { p.scale(flip ? -k : k, k); fn(p); }), bx, x, y, res);
}
function skyBands(c, W, cols, top, hz, seedBase) {
  piece(c, rectP(0, 0, W, 700), cols[0], { scr: 0.22 });
  for (let i = 1; i < cols.length; i++) {
    const y = lerp(top, hz, (i - 1) / (cols.length - 2));
    strip(c, -20, W + 20, x => y + 8 * Math.sin(x / (150 + i * 30) + i) + 3 * fbm1(x / 60, i + seedBase), 700, cols[i], { seed: seedBase + i, shadow: 0.1, amp: 3.5, scr: 0.22 });
  }
}
function bird(c, x, y, s, col = '#4a3a5a') { const p = new Path2D(); p.moveTo(x - 9 * s, y); p.quadraticCurveTo(x - 4 * s, y - 5 * s, x, y + 1 * s); p.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 9 * s, y); p.quadraticCurveTo(x + 4 * s, y - 2 * s, x, y + 3 * s); p.quadraticCurveTo(x - 4 * s, y - 2 * s, x - 9 * s, y); piece(c, p, col, { mul: 0.4 }); }
function pine(c, x, y, h, col, seed) {
  for (let i = 0; i < 3; i++) { const w = h * (0.42 - i * 0.1), yy = y - i * h * 0.26; tornPiece(c, [[x - w, yy], [x, yy - h * 0.48], [x + w, yy]], col, { amp: 1, seed: seed + i, rim: 0, shadow: 0.15, mul: 0.7 }); }
  piece(c, rectP(x - 1.5, y, 3, h * 0.12), '#4a3a32', { mul: 0.5 });
}

// ---- 2. Pai Canyon at sunset: knife-edge ridges of red earth, pines, a huge low sun ----
function pcPai(c, W, H) {
  skyBands(c, W, ['#57478c', '#7e539a', '#b8609c', '#e57a88', '#f69d6c', '#fbc56c'], 70, 300, 200);
  glow(c, 640, 300, 320, '255,200,140', 0.55);
  tornPiece(c, ellipsePts(640, 300, 50, 50, 56), '#ffe08a', { amp: 1.5, seed: 9, shadow: 0, rimCol: '#fff6d6' });
  strip(c, -20, W + 20, x => 318 - 26 * Math.max(0, fbm1(x / 110, 3) + 0.3), H, '#9d6aa0', { seed: 210, rimCol: '#e2b4cf', shadow: 0.12 });
  c.save(); c.globalAlpha = 0.45; strip(c, -20, W + 20, x => 330 + 3 * Math.sin(x / 70), H, '#f7b48c', { seed: 211, shadow: 0, rim: 0, amp: 3 }); c.restore();
  strip(c, -20, W + 20, x => 352 - 20 * Math.max(0, Math.sin(x / 75 + 1)) - 8 * fbm1(x / 40, 4), H, '#8a5070', { seed: 212, rimCol: '#d9909c', shadow: 0.15 });
  const rp = rng(213); for (let k = 0; k < 16; k++) { const x = rp() * W; pine(c, x, 352 - 18 * Math.max(0, Math.sin(x / 75 + 1)) + 4, 16 + rp() * 10, '#5a4060', 220 + k); }
  // middle ridges: sharp, eroded, sunlit on top
  const midF = x => 412 - 46 * Math.max(0, Math.sin(x / 64 + 0.5)) ** 1.6 - 10 * fbm1(x / 30, 5);
  const midP = strip(c, -20, W + 20, midF, H, '#a24a3c', { seed: 214, rimCol: '#f3a66c', rimA: 0.95, shadow: 0.2 });
  clipped(c, midP, () => { const rf = rng(219); for (let k = 0; k < 60; k++) { const x = rf() * W, y = midF(x) + 4; piece(c, poly([[x - 2, y], [x + 2, y], [x + 4 + rf() * 3, 520], [x - 4, 520]]), rf() < 0.5 ? '#8a3c34' : '#c0664a', { mul: 0.5, scr: 0.1 }); } });
  strip(c, -20, W + 20, x => 470 + 6 * fbm1(x / 60, 6), H, '#5e2e40', { seed: 218, rim: 0, shadow: 0.2 });
  for (let k = 0; k < 12; k++) { const x = rp() * W; pine(c, x, midF(x) + 6, 18 + rp() * 12, '#3f4a40', 240 + k); }
  // the big near ridge Parker stands on: narrow crest, steep fluted sides
  const near = [[-20, 600], [-20, 548], [90, 528], [190, 506], [270, 486], [330, 474], [400, 468], [470, 468], [530, 476], [566, 520], [590, 600]];
  const crest = x => { for (let i = 1; i < near.length - 1; i++) if (x <= near[i + 1][0]) { const [a, b] = [near[i], near[i + 1]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return 600; };
  const nearP = tornPiece(c, near, '#c0603f', { amp: 3, seed: 215, rimCol: '#f7b27a', rimA: 1, shadow: 0.28 });
  clipped(c, nearP, () => {
    const rf = rng(216);
    for (let k = 0; k < 70; k++) { const x = rf() * 600 - 10, y = crest(x) + 3 + rf() * 6, w = 2 + rf() * 4; piece(c, poly([[x - w, y], [x + w, y], [x + w * 0.4, 620], [x - w * 1.6, 620]]), rf() < 0.5 ? '#a84f36' : '#d98a5c', { mul: 0.5, scr: 0.1 }); }
    piece(c, ell(240, 640, 420, 80), '#923f30', { mul: 0.5 });
  });
  tornPiece(c, [[700, 600], [730, 520], [760, 500], [800, 506], [860, 530], [920, 540], [920, 600]], '#8e3f33', { amp: 3, seed: 217, rimCol: '#e5905e', shadow: 0.25 });
  pine(c, 790, 504, 34, '#33433a', 250); pine(c, 820, 512, 26, '#33433a', 253); pine(c, 60, 504, 30, '#33433a', 256);
  [[200, 150, 1], [232, 132, 0.8], [262, 160, 0.7], [740, 120, 0.8]].forEach(([x, y, s]) => bird(c, x, y, s));
}
function pcPaiFront(c, W, H, res) {
  pcPai(c, W, H);
  pcParker(c, res, BOX_STAND, 0.78, p => drawStandB(p, { ...lookBackPose(1), pack: true }), 450, 470);
  // a little wooden trail marker
  pp(c, rectP(196, 440, 6, 52), '#7a4a32', 0.25); pp(c, poly([[178, 440], [228, 440], [238, 450], [228, 460], [178, 460]]), '#c98b55', 0.25);
  glow(c, 640, 300, 560, '255,190,130', 0.18);
  vignette(c, W, H, '150,100,150', 0.42, 1.0);
}

// ---- 3. Railay Beach, Krabi: limestone towers, turquoise sea, a long-tail boat ----
function karst(c, pts, seed, col = '#cbbca2') {
  const p = tornPiece(c, pts, col, { amp: 4, seed, rimCol: '#efe4cf', shadow: 0.22 });
  clipped(c, p, () => {
    const r = rng(seed + 1); for (let k = 0; k < 14; k++) { const x = pts[0][0] + r() * (pts[pts.length - 1][0] - pts[0][0] + 200) - 100, y = 40 + r() * 300; piece(c, poly([[x, y], [x + 5, y], [x + 3 + r() * 4, y + 60 + r() * 120], [x - 2, y + 60]]), r() < 0.6 ? '#d9a26e' : '#a8a08a', { mul: 0.4, scr: 0.1 }); }
  });
  return p;
}
function greenery(c, x, y, w, seed) { const r = rng(seed); for (let k = 0; k < 6; k++) tornPiece(c, ellipsePts(x + (r() - 0.5) * w, y + (r() - 0.5) * 10, w * (0.18 + r() * 0.15), 7 + r() * 6, 20), r() < 0.5 ? '#4f9a52' : '#6fb35a', { amp: 2, seed: seed + k, rim: 0, shadow: 0.15 }); }
function longtail(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // the long tail: engine and a pole dipping into the water
  pp(c, slab([-70, -6], [-130, 22], 3), '#5a4a42', 0.1); pp(c, rectP(-84, -24, 22, 16), '#6a6a72', 0.2);
  const hull = new Path2D(); hull.moveTo(-72, -12); hull.lineTo(88, -14); hull.quadraticCurveTo(118, -26, 126, -66); hull.quadraticCurveTo(108, -30, 84, 6); hull.quadraticCurveTo(0, 16, -64, 6); hull.closePath();
  pp(c, hull, '#8a5a3a', 0.25); clipped(c, hull, () => { piece(c, rectP(-80, -14, 220, 6), '#c98b55', { mul: 0.4 }); piece(c, rectP(-80, 0, 220, 4), '#6e4228', { mul: 0.4 }); });
  // garlands on the bow
  const cols = ['#f58cbf', '#f7d04a', '#5fae5a', '#e2574a', '#62a0c6'];
  for (let i = 0; i < 9; i++) { const t = i / 8, bx = lerp(110, 124, t), by = lerp(-30, -62, t); piece(c, poly([[bx, by], [bx + 10, by + 6 + i % 2 * 4], [bx + 2, by + 9]]), cols[i % 5], { mul: 0.4 }); }
  pp(c, rectP(-30, -34, 70, 6), '#e8604c', 0.15); pp(c, rectP(-26, -28, 3, 16), '#7a4a32', 0); pp(c, rectP(34, -28, 3, 16), '#7a4a32', 0);
  c.restore();
}
function pcKrabi(c, W, H) {
  skyBands(c, W, ['#58b8e8', '#6cc4ee', '#86d0f0', '#a6dcf2', '#c8eaf2'], 60, 250, 300);
  glow(c, 760, 80, 200, '255,250,220', 0.4);
  [[540, 110, 60, 14], [300, 70, 44, 10], [820, 170, 50, 12]].forEach(([x, y, w, h], i) => { tornPiece(c, ellipsePts(x, y, w, h, 30), '#ffffff', { amp: 2.5, seed: 310 + i, rimCol: '#fff', shadow: 0.08, mul: 0.5 }); tornPiece(c, ellipsePts(x - w * 0.3, y - h * 0.7, w * 0.45, h * 0.9, 24), '#ffffff', { amp: 2, seed: 320 + i, rim: 0, shadow: 0.06, mul: 0.5 }); });
  // sea
  strip(c, -20, W + 20, x => 296 + 1.5 * fbm1(x / 100, 3), H, '#1fa5b4', { seed: 330, rimCol: '#9fe0e6', amp: 1.5, shadow: 0.1 });
  // distant islands and the island karst on the right
  karst(c, [[560, 300], [575, 250], [600, 236], [622, 250], [640, 300]], 340, '#b9c3c0');
  karst(c, [[650, 304], [662, 210], [690, 168], [720, 160], [748, 190], [760, 250], [772, 304]], 342, '#c7bfae'); greenery(c, 712, 170, 70, 344);
  strip(c, -20, W + 20, x => 324 + 2 * fbm1(x / 90, 4), H, '#33bdbc', { seed: 331, rimCol: '#b7ece8', amp: 2, shadow: 0.1 });
  strip(c, -20, W + 20, x => 360 + 3 * fbm1(x / 80, 5), H, '#5fd0c4', { seed: 332, rimCol: '#d2f6ee', amp: 2, shadow: 0.1 });
  wavyGlints(c, 430, 316, 4, 90, 333, '#ffffff', '#e6fbf6');
  // the great limestone tower on the left, with green ledges
  karst(c, [[-20, 440], [-20, 40], [40, 20], [110, 36], [150, 80], [176, 160], [168, 230], [196, 300], [214, 380], [236, 440]], 350);
  greenery(c, 60, 32, 110, 352); greenery(c, 160, 150, 50, 354); greenery(c, 186, 290, 46, 356);
  for (const [x, y] of [[132, 96], [150, 104], [176, 244]]) tornPiece(c, [[x, y], [x + 4, y], [x + 2, y + 34]], '#a8a08a', { amp: 0.6, seed: x, rim: 0, shadow: 0.1 });   // stalactites
  longtail(c, 600, 404, 1.3);
  // beach
  strip(c, -20, W + 20, x => 418 + 5 * Math.sin(x / 90) + 2 * fbm1(x / 40, 6), H, '#ffffff', { seed: 360, rim: 0, shadow: 0.08, amp: 2.5 });
  strip(c, -20, W + 20, x => 426 + 5 * Math.sin(x / 90) + 2 * fbm1(x / 40, 7), H, '#ead39e', { seed: 361, rimCol: '#fff6dc', shadow: 0.14 });
  strip(c, -20, W + 20, x => 446 + 4 * fbm1(x / 120, 8), H, '#f6e4b8', { seed: 362, rimCol: '#fffaf0', shadow: 0.16 });
  const rs = rng(363); for (let k = 0; k < 40; k++) piece(c, ell(rs() * W, 470 + rs() * 120, 1.5 + rs() * 2.5, 1 + rs()), rs() < 0.5 ? '#e0c890' : '#fffaf0', { mul: 0.3 });
}
function starfish(c, x, y, r, rot) { pp(c, poly([...Array(10)].map((_, i) => [x + Math.cos(rot + i * Math.PI / 5) * (i % 2 ? r * 0.42 : r), y + Math.sin(rot + i * Math.PI / 5) * (i % 2 ? r * 0.42 : r) * 0.75])), '#f08a4a', 0.2); }
function crab(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) pp(c, slab([d * 8, -4 + i * 3], [d * (18 + i * 2), 4 + i * 3], 2.4), '#e2603c', 0.1);
  for (const d of [-1, 1]) { pp(c, slab([d * 10, -8], [d * 18, -18], 3), '#e2603c', 0.1); pp(c, ell(d * 20, -22, 6, 5, d * 0.4), '#ec6f48', 0.15); }
  pp(c, ell(0, -6, 14, 9), '#ec6f48', 0.2);
  for (const d of [-1, 1]) { pp(c, slab([d * 4, -12], [d * 5, -19], 1.6), '#e2603c', 0); c.fillStyle = PK.eye; c.beginPath(); c.arc(d * 5, -20, 2, 0, TAU); c.fill(); }
  blush(c, [[-7, -5], [7, -5]], 2.4, 0.5); c.restore();
}
function pcKrabiFront(c, W, H, res) {
  pcKrabi(c, W, H);
  // a little sandcastle, a starfish and a coconut to drink
  pp(c, rectP(222, 520, 46, 34), '#e6cc92', 0.25); pp(c, rectP(232, 500, 26, 22), '#e6cc92', 0.2); for (const x of [222, 238, 254]) pp(c, rectP(x, 514, 8, 8), '#e6cc92', 0.1);
  pp(c, slab([245, 500], [245, 482], 1.5), '#7a4a32', 0); pp(c, poly([[246, 482], [258, 486], [246, 490]]), '#e2574a', 0.1);
  starfish(c, 160, 566, 16, 0.3);
  pcParker(c, res, BOX_BOW, 0.8, p => drawPlayBowB(p, 'pant', { pack: true, wag: 0.25 }), 400, 566);
  crab(c, 560, 556, 1.2);
  c.save(); c.translate(690, 572); drawSouvenir(c, 'floatingmarket', 1.3); c.restore();
  // palm fronds framing the top right
  for (const [a, L] of [[2.3, 170], [2.7, 150], [1.9, 140], [3.0, 120]]) leaf(c, 930, -20, L, 26, a, '#3f8f4a');
  for (const [a, L] of [[2.5, 120], [2.1, 110]]) leaf(c, 930, -20, L, 18, a, '#5fae5a');
  glow(c, 760, 80, 500, '255,250,220', 0.12);
  vignette(c, W, H, '150,180,190', 0.45, 1.05);
}

// ---- 4. Damnoen Saduak floating market, Bangkok: looking down a narrow canal packed with boats ----
// one-point perspective: lateral X (-1 left bank … +1 right bank), depth s (small = far, 1 = bottom edge)
const MK = { vx: 450, vy: 196, half: 330, drop: 404 };
const mkP = (X, s) => [MK.vx + X * MK.half * s, MK.vy + MK.drop * s];
function fruitPile(c, x, y, w, seed, k = 1) {
  const r = rng(seed);
  for (let n = 0; n < 16; n++) {
    const fx = x + (r() - 0.5) * w, fy = y - r() * 12 * k, t = r();
    if (t < 0.3) pp(c, ell(fx, fy, 7 * k, 5 * k, r()), '#f7c234', 0.15);
    else if (t < 0.5) { pp(c, circ(fx, fy, 5 * k), '#e0463c', 0.15); c.save(); c.strokeStyle = '#5fae5a'; c.lineWidth = Math.max(0.6, k); for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.moveTo(fx + Math.cos(a) * 5 * k, fy + Math.sin(a) * 5 * k); c.lineTo(fx + Math.cos(a) * 7.5 * k, fy + Math.sin(a) * 7.5 * k); c.stroke(); } c.restore(); }
    else if (t < 0.65) pp(c, ell(fx, fy, 8 * k, 6 * k), '#e45a9a', 0.15);
    else if (t < 0.8) pp(c, circ(fx, fy, 8 * k), '#7fb25a', 0.15);
    else for (let i = 0; i < 4; i++) pp(c, ell(fx + i * 3 * k, fy - Math.abs(i - 1.5) * 2 * k, 3 * k, 9 * k, 0.5), '#f7d04a', 0.1);
  }
}
function strawHat(c, x, y, s = 1) { pp(c, poly([[x - 22 * s, y], [x, y - 14 * s], [x + 22 * s, y]]), '#ecd08e', 0.25); piece(c, slab([x - 18 * s, y - 2 * s], [x + 18 * s, y - 2 * s], 2 * s), '#d4b46a', { mul: 0.4 }); }
// a vendor: indigo farmer's shirt and a conical hat that hides the face (no features, just shapes)
function vendor(c, x, y, k, paddle = 1) {
  if (paddle) pp(c, slab([x + 4 * k * paddle, y - 20 * k], [x + 26 * k * paddle, y + 14 * k], 3 * k), '#8a5a3a', 0.15);
  pp(c, poly([[x - 11 * k, y], [x - 8 * k, y - 22 * k], [x + 8 * k, y - 22 * k], [x + 11 * k, y]]), '#33507e', 0.2);
  pp(c, circ(x, y - 25 * k, 5 * k), '#c98b62', 0.1);
  strawHat(c, x, y - 26 * k, 0.9 * k);
}
// a sampan lying along the canal, from depth s0 (far) to s1 (near) at lateral X
function sampan(c, X, s0, s1, seed, o = {}) {
  const w = 0.1, a = mkP(X, s0), b = mkP(X, s1), l0 = mkP(X - w, s0 + 0.04), r0 = mkP(X + w, s0 + 0.04), l1 = mkP(X - w, s1 - 0.03), r1 = mkP(X + w, s1 - 0.03);
  const k = (s0 + s1) / 2, hull = poly([a, r0, r1, b, l1, l0]);
  pp(c, hull, '#6e4228', 0.25);
  pp(c, poly([mkP(X, s0 + 0.03), mkP(X + w * 0.7, s0 + 0.07), mkP(X + w * 0.7, s1 - 0.05), mkP(X, s1 - 0.02), mkP(X - w * 0.7, s1 - 0.05), mkP(X - w * 0.7, s0 + 0.07)]), '#9a6440', 0.05);
  const m = mkP(X, k);
  if (o.fruit !== false) fruitPile(c, m[0], m[1], 40 * k, seed, k * 1.1);
  if (o.pot) { pp(c, rectP(m[0] - 9 * k, m[1] - 16 * k, 18 * k, 14 * k), '#9aa6ad', 0.15); c.save(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6 * k; c.lineCap = 'round'; for (const dx of [-4, 3]) { c.beginPath(); c.moveTo(m[0] + dx * k, m[1] - 18 * k); c.quadraticCurveTo(m[0] + (dx - 5) * k, m[1] - 28 * k, m[0] + dx * k, m[1] - 36 * k); c.stroke(); } c.restore(); }
  if (o.umbrella) { const [ux, uy] = mkP(X, s1 - 0.04), R = 46 * k; pp(c, slab([ux, uy - 4 * k], [ux, uy - 50 * k], 2 * k), '#6e4a3a', 0.1); const u = new Path2D(); u.moveTo(ux - R, uy - 44 * k); u.quadraticCurveTo(ux, uy - 84 * k, ux + R, uy - 44 * k); u.closePath(); pp(c, u, o.umbrella, 0.25); clipped(c, u, () => { for (let i = -2; i <= 2; i += 2) piece(c, poly([[ux, uy - 76 * k], [ux + i * R * 0.38 - 6 * k, uy - 42 * k], [ux + i * R * 0.38 + 6 * k, uy - 42 * k]]), '#fff6e6', { mul: 0.3 }); }); }
  if (o.vendor) { const [vx, vy] = mkP(X, s1 - 0.05); vendor(c, vx, vy, k * 1.7, X < 0 ? 1 : -1); }
}
// a row of stilt shophouses along one bank, receding to the vanishing point
function bank(c, X, seed) {
  const r = rng(seed), d = Math.sign(X), segs = [0.07, 0.11, 0.16, 0.23, 0.33, 0.47, 0.66, 0.92, 1.3, 1.8];
  const walls = ['#b57a4e', '#c9935f', '#5aa7b6', '#d9a86a', '#a8673f', '#e0c08a'], roofs = ['#8fb0c0', '#d9573f', '#8fb0c0', '#c9783f'];
  for (let i = 0; i < segs.length - 1; i++) {
    const s0 = segs[i], s1 = segs[i + 1], Hh = 250 + r() * 50;
    const b0 = mkP(X, s0), b1 = mkP(X, s1), t0 = [b0[0], b0[1] - Hh * s0], t1 = [b1[0], b1[1] - Hh * s1];
    const wall = walls[(i + seed) % walls.length], face = poly([b0, b1, t1, t0]);
    pp(c, face, wall, 0.2);
    clipped(c, face, () => {
      for (let k = 1; k < 9; k++) { const u = k / 9; piece(c, poly([[b0[0], lerp(b0[1], t0[1], u)], [b1[0], lerp(b1[1], t1[1], u)], [b1[0], lerp(b1[1], t1[1], u) + 2 * s1], [b0[0], lerp(b0[1], t0[1], u) + 2 * s0]]), shade(wall, 0.86), { mul: 0.4 }); }
      // open shopfront at water level, with goods hanging in it
      const o0 = [b0[0], b0[1] - Hh * s0 * 0.12], o1 = [b1[0], b1[1] - Hh * s1 * 0.12], q0 = [b0[0], b0[1] - Hh * s0 * 0.55], q1 = [b1[0], b1[1] - Hh * s1 * 0.55];
      pp(c, poly([o0, o1, q1, q0]), '#3e2820', 0.05);
      for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6, x = lerp(q0[0], q1[0], u), y = lerp(q0[1], q1[1], u), sz = lerp(s0, s1, u); pp(c, rectP(x - 5 * sz, y, 10 * sz, (14 + r() * 26) * sz), ['#f7d04a', '#e2574a', '#5fae5a', '#62a0c6', '#f58cbf', '#f39a4a'][(k + i) % 6], 0.1); }
      // a sign board
      const g0 = [b0[0], b0[1] - Hh * s0 * 0.68], g1 = [b1[0], b1[1] - Hh * s1 * 0.68];
      pp(c, poly([lerp2(g0, g1, 0.2), lerp2(g0, g1, 0.8), [lerp2(g0, g1, 0.8)[0], lerp2(g0, g1, 0.8)[1] - 22 * lerp(s0, s1, 0.8)], [lerp2(g0, g1, 0.2)[0], lerp2(g0, g1, 0.2)[1] - 22 * lerp(s0, s1, 0.2)]]), ['#f5c04a', '#e2574a', '#fff1dc'][(i + seed) % 3], 0.15);
    });
    // overhanging roof
    const ro = 34;
    tornPiece(c, [[t0[0], t0[1] + 6 * s0], [t1[0], t1[1] + 6 * s1], [t1[0] - d * ro * s1, t1[1] - 26 * s1], [t0[0] - d * ro * s0, t0[1] - 26 * s0]], roofs[(i + seed) % roofs.length], { amp: 0.8, seed: seed * 10 + i, rim: 0, shadow: 0.25 });
    // stilts in the water
    for (const u of [0.15, 0.55, 0.9]) { const s = lerp(s0, s1, u), [x, y] = mkP(X, s); pp(c, rectP(x - 2.5 * s, y, 5 * s, 26 * s), '#4a3028', 0.1); }
  }
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function pcMarket(c, W, H) {
  skyBands(c, W, ['#86cbe8', '#9ed6ec', '#c4e6ee', '#eef0dc'], 40, 150, 400);
  strip(c, -20, W + 20, x => 178 - 14 * Math.abs(Math.sin(x / 37)) - 6 * fbm1(x / 20, 2), H, '#7fae7a', { seed: 404, rimCol: '#c3dfb4', shadow: 0.1 });
  const rt = rng(406); for (let k = 0; k < 16; k++) { const x = rt() * W, h = 50 + rt() * 50, a = (rt() - 0.5) * 0.4; pp(c, slab([x, 200], [x + a * 30, 200 - h], 4), '#7a6a52', 0.1); for (let i = 0; i < 5; i++) leaf(c, x + a * 30, 200 - h, 34, 7, -Math.PI / 2 + (i - 2) * 0.6, i % 2 ? '#4f8f5a' : '#649f62'); }
  for (let k = 0; k < 7; k++) tornPiece(c, ellipsePts(330 + k * 40, 198, 40, 24, 24), k % 2 ? '#4f9a52' : '#5fae5a', { amp: 2.5, seed: 405 + k, rimCol: '#a6d8a0', shadow: 0.1 });
  for (const [x, a] of [[60, -0.4], [860, 0.4]]) { pp(c, slab([x, 210], [x + a * 40, 70], 7), '#8a6a4a', 0.2); for (let i = 0; i < 6; i++) leaf(c, x + a * 40, 70, 70, 13, -Math.PI / 2 + (i - 2.5) * 0.55, i % 2 ? '#3f8f4a' : '#5fae5a'); }
  // canal water
  const water = poly([mkP(-1, 0.06), mkP(1, 0.06), mkP(1, 1.5), mkP(-1, 1.5)]);
  pp(c, water, '#5f9a7e', 0);
  clipped(c, water, () => { const rr = rng(431); for (let k = 0; k < 40; k++) { const s = 0.1 + rr() * 1.3, X = (rr() - 0.5) * 1.8, [x, y] = mkP(X, s); piece(c, rectP(x, y, (20 + rr() * 40) * s, 2.2 * s), rr() < 0.5 ? '#86b9a0' : '#4c8569', { mul: 0.3 }); } glow(c, MK.vx, MK.vy + 30, 160, '255,250,220', 0.35); });
  bank(c, -1, 3); bank(c, 1, 6);
  // boats crowding the canal, far to near
  const boats = [[-0.6, 0.08, 0.13, { vendor: 1 }], [0.55, 0.08, 0.13, {}], [-0.1, 0.09, 0.14, { vendor: 1 }], [0.25, 0.1, 0.16, { umbrella: '#f58cbf' }],
    [-0.55, 0.12, 0.19, { vendor: 1 }], [0.55, 0.13, 0.2, { vendor: 1 }], [0.05, 0.14, 0.22, { umbrella: '#e8604c', vendor: 1 }], [-0.3, 0.17, 0.26, {}],
    [-0.65, 0.2, 0.3, { vendor: 1 }], [0.62, 0.21, 0.32, { pot: 1, vendor: 1 }], [0.3, 0.25, 0.37, { vendor: 1 }], [-0.18, 0.28, 0.42, { umbrella: '#f5c04a', vendor: 1 }],
    [-0.66, 0.36, 0.52, { vendor: 1, umbrella: '#5aa7b6' }], [0.66, 0.38, 0.55, { vendor: 1 }], [0.2, 0.46, 0.66, { pot: 1, vendor: 1 }], [-0.4, 0.54, 0.76, { vendor: 1 }], [0.6, 0.6, 0.84, { umbrella: '#e8604c' }]];
  boats.forEach(([X, a, b, o], i) => sampan(c, X, a, b, 440 + i, o));
}
function pcMarketFront(c, W, H, res) {
  pcMarket(c, W, H);
  // Parker in the front boat, wearing a borrowed straw hat
  const bx = 470, by = 560;
  fruitPile(c, bx - 120, by - 14, 120, 450); fruitPile(c, bx + 110, by - 14, 100, 451);
  pcParker(c, res, BOX_SIT, 0.78, p => drawSitB(p, 'happy', 0.2, { pack: true }), bx - 10, by + 6);
  strawHat(c, bx + 16, by - 158, 1.15);
  const hull = new Path2D(); hull.moveTo(bx - 230, by - 40); hull.quadraticCurveTo(bx - 214, by - 18, bx - 196, by + 4); hull.lineTo(bx + 196, by + 4); hull.quadraticCurveTo(bx + 214, by - 18, bx + 230, by - 40); hull.lineTo(bx + 206, by - 30); hull.lineTo(bx - 206, by - 30); hull.closePath();
  pp(c, hull, '#7a4a30', 0.3); clipped(c, hull, () => { piece(c, rectP(bx - 240, by - 32, 480, 6), '#b07a4e', { mul: 0.4 }); piece(c, rectP(bx - 240, by - 8, 480, 4), '#5e3622', { mul: 0.4 }); });
  pp(c, slab([bx + 240, by - 60], [bx + 300, by + 20], 6), '#8a5a3a', 0.25);
  strip(c, -20, W + 20, x => 576 + 3 * Math.sin(x / 40), H, '#5f9a7e', { seed: 452, rimCol: '#c4e6d2', amp: 1.5, shadow: 0.15 });
  vignette(c, W, H, '170,140,120', 0.45, 1.05);
}

// ---- 5. Doi Inthanon at dawn: a sea of clouds, the twin royal pagodas on the ridge ----
function cloudBank(c, y, col, seed, amp = 14) { strip(c, -40, 940, x => y - amp * Math.abs(Math.sin(x / 46 + seed)) - amp * 0.5 * Math.abs(Math.sin(x / 19 + seed * 2)), 700, col, { seed, rimCol: '#ffffff', rimA: 0.9, shadow: 0.12, amp: 1.5, mul: 0.5 }); }
function tieredPagoda(c, x, by, s, col, colL) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-40, -18, 80, 18), '#efe6f2', 0.25); pp(c, rectP(-34, -30, 68, 12), '#e4d8ea', 0.2);
  for (let i = 0; i < 6; i++) {            // flared tiers, narrowing upward
    const w = 34 - i * 4.6, y = -30 - i * 15;
    pp(c, poly([[-w - 6, y], [-w + 2, y - 12], [w - 2, y - 12], [w + 6, y]]), i % 2 ? colL : col, 0.2);
    piece(c, rectP(-w - 6, y - 1, (w + 6) * 2, 2), ARCH.gold, { mul: 0.4 });
  }
  pp(c, poly([[0, -150], [-4, -118], [4, -118]]), ARCH.gold, 0.15); glow(c, 0, -140, 30, '255,220,150', 0.5);
  c.restore();
}
function pcInthanon(c, W, H) {
  skyBands(c, W, ['#36468a', '#53579c', '#8a6aaa', '#c88aae', '#f2ae98', '#fcd49c'], 60, 270, 500);
  for (const [x, y] of [[90, 60], [180, 34], [320, 80], [760, 50], [850, 96]]) { c.fillStyle = 'rgba(255,246,214,0.8)'; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); }
  glow(c, 290, 300, 340, '255,206,150', 0.6);
  tornPiece(c, ellipsePts(290, 300, 46, 46, 56), '#ffd98a', { amp: 1.5, seed: 9, shadow: 0, rimCol: '#fff3cc' });
  strip(c, -20, W + 20, x => 300 - 40 * Math.exp(-(((x - 120) / 90) ** 2)) - 30 * Math.exp(-(((x - 820) / 110) ** 2)), H, '#6c5f96', { seed: 510, rimCol: '#b3a3d0', shadow: 0.12 });
  cloudBank(c, 330, '#f8dfe2', 511);
  // the ridge with the two pagodas, rising out of the clouds
  const ridge = [[480, 420], [520, 330], [590, 300], [700, 290], [790, 300], [860, 330], [920, 360], [920, 420]];
  tornPiece(c, ridge, '#4f5a7a', { amp: 3, seed: 512, rimCol: '#f3b39a', rimA: 0.9, shadow: 0.2 });
  const rt = rng(513); for (let k = 0; k < 10; k++) { const x = 520 + rt() * 380; pine(c, x, 312 + Math.abs(x - 700) * 0.18 + 6, 16 + rt() * 8, '#3c4766', 520 + k); }
  tieredPagoda(c, 650, 300, 0.92, '#9a6e8c', '#b38aa6');
  tieredPagoda(c, 768, 302, 0.86, '#a58fc4', '#c2aed8');
  cloudBank(c, 372, '#fbe9ec', 514, 16);
  cloudBank(c, 420, '#ffffff', 515, 18);
  // puffy cumulus mounds in the near clouds
  const cumulus = (x, y, w, col, seed) => { const r = rng(seed), p = new Path2D(); p.addPath(ell(x, y, w * 0.5, w * 0.12)); for (let i = 0; i < 6; i++) p.addPath(circ(x - w * 0.4 + i * w * 0.16, y - w * (0.06 + 0.1 * Math.sin(Math.PI * i / 5)) + r() * 4, w * (0.1 + 0.06 * Math.sin(Math.PI * i / 5)))); pp(c, p, col, 0.12, { mul: 0.35, scr: 0.2 }); };
  cumulus(560, 470, 150, '#fff6f6', 560); cumulus(860, 480, 190, '#fdecee', 561); cumulus(700, 545, 230, '#ffffff', 562); cumulus(520, 590, 200, '#fdf3f4', 563);
  // golden light on the cloud tops near the sun
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 290, 360, 260, '255,200,140', 0.35); c.restore();
}
function rhodo(c, x, y, s, seed) { const r = rng(seed); for (let k = 0; k < 4; k++) leaf(c, x, y + 6 * s, 20 * s, 6 * s, -Math.PI / 2 + (k - 1.5) * 0.7, '#4f8a52'); for (let k = 0; k < 6; k++) pp(c, circ(x + (r() - 0.5) * 16 * s, y + (r() - 0.6) * 12 * s, 5 * s), r() < 0.5 ? '#e0463c' : '#f0686a', 0.15); }
function pcInthanonFront(c, W, H, res) {
  pcInthanon(c, W, H);
  // the viewpoint rock in the foreground, with rhododendrons
  const rock = [[-20, 600], [-20, 470], [60, 450], [170, 440], [300, 452], [380, 486], [420, 540], [440, 600]];
  const rp = tornPiece(c, rock, '#5e5a74', { amp: 3, seed: 530, rimCol: '#f3b39a', rimA: 0.9, shadow: 0.3 });
  clipped(c, rp, () => { piece(c, rectP(-20, 500, 480, 100), '#4c4862', { mul: 0.5 }); const r = rng(531); for (let k = 0; k < 8; k++) tornPiece(c, ellipsePts(r() * 420, 450 + r() * 20, 22 + r() * 18, 6, 18), '#6f8a5a', { amp: 2, seed: 532 + k, rim: 0, shadow: 0.1 }); });
  rhodo(c, 40, 452, 1.2, 540); rhodo(c, 352, 470, 1, 541);
  pcParker(c, res, BOX_BACK, 0.74, p => drawBackSitB(p, { pack: true }), 290, 456);
  // a thermos cup, steaming
  pp(c, rectP(372, 438, 20, 26), '#62a0c6', 0.25); pp(c, ell(382, 438, 10, 3), '#e9f1fb', 0);
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.lineCap = 'round'; for (const dx of [-3, 4]) { c.beginPath(); c.moveTo(382 + dx, 432); c.quadraticCurveTo(376 + dx, 422, 384 + dx, 414); c.quadraticCurveTo(390 + dx, 406, 382 + dx, 398); c.stroke(); } c.restore();
  glow(c, 290, 300, 120, '255,220,170', 0.35);
  vignette(c, W, H, '120,100,150', 0.42, 1.0);
}

// ---- 6. Mt Fuji over Lake Kawaguchi: snow-capped cone, its reflection, cherry blossoms, a swan boat ----
function fujiShape(c, cx, by, w, h, mirror = false) {
  const s = mirror ? -1 : 1, top = by - s * h;
  const cone = poly([[cx - w, by], [cx - w * 0.16, top + s * 6], [cx - w * 0.06, top], [cx + w * 0.06, top], [cx + w * 0.16, top + s * 6], [cx + w, by]]);
  pp(c, cone, '#5a7fc0', mirror ? 0 : 0.2);
  clipped(c, cone, () => {
    piece(c, poly([[cx, top], [cx + w, by], [cx + w * 0.2, by]]), '#4a6cab', { mul: 0.4 });            // shadow side
    const snow = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = cx - w * 0.5 + u * w, d = (i % 2 ? 14 : 30) + Math.sin(i * 1.7) * 6; snow.push([x, top + s * (h * 0.32 + d * 0.6)]); }
    piece(c, poly([[cx - w * 0.6, top - s * 10], [cx + w * 0.6, top - s * 10], ...snow.reverse()]), '#fbfbff', { mul: 0.25, scr: 0.2 });
    piece(c, poly([[cx, top], [cx + w * 0.6, top + s * h * 0.5], [cx + w * 0.2, top + s * h * 0.5]]), '#dfe6f6', { mul: 0.2 });
  });
}
function blossoms(c, x0, y0, x1, y1, seed, n = 40) {
  pp(c, slab([x0, y0], [x1, y1], 9), '#5a3a3a', 0.25);
  const r = rng(seed);
  for (let k = 0; k < n; k++) { const u = r(), x = lerp(x0, x1, u) + (r() - 0.5) * 60, y = lerp(y0, y1, u) + (r() - 0.3) * 40; flower(c, x, y, 6 + r() * 4, r() < 0.6 ? '#f9c6d6' : '#f6a8c0', seed + k, false); }
}
function pcFuji(c, W, H) {
  skyBands(c, W, ['#9fd0f0', '#b4daf2', '#cfe4f2', '#f2e2ea', '#fbd9d6'], 60, 260, 600);
  glow(c, 760, 200, 200, '255,236,220', 0.4);
  fujiShape(c, 450, 318, 330, 236);
  strip(c, -20, W + 20, x => 318 - 18 * Math.max(0, fbm1(x / 90, 2) + 0.4), H, '#3f6f78', { seed: 601, rimCol: '#8fb8b8', shadow: 0.15 });
  // the lake, with Fuji upside down in it
  const lake = rectP(-20, 326, W + 40, 300); pp(c, lake, '#86bfe0', 0);
  clipped(c, lake, () => { c.save(); c.globalAlpha = 0.45; fujiShape(c, 450, 330, 330, 200, true); c.restore(); const r = rng(602); for (let k = 0; k < 30; k++) piece(c, rectP(r() * W, 334 + r() * 140, 20 + r() * 50, 2), '#d8ecf6', { mul: 0.2 }); });
  pp(c, rectP(-20, 324, W + 40, 5), '#3f6f78', 0);
  // swan paddle boat
  pp(c, ell(240, 420, 34, 12), '#ffffff', 0.25); pp(c, slab([264, 416], [272, 386], 7), '#ffffff', 0.15); pp(c, circ(270, 384, 7), '#ffffff', 0.15);
  pp(c, poly([[276, 382], [288, 386], [276, 388]]), '#f0a33c', 0.1); pp(c, ell(230, 410, 16, 8), '#f9c6d6', 0.1);
  // near shore: grass and a little wooden pier
  strip(c, -20, W + 20, x => 486 + 6 * fbm1(x / 80, 4), H, '#8cc06a', { seed: 604, rimCol: '#d6eab8', shadow: 0.2 });
  const rg = rng(605); for (let k = 0; k < 20; k++) tuft(c, rg() * W, 500 + rg() * 90, 14 + rg() * 10, rg() < 0.5 ? '#6fae55' : '#7dba60', 610 + k);
}
function pcFujiFront(c, W, H, res) {
  pcFuji(c, W, H);
  pp(c, poly([[520, 600], [560, 470], [740, 470], [760, 600]]), '#c98b55', 0.3);
  for (let k = 0; k < 7; k++) piece(c, poly([[lerp(560, 740, k / 7), 470], [lerp(560, 740, (k + 0.06) / 7), 470], [lerp(520, 760, (k + 0.06) / 7), 600], [lerp(520, 760, k / 7), 600]]), '#a8703f', { mul: 0.4 });
  pcParker(c, res, BOX_LIE, 0.8, p => drawLieB(p, 'calm', { headRot: -0.04 }), 620, 548);
  c.save(); c.translate(620 + 97 * 0.8, 548 - 52 * 0.8); c.rotate(0.5); pp(c, ell(0, 0, 6, 3.4), '#f9c6d6', 0.15); c.restore();
  blossoms(c, -20, 30, 260, 130, 620, 70); blossoms(c, 60, -10, 140, 90, 650, 24); blossoms(c, 920, 10, 720, 100, 680, 60);
  const rp = rng(690); for (let k = 0; k < 14; k++) piece(c, ell(rp() * W, 120 + rp() * 460, 3.5, 2, rp() * 3), '#f9c6d6', { mul: 0.3 });
  vignette(c, W, H, '170,170,200', 0.45, 1.05);
}

// ---- 7. Fushimi Inari, Kyoto: a tunnel of vermilion torii, fox guardians with red bibs ----
function pcFushimi(c, W, H) {
  piece(c, rectP(0, 0, W, H), '#3f5a3a', { scr: 0.2 });
  for (let k = 0; k < 12; k++) tornPiece(c, ellipsePts(k * 80, 40 + (k % 3) * 30, 90, 70, 30), k % 2 ? '#4f7a46' : '#5f8a50', { amp: 4, seed: 700 + k, rimCol: '#9fc48a', rimA: 0.6, shadow: 0.15 });
  // the path bends to the right, so the far gates turn away instead of meeting in one point
  const vy = 300, cxs = s => 430 + 230 * Math.pow(1 - Math.min(s, 1), 2.2), P = (X, s) => [cxs(s) + X * 300 * s, vy + 300 * s];
  glow(c, cxs(0.15) + 40, vy - 30, 200, '255,236,180', 0.85);
  const ground = []; for (let i = 0; i <= 20; i++) ground.push(P(-1, 0.12 + i * 0.07)); for (let i = 20; i >= 0; i--) ground.push(P(1, 0.12 + i * 0.07));
  pp(c, poly(ground), '#d9c7a4', 0);
  clipped(c, poly(ground), () => { for (let s = 0.2; s < 1.6; s *= 1.16) { const [a, y] = P(-1.2, s), [b] = P(1.2, s); piece(c, rectP(a, y, b - a, 3 * s), '#b8a682', { mul: 0.4 }); piece(c, rectP(a, y + 3 * s, b - a, 2 * s), '#efe2c4', { mul: 0.3 }); } });
  const r = rng(707), ss = []; for (let s = 0.16; s < 1.75; s *= 1.1 + r() * 0.1) ss.push(s);
  ss.forEach((s, i) => {
    if (i % 5 === 3) return;                                     // a gap now and then: forest and light show through
    const [lx, ly] = P(-1, s), [rx] = P(1, s), h = 330 * s, w = 18 * s, t = clamp((s - 0.16) / 0.7);
    const red = ['#e0412e', '#e85a3a', '#d8392a'][i % 3], top = ly - h;
    for (const x of [lx, rx]) { pp(c, rectP(x - w / 2, top, w, h), red, 0.25); pp(c, rectP(x - w / 2, ly - h * 0.12, w, h * 0.12), '#2f2a2e', 0); }
    pp(c, rectP(lx - w * 0.6, top + h * 0.1, rx - lx + w * 1.2, h * 0.05), red, 0.15);
    const mid = (lx + rx) / 2, kas = new Path2D(); kas.moveTo(lx - w * 1.6, top - h * 0.02); kas.quadraticCurveTo(mid, top + h * 0.03, rx + w * 1.6, top - h * 0.02); kas.lineTo(rx + w * 1.4, top + h * 0.05); kas.quadraticCurveTo(mid, top + h * 0.08, lx - w * 1.4, top + h * 0.05); kas.closePath();
    pp(c, kas, '#2f2a2e', 0.2);
    if (s > 0.3 && s < 1.3 && r() < 0.6) { c.save(); c.fillStyle = 'rgba(40,30,30,0.55)'; for (let k = 0; k < 3; k++) c.fillRect(lx - w * 0.3, top + h * (0.3 + k * 0.06), w * 0.6, h * 0.025); c.restore(); }
    if (t < 0.6) { c.save(); c.globalAlpha = 0.35 * (1 - t / 0.6); c.globalCompositeOperation = 'screen'; c.fillStyle = '#ffe6b0'; c.fillRect(lx - w * 2, top - h * 0.05, rx - lx + w * 4, h * 1.05); c.restore(); }   // haze toward the light
  });
  c.save(); c.globalCompositeOperation = 'screen'; for (const [x, y] of [[300, 430], [560, 470], [420, 540]]) glow(c, x, y, 50, '255,230,170', 0.35); c.restore();
}
// a big torii right in front of us, cut off by the frame, to break the symmetry
function bigTorii(c) {
  pp(c, rectP(18, 40, 46, 560), '#d8392a', 0.35); pp(c, rectP(18, 540, 46, 60), '#2f2a2e', 0.1);
  piece(c, rectP(18, 40, 12, 560), '#ef6a4a', { mul: 0.4 });
  pp(c, rectP(-20, 84, 380, 26), '#d8392a', 0.3);                               // nuki
  const k = new Path2D(); k.moveTo(-20, 18); k.quadraticCurveTo(200, 34, 420, 4); k.lineTo(416, 30); k.quadraticCurveTo(200, 58, -20, 46); k.closePath();
  pp(c, k, '#2f2a2e', 0.35);
  pp(c, rectP(150, 50, 70, 34), '#2f2a2e', 0.2); pp(c, rectP(156, 55, 58, 24), '#d8392a', 0); pp(c, rectP(160, 59, 50, 16), '#f3d38a', 0);   // the plaque
}
function kitsune(c, x, y, s, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  pp(c, rectP(-30, -20, 60, 20), '#9a9a94', 0.3); pp(c, rectP(-26, -24, 52, 6), '#b0b0aa', 0.1);
  pp(c, ell(0, -56, 18, 32), '#d8d4c8', 0.25); pp(c, ell(-14, -40, 10, 18, 0.4), '#d8d4c8', 0.15);
  pp(c, circ(2, -96, 15), '#d8d4c8', 0.2); pp(c, poly([[-8, -106], [-4, -128], [4, -108]]), '#d8d4c8', 0.1); pp(c, poly([[6, -106], [14, -126], [14, -102]]), '#d8d4c8', 0.1);
  pp(c, poly([[10, -98], [30, -92], [12, -88]]), '#d8d4c8', 0.1);
  pp(c, poly([[-14, -80], [18, -80], [2, -58]]), '#e0412e', 0.2);                                         // the red bib
  pp(c, limb([16, -44], [34, -94], 12, 16), '#d8d4c8', 0.2);                                              // tail
  c.fillStyle = '#5a5a56'; c.beginPath(); c.arc(8, -98, 1.6, 0, TAU); c.fill();
  c.restore();
}
function stoneLantern(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  pp(c, rectP(-14, -10, 28, 10), '#9a9a94', 0.3); pp(c, rectP(-5, -50, 10, 40), '#a8a8a2', 0.2); pp(c, rectP(-16, -64, 32, 14), '#b0b0aa', 0.2);
  pp(c, rectP(-10, -80, 20, 16), '#a8a8a2', 0.15); glow(c, 0, -72, 20, '255,220,150', 0.5); pp(c, rectP(-6, -78, 12, 10), '#ffe2a0', 0);
  pp(c, poly([[-22, -80], [0, -96], [22, -80]]), '#9a9a94', 0.2); c.restore();
}
function pcFushimiFront(c, W, H, res) {
  pcFushimi(c, W, H);
  stoneLantern(c, 820, 600, 1.4);
  kitsune(c, 230, 590, 1.15, false);
  pcParker(c, res, BOX_STAND, 0.8, p => drawStandB(p, { ...sniffPose(0), head: { view: 'side', dx: 6, dy: 14, rot: 0.2 }, pack: true }), 412, 590, true);
  bigTorii(c);
  vignette(c, W, H, '90,60,60', 0.4, 1.0);
}

// ---- 8. The Li River, Guilin: karst peaks fading into mist, a bamboo raft, cormorants ----
function karstRow(c, base, col, seed, n, hMin, hMax, mist) {
  const r = rng(seed); let x = -60;
  while (x < 960) {
    const w = 50 + r() * 60, h = hMin + r() * (hMax - hMin), cx = x + w / 2, lean = (r() - 0.5) * 0.25, pts = [];
    // steep sides, a narrow rounded top: half-width shrinks fast near the summit
    for (let i = 0; i <= 20; i++) { const t = i / 20, hw = w / 2 * Math.sqrt(1 - t ** 3.2) * (1 - 0.3 * t); pts.push([cx - hw + lean * h * t, base - h * t]); }
    for (let i = 20; i >= 0; i--) { const t = i / 20, hw = w / 2 * Math.sqrt(1 - t ** 3.2) * (1 - 0.3 * t); pts.push([cx + hw + lean * h * t, base - h * t]); }
    pts.push([cx + w / 2, base + 40], [cx - w / 2, base + 40]);
    const kp = tornPiece(c, pts, col, { amp: 1.8, seed: seed + Math.round(x), rimCol: shade(col, 1.25), rimA: 0.6, shadow: 0.12 });
    clipped(c, kp, () => { piece(c, poly(pts.map(([px, py]) => [px + w * 0.32, py + 6])), shade(col, 0.88), { mul: 0.3 }); for (let k = 0; k < 5; k++) piece(c, ell(cx + (r() - 0.5) * w * 0.7, base - r() * h * 0.8, 6 + r() * 6, 3 + r() * 3), shade(col, 0.8), { mul: 0.3 }); });
    x += w * (1.0 + r() * 1.1);
  }
  if (mist) { c.save(); c.globalAlpha = mist; strip(c, -20, 920, xx => base - 14 + 6 * Math.sin(xx / 70), 700, '#f4f6f2', { seed: seed + 3, rim: 0, shadow: 0, amp: 3 }); c.restore(); }
}
function pcGuilin(c, W, H) {
  skyBands(c, W, ['#cfe0dc', '#dbe8e2', '#e8efe6', '#f6f2e4'], 60, 200, 800);
  glow(c, 640, 150, 160, '255,246,220', 0.5);
  karstRow(c, 236, '#c3d6d2', 800, 0, 60, 150, 0.5);
  karstRow(c, 270, '#a3c3bc', 801, 0, 90, 200, 0.5);
  karstRow(c, 304, '#7fab9c', 802, 0, 110, 230, 0.45);
  karstRow(c, 336, '#5a8f78', 803, 0, 120, 260, 0.3);
  // the river, with soft reflections
  const river = rectP(-20, 336, W + 40, 300); pp(c, river, '#a9cfc4', 0);
  clipped(c, river, () => { c.save(); c.globalAlpha = 0.25; c.translate(0, 672); c.scale(1, -1); karstRow(c, 336, '#5a8f78', 803, 0, 120, 260, 0); c.restore(); const r = rng(804); for (let k = 0; k < 30; k++) piece(c, rectP(r() * W, 340 + r() * 220, 30 + r() * 60, 2), '#d6ece4', { mul: 0.2 }); });
  strip(c, -20, W + 20, x => 336 + 1.2 * fbm1(x / 60, 3), H, '#7fae98', { seed: 805, rim: 0, shadow: 0, amp: 1 });
}
function cormorant(c, x, y, s, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  pp(c, ell(0, -18, 9, 16, 0.2), '#2f3438', 0.2); pp(c, limb([2, -30], [8, -46], 5, 4), '#2f3438', 0.1); pp(c, circ(9, -48, 5), '#2f3438', 0.1);
  pp(c, poly([[13, -49], [24, -46], [13, -46]]), '#e8b04a', 0.05); c.fillStyle = '#9fd0e0'; c.beginPath(); c.arc(10, -49, 1.2, 0, TAU); c.fill();
  c.restore();
}
function pcGuilinFront(c, W, H, res) {
  pcGuilin(c, W, H);
  const y0 = 510;
  for (let i = 0; i < 7; i++) {                                                                       // bamboo raft: separate poles
    const a = [250 + i * 4, y0 + i * 9], b = [700 + i * 4, y0 - 20 + i * 9];
    pp(c, slab(a, b, 9), i % 2 ? '#c2c070' : '#a8ac5e', 0.2); piece(c, slab([a[0], a[1] - 2], [b[0], b[1] - 2], 2), '#dcdc94', { mul: 0.3 });
    for (const u of [0.25, 0.5, 0.75]) { const [x, y] = mix(a, b, u); piece(c, rectP(x - 1, y - 4.5, 2, 9), '#7f8446', { mul: 0.4 }); }
  }
  for (const u of [0.12, 0.88]) { const [x, y] = mix([254, y0 + 26], [704, y0 + 6], u); pp(c, slab([x, y - 30], [x + 2, y + 34], 5), '#8a6a3a', 0.15); }   // cross ties
  pp(c, slab([670, 500], [690, 330], 3), '#7a5a3a', 0.2); pp(c, slab([690, 332], [740, 352], 2), '#7a5a3a', 0.05);
  glow(c, 742, 370, 40, '255,210,140', 0.6); pp(c, ell(742, 372, 9, 12), '#e2574a', 0.15); pp(c, rectP(738, 358, 8, 4), '#2f2a2e', 0);   // lantern
  cormorant(c, 300, 500, 1.6, true); cormorant(c, 640, 488, 1.5, false);
  pcParker(c, res, BOX_STAND, 0.8, p => drawStandB(p, { ...STAND0, expr: 'pant', pack: true, wag: 0.18 }), 500, 506);
  // phoenix-tail bamboo leaning over the banks
  const bamboo = (x, y, dir, seed) => { const r = rng(seed); for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + dir * (0.15 + k * 0.12), L = 120 + r() * 90, tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L; pp(c, slab([x + k * 2 * dir, y], [tx, ty], 3), '#6f9a4a', 0.1); for (let j = 0; j < 10; j++) { const u = 0.35 + j * 0.07; leaf(c, lerp(x, tx, u), lerp(y, ty, u), 40, 6, a + dir * (0.7 + r() * 0.8) * (j % 2 ? 1 : -0.6), r() < 0.5 ? '#4f8a52' : '#6fae5a'); } } };
  bamboo(30, 600, 1, 830); bamboo(880, 600, -1, 840);
  strip(c, -20, W + 20, x => 548 + 3 * Math.sin(x / 50), H, '#a9cfc4', { seed: 820, rimCol: '#e2f2ec', amp: 1.5, shadow: 0.12 });
  vignette(c, W, H, '150,170,160', 0.45, 1.05);
}

// ---- 9. A Swiss alpine meadow: snowy peaks, a stone viaduct with a little red train, a chalet, a cow ----
function chalet(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-60, -70, 120, 70), '#8a5a3a', 0.3); clipped(c, rectP(-60, -70, 120, 70), () => { for (let k = 0; k < 7; k++) piece(c, rectP(-60, -70 + k * 10, 120, 2), '#6e4228', { mul: 0.4 }); });
  pp(c, rectP(-60, -16, 120, 16), '#e6ddd0', 0.1);
  for (const wx of [-36, 24]) { pp(c, rectP(wx - 12, -54, 24, 22), '#fff6e6', 0.15); pp(c, rectP(wx - 9, -51, 18, 16), '#6e8aa0', 0); pp(c, rectP(wx - 14, -32, 28, 6), '#7a4a2a', 0.1); for (let k = 0; k < 4; k++) pp(c, circ(wx - 10 + k * 7, -34, 4), '#e2463c', 0.1); }
  const roof = poly([[-80, -66], [0, -118], [80, -66], [70, -60], [0, -104], [-70, -60]]); pp(c, roof, '#5a3a2a', 0.3);
  pp(c, poly([[-70, -60], [0, -104], [70, -60]]), '#8a5a3a', 0.1); pp(c, circ(0, -80, 7), '#fff6e6', 0.05);
  c.restore();
}
function cow(c, x, y, s, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  for (const lx of [-22, -12, 14, 24]) pp(c, rectP(lx - 3, -18, 6, 18), '#f3ede4', 0.1);
  const body = ell(0, -26, 32, 16); pp(c, body, '#fbf6ee', 0.25); clipped(c, body, () => { piece(c, ell(-12, -30, 12, 9), '#8a5a3a', { mul: 0.4 }); piece(c, ell(14, -20, 10, 7), '#8a5a3a', { mul: 0.4 }); });
  pp(c, ell(36, -34, 11, 9, 0.3), '#fbf6ee', 0.15); pp(c, ell(42, -30, 6, 5), '#f3b6b0', 0.05); pp(c, poly([[30, -42], [26, -50], [34, -44]]), '#e6dcc8', 0.05);
  pp(c, ell(28, -40, 6, 3, -0.6), '#8a5a3a', 0.05); c.fillStyle = PK.eye; c.beginPath(); c.arc(36, -38, 1.4, 0, TAU); c.fill();
  pp(c, limb([30, -26], [30, -18], 3, 3), '#d9483b', 0); drawSouvenir(c, 'swiss', 0.32); c.restore();
}
function pcSwiss(c, W, H) {
  skyBands(c, W, ['#5fb4ec', '#76c0ee', '#94cdef', '#b6dcf0', '#d6ecf2'], 50, 200, 900);
  // snowy peaks, a Matterhorn-like horn on the right
  const peak = (pts, seed, col = '#8a96b4') => { const p = tornPiece(c, pts, col, { amp: 2, seed, rimCol: '#d8e0f0', shadow: 0.15 }); clipped(c, p, () => { const top = Math.min(...pts.map(q => q[1])); piece(c, rectP(-20, top - 10, 960, 60), '#fbfbff', { mul: 0.2 }); piece(c, poly(pts.map(([x, y]) => [x + 30, y + 10])), '#6e7a9a', { mul: 0.3 }); }); };
  peak([[-20, 300], [80, 180], [150, 150], [230, 210], [300, 300]], 901);
  peak([[200, 300], [330, 170], [420, 200], [520, 300]], 902);
  peak([[540, 300], [660, 150], [700, 70], [730, 90], [780, 190], [900, 300]], 903, '#7d88a8');
  strip(c, -20, W + 20, x => 290 - 26 * Math.max(0, Math.sin(x / 140 + 1)) - 4 * fbm1(x / 40, 2), H, '#6fae5a', { seed: 904, rimCol: '#b9de9a', shadow: 0.15 });
  const rp = rng(905); for (let k = 0; k < 18; k++) { const x = rp() * W; pine(c, x, 296 - 26 * Math.max(0, Math.sin(x / 140 + 1)) + 8, 22 + rp() * 14, '#3f6f4a', 910 + k); }
  // stone viaduct with arches, and the red train on top
  const vy = 352; pp(c, rectP(-20, vy, W + 40, 14), '#b8b2a8', 0.25);
  for (let i = 0; i < 9; i++) { const x = i * 110 - 10; pp(c, poly([[x, vy + 14], [x + 22, vy + 14], [x + 28, 460], [x - 6, 460]]), '#a8a29a', 0.2); }
  clipped(c, rectP(-20, vy + 14, W + 40, 100), () => { for (let i = 0; i < 9; i++) { const x = i * 110 + 12; const a = new Path2D(); a.moveTo(x, 470); a.lineTo(x, vy + 50); a.quadraticCurveTo(x + 44, vy + 4, x + 88, vy + 50); a.lineTo(x + 88, 470); a.closePath(); piece(c, a, '#6fae5a', { mul: 0.5 }); } });
  const car = (x, len, front) => {
    pp(c, rectP(x, vy - 34, len, 30), '#d9332e', 0.25); pp(c, rectP(x, vy - 38, len, 6), '#b22a26', 0.1); pp(c, rectP(x, vy - 10, len, 4), '#f6e6c8', 0);
    for (let k = 0; k < Math.floor(len / 22); k++) pp(c, rectP(x + 6 + k * 22, vy - 30, 14, 12), '#fff6e6', 0.05);
    for (const wx of [x + 10, x + len - 10]) pp(c, circ(wx, vy - 2, 5), '#3a3a40', 0.1);
    if (front) { pp(c, rectP(x + len - 4, vy - 40, 4, 6), '#3a3a40', 0); }
  };
  car(330, 100, false); car(436, 100, false); car(542, 80, true);
  strip(c, -20, W + 20, x => 430 + 10 * Math.sin(x / 160) + 3 * fbm1(x / 50, 3), H, '#86c464', { seed: 906, rimCol: '#cfe8b0', shadow: 0.2 });
  strip(c, -20, W + 20, x => 486 + 6 * fbm1(x / 90, 4), H, '#7dba5a', { seed: 907, rimCol: '#c3e3a3', shadow: 0.2 });
  const rf = rng(908); for (let k = 0; k < 40; k++) flower(c, rf() * W, 470 + rf() * 120, 4 + rf() * 3, ['#fff7ee', '#f8d36a', '#c8a6df', '#f58cbf', '#62a0c6'][k % 5], 920 + k, false);
}
function pcSwissFront(c, W, H, res) {
  pcSwiss(c, W, H);
  chalet(c, 140, 520, 1.1);
  cow(c, 760, 560, 1.4, true);
  // sitting in the meadow facing you, waving hello
  const r = rng(960); for (let k = 0; k < 8; k++) pp(c, ell(360 + r() * 200, 420 + r() * 120, 3.5, 2.2, r() * 3), ['#fff7ee', '#f8d36a', '#f58cbf', '#c8a6df'][k % 4], 0.08);   // a few petals in the air
  pcParker(c, res, BOX_WAVE, 0.95, p => drawWaveB(p, 1, { pack: true }), 450, 580);
  vignette(c, W, H, '150,170,190', 0.45, 1.05);
}

// ---- 10. ★ Furano, Hokkaido: rainbow stripes of flowers on rolling hills, lavender, the Tokachi range ----
function flowerBand(c, f0, f1, col, colL, seed) {      // a stripe of flowers between two hill curves
  const pts = []; for (let x = -20; x <= 920; x += 20) pts.push([x, f0(x)]); for (let x = 920; x >= -20; x -= 20) pts.push([x, f1(x)]);
  const p = tornPiece(c, pts, col, { amp: 1.5, seed, rimCol: colL, rimA: 0.8, shadow: 0.15 });
  clipped(c, p, () => { const r = rng(seed + 1); for (let k = 0; k < 120; k++) { const x = r() * 940 - 20, y = lerp(f0(x), f1(x), r()); piece(c, circ(x, y, 1.6 + r() * 2), r() < 0.5 ? colL : shade(col, 0.85), { mul: 0.3 }); } });
}
function lavenderSprig(c, x, y, h, a, seed) {
  const r = rng(seed), tx = x + Math.sin(a) * h, ty = y - Math.cos(a) * h;
  pp(c, slab([x, y], [tx, ty], 2), '#6d9a5a', 0.1);
  for (let k = 0; k < 8; k++) { const u = 0.45 + k * 0.07; pp(c, ell(lerp(x, tx, u) + (k % 2 ? 3 : -3), lerp(y, ty, u), 3.4, 4.6, a), r() < 0.5 ? '#8f6cc8' : '#a585d8', 0.08); }
}
function pcFurano(c, W, H) {
  skyBands(c, W, ['#5fb2ea', '#78c0ee', '#98cff0', '#bcdff2', '#dceef2'], 50, 190, 1000);
  [[620, 90, 70, 16], [240, 60, 50, 12], [800, 150, 50, 12]].forEach(([x, y, w, h], i) => { tornPiece(c, ellipsePts(x, y, w, h, 30), '#ffffff', { amp: 2.5, seed: 1010 + i, rimCol: '#fff', shadow: 0.08, mul: 0.5 }); tornPiece(c, ellipsePts(x - w * 0.3, y - h * 0.7, w * 0.45, h * 0.9, 24), '#ffffff', { amp: 2, seed: 1020 + i, rim: 0, shadow: 0.06, mul: 0.5 }); });
  // the Tokachi range, snow on top
  const mt = tornPiece(c, [[-20, 260], [80, 214], [170, 196], [260, 226], [360, 188], [470, 210], [560, 180], [680, 216], [780, 198], [920, 230], [920, 300], [-20, 300]], '#7d8fb8', { amp: 2.5, seed: 1030, rimCol: '#d6deef', shadow: 0.12 });
  clipped(c, mt, () => piece(c, rectP(-20, 170, 960, 34), '#f4f6ff', { mul: 0.2 }));
  strip(c, -20, W + 20, x => 262 - 16 * Math.sin(x / 150 + 1), H, '#8ab86a', { seed: 1031, rimCol: '#cfe6b0', shadow: 0.12 });
  // a lone tree and a red-roofed barn on the far hill
  pp(c, slab([700, 250], [702, 222], 4), '#6a4a3a', 0.1); tornPiece(c, ellipsePts(702, 212, 18, 16, 24), '#3f7a4a', { amp: 1.5, seed: 1032, rim: 0, shadow: 0.15 });
  pp(c, rectP(160, 246, 40, 22), '#f6efe0', 0.2); pp(c, poly([[154, 248], [180, 228], [206, 248]]), '#d9483b', 0.2);
  // rainbow fields, far to near
  const hill = (base, amp, ph) => x => base - amp * Math.sin(x / 210 + ph) - amp * 0.4 * Math.sin(x / 90 + ph * 2);
  const bands = [['#e2463c', '#f5806a'], ['#f7c234', '#fbe08a'], ['#ffffff', '#fdf3f6'], ['#f39a4a', '#fbc58a'], ['#f58cbf', '#fbc6dc'], ['#8f6cc8', '#b9a0e6']];
  let prev = hill(282, 10, 0.5);
  bands.forEach(([col, colL], i) => { const next = hill(300 + i * 26, 12 + i * 2, 0.5 + i * 0.15); flowerBand(c, prev, next, col, colL, 1040 + i * 3); prev = next; });
  // the near lavender field: rows running toward us
  const lav = hill(452, 8, 1.4); const p = tornPiece(c, [[-20, 600], ...[...Array(48)].map((_, i) => [i * 20 - 20, lav(i * 20 - 20)]), [920, 600]], '#7d5fb8', { amp: 1.5, seed: 1060, rimCol: '#b9a0e6', shadow: 0.2 });
  clipped(c, p, () => { for (let k = -12; k < 13; k++) { const x0 = 450 + k * 26, x1 = 450 + k * 120; piece(c, poly([[x0, 450], [x0 + 6, 450], [x1 + 40, 620], [x1 - 10, 620]]), k % 2 ? '#9a7ad6' : '#6e52a8', { mul: 0.4 }); } });
}
function pcFuranoFront(c, W, H, res) {
  pcFurano(c, W, H);
  pcParker(c, res, BOX_BELLY, 0.8, p => drawBellyB(p, 0), 440, 560);
  // a lavender soft-serve, stuck in the ground
  c.save(); c.translate(640, 560); c.rotate(0.15);
  pp(c, poly([[-12, -40], [12, -40], [0, 0]]), '#e6b36a', 0.2); clipped(c, poly([[-12, -40], [12, -40], [0, 0]]), () => { for (let k = -3; k < 4; k++) piece(c, slab([k * 6 - 10, -40], [k * 6 + 10, -10], 1.2), '#c99446', { mul: 0.4 }); });
  pp(c, union(ell(0, -46, 15, 9), ell(0, -58, 11, 8), ell(1, -68, 7, 6)), '#c7b0ec', 0.2); c.restore();
  const r = rng(1070); for (let k = 0; k < 14; k++) lavenderSprig(c, r() * W, 600, 60 + r() * 50, (r() - 0.5) * 0.5, 1080 + k);
  // a butterfly
  pp(c, union(ell(298, 400, 9, 6, -0.5), ell(310, 400, 9, 6, 0.5)), '#f7d04a', 0.15); pp(c, slab([304, 394], [304, 406], 2), '#5a4a3a', 0);
  vignette(c, W, H, '160,150,200', 0.45, 1.05);
}

// ---- 11. ★ Mingsha dunes and Crescent Lake, Dunhuang: golden ridges, a moon-shaped spring, a pavilion, camels ----
// a sand dune with a curved knife-edge crest: sunlit on the left, shadow on the right of the ridge
function dune(c, x0, xp, yp, x1, yb, light, dark, seed) {
  const body = new Path2D(); body.moveTo(x0, yb); body.quadraticCurveTo(lerp(x0, xp, 0.55), yp + (yb - yp) * 0.08, xp, yp);
  body.quadraticCurveTo(lerp(xp, x1, 0.4), yp + (yb - yp) * 0.1, x1, yb); body.lineTo(x1, yb + 400); body.lineTo(x0, yb + 400); body.closePath();
  castShadow(c, body, 5, 2, 5, 0.18);
  c.save(); c.fillStyle = '#fbe2b0'; c.translate(0, -2.2); c.globalAlpha = 0.9; c.fill(body); c.restore();     // pale rim along the crest
  piece(c, body, light, { mul: 0.6, scr: 0.25 });
  const rx = lerp(xp, x1, 0.12), sh = new Path2D(); sh.moveTo(xp, yp); sh.quadraticCurveTo(lerp(xp, x1, 0.4), yp + (yb - yp) * 0.1, x1, yb); sh.lineTo(x1, yb + 400); sh.lineTo(rx, yb + 400);
  sh.bezierCurveTo(xp - 50, yb + 60, xp + 30, yp + (yb - yp) * 0.5, xp, yp); sh.closePath();
  clipped(c, body, () => { piece(c, sh, dark, { mul: 0.5, scr: 0.1 }); const r = rng(seed); for (let k = 0; k < 8; k++) { const y = lerp(yp, yb + 40, (k + 1) / 9), x = lerp(x0, xp, 0.3 + r() * 0.5); piece(c, slab([x - 40, y], [x + 40, y + 6], 1.4), shade(light, 0.92), { mul: 0.2 }); } });
}
function pavilion(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-46, -10, 92, 10), '#d8c6a0', 0.25);
  for (const px of [-34, -12, 12, 34]) pp(c, rectP(px - 3, -46, 6, 36), '#c0392e', 0.15);
  for (const [y, w, hh] of [[-46, 64, 18], [-80, 44, 16]]) {
    const roof = new Path2D(); roof.moveTo(-w - 12, y + 2); roof.quadraticCurveTo(-w, y - 2, -w + 10, y - hh * 0.6); roof.lineTo(w - 10, y - hh * 0.6); roof.quadraticCurveTo(w, y - 2, w + 12, y + 2); roof.quadraticCurveTo(w, y - 4, w - 8, y - 2); roof.lineTo(-w + 8, y - 2); roof.quadraticCurveTo(-w, y - 4, -w - 12, y + 2); roof.closePath();
    pp(c, poly([[-w + 10, y - hh * 0.6], [w - 10, y - hh * 0.6], [w * 0.4, y - hh], [-w * 0.4, y - hh]]), '#3f5a5a', 0.15); pp(c, roof, '#2f4646', 0.2);
    if (y < -60) pp(c, rectP(-26, y + 2, 52, 30), '#e6d6b0', 0.1);
  }
  pp(c, poly([[0, -104], [-3, -96], [3, -96]]), ARCH.gold, 0.1);
  c.restore();
}
function camel(c, x, y, s, col = '#5a3a3a') {
  const p = new Path2D(); p.moveTo(x - 20 * s, y); p.lineTo(x - 18 * s, y - 14 * s); p.quadraticCurveTo(x - 14 * s, y - 26 * s, x - 6 * s, y - 18 * s); p.quadraticCurveTo(x, y - 30 * s, x + 8 * s, y - 18 * s); p.lineTo(x + 14 * s, y - 20 * s); p.lineTo(x + 20 * s, y - 30 * s); p.lineTo(x + 25 * s, y - 28 * s); p.lineTo(x + 18 * s, y - 14 * s); p.lineTo(x + 14 * s, y); p.lineTo(x + 11 * s, y); p.lineTo(x + 10 * s, y - 10 * s); p.lineTo(x - 12 * s, y - 10 * s); p.lineTo(x - 14 * s, y); p.closePath();
  piece(c, p, col, { mul: 0.4 });
}
function pcDunhuang(c, W, H) {
  skyBands(c, W, ['#4fa0e0', '#6cb4e8', '#90c8ee', '#bcdcee', '#f2e4c8'], 40, 150, 1100);
  glow(c, 760, 70, 140, '255,246,210', 0.6);
  // towering dunes, far to near
  dune(c, -120, 120, 150, 420, 340, '#e8b066', '#c08046', 1101);
  dune(c, 300, 600, 110, 1000, 340, '#eeb86c', '#c88a4c', 1102);
  for (let i = 0; i < 5; i++) camel(c, 470 + i * 24, 196 + i * 13, 0.7);                       // a caravan walking down the crest
  dune(c, -60, 160, 260, 440, 380, '#f0c078', '#cf9052', 1103);
  // the valley: the crescent spring, its green banks, the pavilion
  strip(c, -20, W + 20, x => 366 + 3 * fbm1(x / 90, 2), H, '#e8c084', { seed: 1104, rimCol: '#fbe6bc', shadow: 0.12 });
  for (const [x, y, r] of [[500, 360, 24], [540, 354, 20], [700, 358, 24], [742, 352, 19]]) tornPiece(c, ellipsePts(x, y, r, r * 0.9, 24), '#5f9a52', { amp: 2, seed: 1110 + x, rimCol: '#a6d08a', shadow: 0.15 });
  pavilion(c, 620, 370, 0.9);
  // Crescent Lake: the moon shape = an ellipse with a bigger one bitten out of its upper side
  const moon = new Path2D(); moon.ellipse(620, 404, 170, 34, 0, 0, TAU); const cut = new Path2D(); cut.rect(400, 340, 440, 120); cut.ellipse(650, 390, 150, 26, 0, 0, TAU);
  c.save(); c.clip(moon); c.clip(cut, 'evenodd'); castShadow(c, rectP(400, 340, 440, 120), 2, 0, 2, 0.15); piece(c, rectP(400, 340, 440, 120), '#4fb4ac', { mul: 0.4, scr: 0.2 }); piece(c, rectP(440, 414, 360, 3), '#bfeee6', { mul: 0.2 }); c.restore();
  // the near dune Parker runs down
  dune(c, -200, 170, 420, 1100, 600, '#f5cc86', '#dba660', 1120);
  const rp = rng(1121); for (let k = 0; k < 16; k++) { const x = 380 + rp() * 520, y = 470 + rp() * 120; piece(c, slab([x - 30, y], [x + 30, y + 4], 0.9), '#e6b06a', { mul: 0.2 }); }   // wind ripples
}
function pcDunhuangFront(c, W, H, res) {
  pcDunhuang(c, W, H);
  for (let i = 0; i < 8; i++) { const x = 170 + i * 30, y = 432 + i * 12 + (i % 2) * 6; pp(c, ell(x, y, 5, 2.4, 0.3), '#d39a56', 0); }   // his paw prints, leading to the spot
  const hx = 480, hy = 548;
  // sand flying out to both sides in big arcs: pale and dark bits so they read against the dune
  const r = rng(1140), spray = (side, n) => { for (let k = 0; k < n; k++) { const u = (k + r() * 0.6) / n, x = hx + side * (70 + u * 190), y = hy - 120 - Math.sin(u * Math.PI) * 110 + u * 120 + (r() - 0.5) * 22, sz = 3.5 + r() * 5 * (1 - u * 0.4); pp(c, poly([[x - sz, y], [x - sz * 0.2, y - sz * 0.9], [x + sz, y - sz * 0.2], [x + sz * 0.3, y + sz * 0.8]]), r() < 0.5 ? '#fff0cc' : '#b8783e', 0.18); } };
  spray(-1, 22); spray(1, 22);
  for (const side of [-1, 1]) pp(c, ell(hx + side * 70, hy + 22, 30, 9), '#f6d494', 0.15);                  // mounds of thrown sand
  pcParker(c, res, BOX_DIG, 1.0, p => drawDigB(p, 1, { pack: true }), hx, hy);
  // the hole, right under his nose
  pp(c, ell(hx, hy + 30, 44, 12), '#d9a05a', 0.12); pp(c, ell(hx, hy + 31, 34, 8), '#8a5a2e', 0);
  vignette(c, W, H, '190,150,110', 0.45, 1.05);
}

// ---- 12. ★ Lake Tekapo: the Milky Way, the little stone church, lupins ----
function pcTekapo(c, W, H) {
  skyBands(c, W, ['#0f1638', '#141d48', '#1c2858', '#26346a', '#33447a'], 60, 300, 1200);
  // the Milky Way: a soft diagonal band of light and star dust
  c.save(); c.globalCompositeOperation = 'screen';
  for (let k = 0; k < 14; k++) { const u = k / 13, x = lerp(120, 820, u), y = lerp(60, 330, u) - 60 * Math.sin(u * Math.PI); glow(c, x, y, 110, k % 3 ? '170,170,230' : '230,200,230', 0.2); }
  c.restore();
  const r = rng(1201); for (let k = 0; k < 260; k++) { const u = r(), band = r() < 0.55, x = band ? lerp(120, 820, u) + (r() - 0.5) * 160 : r() * W, y = band ? lerp(60, 330, u) - 60 * Math.sin(u * Math.PI) + (r() - 0.5) * 120 : r() * 340; c.fillStyle = `rgba(255,248,226,${0.3 + r() * 0.6})`; c.beginPath(); c.arc(x, y, 0.5 + r() * 1.2, 0, TAU); c.fill(); }
  for (const [x, y, s] of [[160, 80, 5], [700, 60, 4], [520, 160, 3.5], [840, 220, 4]]) { glow(c, x, y, s * 5, '255,240,200', 0.4); piece(c, poly([[x, y - s * 1.6], [x + s * 0.35, y - s * 0.35], [x + s * 1.6, y], [x + s * 0.35, y + s * 0.35], [x, y + s * 1.6], [x - s * 0.35, y + s * 0.35], [x - s * 1.6, y], [x - s * 0.35, y - s * 0.35]]), '#fff3c8', { mul: 0.3 }); }
  // a shooting star
  c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(300, 120, 420, 70); g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(1, 'rgba(255,240,210,0.9)'); c.strokeStyle = g; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(300, 120); c.lineTo(420, 70); c.stroke(); c.restore();
  // mountains, the lake with starry reflections
  tornPiece(c, [[-20, 360], [90, 300], [170, 318], [280, 280], [380, 320], [500, 290], [620, 326], [740, 296], [920, 340], [920, 380], [-20, 380]], '#1d2448', { amp: 2, seed: 1210, rimCol: '#4a5a8a', rimA: 0.7, shadow: 0.2 });
  const lake = rectP(-20, 362, W + 40, 120); pp(c, lake, '#24607a', 0);
  clipped(c, lake, () => { const rl = rng(1211); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(255,248,226,${0.2 + rl() * 0.4})`; c.fillRect(rl() * W, 366 + rl() * 100, 1.5 + rl() * 3, 1); } glow(c, 450, 420, 200, '120,200,210', 0.25); });
  // the Church of the Good Shepherd: a small stone church on the shore
  const cx = 610, by = 404;
  pp(c, rectP(cx - 46, by - 46, 92, 46), '#8a8070', 0.3);
  clipped(c, rectP(cx - 46, by - 46, 92, 46), () => { const rs = rng(1212); for (let k = 0; k < 30; k++) piece(c, ell(cx - 46 + rs() * 92, by - 46 + rs() * 46, 5 + rs() * 4, 3 + rs() * 2), rs() < 0.5 ? '#a09684' : '#746a5c', { mul: 0.4 }); });
  pp(c, poly([[cx - 54, by - 44], [cx, by - 96], [cx + 54, by - 44]]), '#4a4652', 0.3);
  pp(c, rectP(cx - 10, by - 30, 20, 30), '#3a2a24', 0.1); glow(c, cx, by - 16, 30, '255,206,130', 0.6); pp(c, rectP(cx - 6, by - 26, 12, 22), '#ffd88a', 0);
  pp(c, slab([cx, by - 96], [cx, by - 118], 2.5), '#8a8070', 0.1); pp(c, slab([cx - 7, by - 110], [cx + 7, by - 110], 2.5), '#8a8070', 0.1);
  // grassy shore
  strip(c, -20, W + 20, x => 446 + 6 * fbm1(x / 80, 4), H, '#2f4a3a', { seed: 1213, rimCol: '#4f6a5a', shadow: 0.2 });
}
function lupin(c, x, y, h, col, seed) {
  const r = rng(seed); pp(c, slab([x, y], [x, y - h], 3), '#3f5a3a', 0.1);
  for (let k = 0; k < 4; k++) leaf(c, x, y - 6, 18, 4, -Math.PI / 2 + (k - 1.5) * 0.7, '#4a6a48');
  for (let k = 0; k < 12; k++) { const u = k / 12, w = 8 * (1 - u * 0.6); pp(c, ell(x + (k % 2 ? w * 0.5 : -w * 0.5), y - h * 0.4 - u * h * 0.6, w * 0.6, 3.4), k % 3 ? col : shade(col, 1.25), 0.08); }
}
function pcTekapoFront(c, W, H, res) {
  pcTekapo(c, W, H);
  const r = rng(1220), cols = ['#9a6cd0', '#e86aa6', '#6a86d8', '#f2a8c8'];
  for (let k = 0; k < 9; k++) lupin(c, 20 + k * 30 + r() * 10, 600, 90 + r() * 60, cols[k % 4], 1230 + k);
  for (let k = 0; k < 7; k++) lupin(c, 690 + k * 32 + r() * 10, 600, 80 + r() * 60, cols[(k + 2) % 4], 1250 + k);
  c.save(); c.translate(296, 562); backpack(c, 0, -14, 0.1); c.restore();                        // his pillow, under his chin
  pcParker(c, res, BOX_LIE, 0.8, p => drawLieB(p, 'sleepy', { breath: 1.2 }), 400, 566, true);
  for (const [x, y, s] of [[318, 470, 1.4], [300, 440, 1.1]]) { c.save(); c.translate(x, y); c.scale(s, s); drawZ(c, 1); c.restore(); }
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 400, 540, 140, '120,140,220', 0.25); c.restore();
  vignette(c, W, H, '40,40,80', 0.45, 1.0);
}

// ================= FESTIVAL CARDS =================
// ---- Loy Krathong: Sukhothai Historical Park at night, krathongs on the pond, a full moon ----
function krathong(c, x, y, s, seed) {
  const r = rng(seed);
  glow(c, x, y + 4 * s, 80 * s, '255,180,100', 0.6);                                            // warm light on the water
  piece(c, rectP(x - 3 * s, y + 6 * s, 6 * s, 26 * s), 'rgba(255,214,140,0.35)', { mul: 0, scr: 0 });   // its reflection
  pp(c, ell(x, y, 26 * s, 8 * s), '#4f7a44', 0.2);                                               // banana-trunk raft
  const petals = new Path2D();                                                                    // folded banana-leaf petals, lotus style
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, px = x + Math.cos(a) * 22 * s; petals.addPath(poly([[px - 5 * s, y - 2 * s], [px + Math.cos(a) * 3 * s, y - 16 * s - Math.abs(Math.sin(a)) * 3 * s], [px + 5 * s, y - 2 * s]])); }
  pp(c, petals, '#7fae5a', 0.15);
  for (let k = 0; k < 6; k++) pp(c, circ(x + (r() - 0.5) * 30 * s, y - 8 * s - r() * 6 * s, (3 + r() * 2) * s), ['#f39a2a', '#f6c234', '#f58cbf', '#fff3e6'][k % 4], 0.08);   // marigolds and orchids
  pp(c, rectP(x - 2.5 * s, y - 30 * s, 5 * s, 18 * s), '#fff6e6', 0.1);                           // candle
  for (const dx of [-7, 7]) { pp(c, slab([x + dx * s, y - 10 * s], [x + dx * 1.3 * s, y - 34 * s], 1.4 * s), '#8a4a3a', 0); glow(c, x + dx * 1.3 * s, y - 34 * s, 4 * s, '255,120,80', 0.8); }   // incense
  glow(c, x, y - 36 * s, 40 * s, '255,214,140', 0.95);
  pp(c, ell(x, y - 36 * s, 3 * s, 6 * s), '#ffd36a', 0); pp(c, ell(x, y - 35 * s, 1.5 * s, 3 * s), '#fff6d6', 0);
}
function lotusChedi(c, x, by, s, col, lit) {                                                       // the Sukhothai lotus-bud chedi
  c.save(); c.translate(x, by); c.scale(s, s);
  for (const [w, y, h] of [[120, -26, 26], [96, -46, 20], [76, -62, 16]]) { pp(c, rectP(-w / 2, y, w, h), col, 0.25); piece(c, rectP(-w / 2, y + h - 5, w, 5), lit, { mul: 0.4 }); }
  pp(c, rectP(-26, -130, 52, 68), col, 0.2); piece(c, rectP(-26, -72, 52, 10), lit, { mul: 0.4 });
  for (const [w, y] of [[64, -136], [56, -144], [48, -150]]) pp(c, rectP(-w / 2, y, w, 7), col, 0.12);
  const bud = new Path2D(); bud.moveTo(-24, -150); bud.bezierCurveTo(-30, -186, -12, -214, 0, -234); bud.bezierCurveTo(12, -214, 30, -186, 24, -150); bud.closePath();
  pp(c, bud, col, 0.22); clipped(c, bud, () => { piece(c, ell(14, -180, 14, 40), shade(col, 0.8), { mul: 0.3 }); for (let k = 0; k < 3; k++) piece(c, rectP(-30, -160 - k * 18, 60, 3), shade(col, 0.82), { mul: 0.3 }); });
  pp(c, slab([0, -232], [0, -270], 3.5), col, 0.1);
  c.restore();
}
function prang(c, x, by, s, col) {                                                                  // a smaller corn-cob tower
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-34, -24, 68, 24), col, 0.22); pp(c, rectP(-24, -74, 48, 50), col, 0.2); pp(c, rectP(-8, -64, 16, 40), '#2a2238', 0);
  const cob = new Path2D(); cob.moveTo(-24, -74); cob.bezierCurveTo(-26, -120, -8, -140, 0, -150); cob.bezierCurveTo(8, -140, 26, -120, 24, -74); cob.closePath();
  pp(c, cob, col, 0.2); clipped(c, cob, () => { for (let k = 0; k < 5; k++) piece(c, rectP(-30, -84 - k * 13, 60, 3), shade(col, 0.82), { mul: 0.3 }); });
  c.restore();
}
function pcLoyKrathong(c, W, H) {
  skyBands(c, W, ['#0d1536', '#121c46', '#192757', '#213266', '#2b3e74'], 50, 250, 1300);
  const rs = rng(1301); for (let k = 0; k < 110; k++) { c.fillStyle = `rgba(255,248,226,${0.25 + rs() * 0.5})`; c.beginPath(); c.arc(rs() * W, rs() * 260, 0.5 + rs() * 1.1, 0, TAU); c.fill(); }
  // the full moon
  glow(c, 700, 108, 260, '255,236,190', 0.45);
  tornPiece(c, ellipsePts(700, 108, 50, 50, 60), '#fff1c8', { amp: 1.2, seed: 1302, shadow: 0, rimCol: '#fffbe8' });
  c.save(); c.globalAlpha = 0.18; for (const [dx, dy, r] of [[-14, -10, 12], [12, 8, 9], [-4, 18, 7], [18, -16, 6]]) piece(c, circ(700 + dx, 108 + dy, r), '#d8c08a', { mul: 0.3 }); c.restore();
  [[170, 130, 0.7], [250, 70, 0.55], [460, 50, 0.6], [560, 150, 0.5], [860, 210, 0.55]].forEach(([x, y, s]) => lantern(c, x, y, s));
  // trees and sugar palms against the sky
  strip(c, -20, W + 20, x => 306 - 22 * Math.abs(Math.sin(x / 48)) - 8 * fbm1(x / 30, 2), H, '#16203e', { seed: 1303, rimCol: '#2e3d66', shadow: 0.15 });
  for (const [x, h] of [[90, 120], [150, 96], [780, 130], [840, 104]]) { pp(c, slab([x, 300], [x + 4, 300 - h], 4), '#1a2342', 0.1); for (let i = 0; i < 9; i++) leaf(c, x + 4, 300 - h, 30, 6, -Math.PI / 2 + (i - 4) * 0.42, '#1a2648'); }
  // the temple platform, rows of laterite columns, the chedi and two prangs, warm light from the candles below
  const brick = '#7a5f74', lit = '#c99a7a';
  pp(c, rectP(150, 380, 600, 30), brick, 0.25); piece(c, rectP(150, 404, 600, 6), lit, { mul: 0.4 });
  prang(c, 300, 384, 0.95, '#6e566c'); prang(c, 600, 384, 0.95, '#6e566c');
  lotusChedi(c, 450, 384, 1.0, brick, lit);
  for (let i = 0; i < 9; i++) { const x = 190 + i * 62, h = 54 + (i * 37) % 30; if (i === 4) continue; pp(c, rectP(x - 7, 380 - h, 14, h), '#8a6a74', 0.2); piece(c, rectP(x - 7, 380 - h, 14, 4), shade('#8a6a74', 0.85), { mul: 0.3 }); }
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 450, 390, 240, '255,190,120', 0.3); c.restore();
  // the pond: the temple and the moon mirrored in it
  const pond = rectP(-20, 412, W + 40, 200); pp(c, pond, '#142450', 0);
  clipped(c, pond, () => {
    c.save(); c.globalAlpha = 0.28; c.translate(0, 824); c.scale(1, -1); lotusChedi(c, 450, 412, 1.0, brick, lit); prang(c, 300, 412, 0.95, '#6e566c'); prang(c, 600, 412, 0.95, '#6e566c'); c.restore();
    const rm = rng(1304); c.save(); c.globalAlpha = 0.55; for (let k = 0; k < 14; k++) piece(c, rectP(700 - (14 - k) * 2 - rm() * 10, 420 + k * 11, (14 - k) * 4 + rm() * 20, 2.5), '#e8d6a0', { mul: 0.2 }); c.restore();
    for (let k = 0; k < 30; k++) piece(c, rectP(rm() * W, 420 + rm() * 180, 20 + rm() * 50, 1.6), '#2a4078', { mul: 0.3 });
  });
  pp(c, rectP(-20, 410, W + 40, 4), '#1d2f5e', 0);
  // krathongs drifting, far to near
  [[230, 442, 0.6, 1], [390, 448, 0.62, 2], [560, 440, 0.58, 3], [830, 452, 0.7, 4], [300, 470, 0.75, 9], [650, 478, 0.9, 5], [130, 490, 0.95, 6], [480, 508, 1.05, 7], [770, 536, 1.25, 8]].forEach(([x, y, s, k]) => krathong(c, x, y, s, 1310 + k));
}
function pcLoyKrathongFront(c, W, H, res) {
  pcLoyKrathong(c, W, H);
  // the near bank Parker lies on
  const bank = tornPiece(c, [[-20, 600], [-20, 520], [80, 508], [200, 512], [300, 530], [360, 560], [380, 600]], '#1e3a32', { amp: 2.5, seed: 1320, rimCol: '#3f6a5a', shadow: 0.25 });
  for (const [x, y] of [[520, 590], [580, 578], [870, 584]]) { const pad = new Path2D(); pad.moveTo(x, y); pad.ellipse(x, y, 26, 9, 0, 0.4, TAU - 0.4); pad.closePath(); pp(c, pad, '#2f5a46', 0.15); }
  pcParker(c, res, BOX_LIE, 0.82, p => drawLieB(p, 'content', { headRot: 0.04 }), 210, 548);
  krathong(c, 336, 568, 1.4, 1330);                                     // the one he just set on the water
  vignette(c, W, H, '40,40,90', 0.42, 1.0);
}


// ---- Christmas: a snowy Alpine village at dusk, warm windows; Parker in a little scarf ----
function snowFall(c, W, H, seed, n = 70) { const r = rng(seed); for (let k = 0; k < n; k++) { const x = r() * W, y = r() * H * 0.9, s = 1.5 + r() * 2.5; c.save(); c.globalAlpha = 0.6 + r() * 0.4; piece(c, poly([[x - s, y], [x, y - s], [x + s, y], [x, y + s]]), '#ffffff', { mul: 0.2 }); c.restore(); } }
function snowPine(c, x, y, h, seed) { pine(c, x, y, h, '#2f5a4a', seed); for (let i = 0; i < 3; i++) { const w = h * (0.42 - i * 0.1) * 0.7, yy = y - i * h * 0.26 - h * 0.3; piece(c, poly([[x - w, yy + 4], [x, yy - h * 0.18], [x + w, yy + 4]]), '#f4f8ff', { mul: 0.2 }); } }
function litChalet(c, x, by, s) {
  chalet(c, x, by, s);
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, poly([[-82, -66], [0, -120], [82, -66], [72, -60], [0, -108], [-72, -60]]), '#f4f8ff', 0.1);         // snow on the roof
  for (const wx of [-36, 24]) { glow(c, wx, -43, 30, '255,200,120', 0.7); pp(c, rectP(wx - 9, -51, 18, 16), '#ffd88a', 0); pp(c, rectP(wx - 1, -51, 2, 16), '#8a5a3a', 0); }
  for (let i = 0; i < 9; i++) { const u = i / 8, px = lerp(-70, 70, u), py = -60 - Math.sin(u * Math.PI) * 4; glow(c, px, py, 6, ['255,120,120', '255,220,120', '140,220,160'][i % 3], 0.9); }   // string lights under the eaves
  c.restore();
}
function pcXmas(c, W, H) {
  skyBands(c, W, ['#232b58', '#2e3870', '#475290', '#736ca8', '#b297bf'], 50, 250, 1400);
  for (const [pts, seed] of [[[[-20, 300], [110, 170], [200, 210], [320, 300]], 1401], [[[260, 300], [430, 150], [560, 230], [700, 300]], 1402], [[[600, 300], [760, 140], [860, 200], [940, 300]], 1403]]) {
    const m = tornPiece(c, pts.concat([[pts[pts.length - 1][0], 340], [pts[0][0], 340]]), '#7f8ab8', { amp: 2, seed, rimCol: '#d8e0f4', shadow: 0.15 });
    clipped(c, m, () => piece(c, rectP(-20, 120, 960, 80), '#eef2fc', { mul: 0.2 }));
  }
  strip(c, -20, W + 20, x => 300 + 6 * fbm1(x / 70, 2), H, '#dfe6f6', { seed: 1404, rimCol: '#ffffff', shadow: 0.12 });
  const rp = rng(1405); for (let k = 0; k < 14; k++) snowPine(c, rp() * W, 304 + rp() * 10, 30 + rp() * 20, 1410 + k);
  // the little church
  pp(c, rectP(150, 300, 70, 70), '#efe6dc', 0.25); pp(c, poly([[140, 304], [185, 268], [230, 304]]), '#5a3a3a', 0.2); pp(c, poly([[140, 304], [185, 268], [230, 304], [222, 300], [185, 276], [148, 300]]), '#f4f8ff', 0);
  pp(c, rectP(196, 240, 22, 64), '#efe6dc', 0.2); pp(c, poly([[192, 242], [207, 200], [222, 242]]), '#5a3a3a', 0.2); glow(c, 185, 336, 26, '255,200,120', 0.7); pp(c, rectP(178, 322, 14, 24), '#ffd88a', 0);
  litChalet(c, 330, 392, 0.9); litChalet(c, 820, 400, 1.0);
  strip(c, -20, W + 20, x => 400 + 5 * fbm1(x / 90, 3), H, '#e8eef8', { seed: 1406, rimCol: '#ffffff', shadow: 0.16 });
  // the village Christmas tree
  for (let i = 0; i < 4; i++) { const w = 62 - i * 13, y = 410 - i * 34; pp(c, poly([[560 - w, y], [560, y - 52], [560 + w, y]]), i % 2 ? '#2f6a4a' : '#3a7a52', 0.25); }
  const rl = rng(1407); for (let k = 0; k < 18; k++) { const y = 400 - rl() * 130, half = (410 - y) * 0.42, x = 560 + (rl() - 0.5) * 2 * half; glow(c, x, y, 8, ['255,120,120', '255,220,120', '140,200,255'][k % 3], 0.9); }
  pp(c, poly([...Array(10)].map((_, i) => [560 + Math.cos(i * Math.PI / 5 - Math.PI / 2) * (i % 2 ? 6 : 14), 268 + Math.sin(i * Math.PI / 5 - Math.PI / 2) * (i % 2 ? 6 : 14)])), ARCH.gold, 0.15); glow(c, 560, 268, 30, '255,230,150', 0.8);
  strip(c, -20, W + 20, x => 470 + 6 * fbm1(x / 120, 4), H, '#f4f7fd', { seed: 1408, rimCol: '#ffffff', shadow: 0.2 });
}
function snowman(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [cy, r] of [[-26, 30], [-74, 22], [-108, 16]]) pp(c, circ(0, cy, r), '#fbfdff', 0.25);
  for (const [dx, dy] of [[-6, -112], [6, -112]]) { c.fillStyle = '#2f2a2e'; c.beginPath(); c.arc(dx, dy, 2.2, 0, TAU); c.fill(); }
  pp(c, poly([[0, -106], [18, -103], [0, -100]]), '#f08a3c', 0.1);
  for (const d of [-1, 1]) pp(c, slab([d * 20, -78], [d * 46, -96], 3), '#7a5a3a', 0.1);
  pp(c, rectP(-16, -128, 32, 6), '#3a3a4a', 0.15); pp(c, rectP(-10, -150, 20, 24), '#3a3a4a', 0.15);
  blush(c, [[-11, -104], [11, -104]], 3, 0.5); c.restore();
}
function pcXmasFront(c, W, H, res) {
  pcXmas(c, W, H);
  for (let i = 0; i < 7; i++) pp(c, ell(240 + i * 34, 590 - i * 6, 5, 2.4), '#d6e0f2', 0);                         // his paw prints in the snow
  snowman(c, 730, 580, 1.0);
  pcParker(c, res, BOX_SIT, 0.86, p => drawSitB(p, 'calm', 0.1, { pack: true, scarf: true, mouth: 'gift' }), 520, 590);
  snowFall(c, W, H, 1409);
  vignette(c, W, H, '80,90,140', 0.42, 1.0);
}

// ---- New Year's Day: the first sunrise of the year, right on the summit of Mt Fuji ----
function kadomatsu(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [dx, h] of [[-12, 118], [0, 140], [12, 104]]) { pp(c, rectP(dx - 7, -h, 14, h), '#5fa55a', 0.2); pp(c, ell(dx, -h, 7, 3.4), '#d8eec0', 0); }
  for (let i = 0; i < 8; i++) leaf(c, (i - 3.5) * 6, -36, 30, 6, -Math.PI / 2 + (i - 3.5) * 0.3, i % 2 ? '#2f6a4a' : '#3f7a52');
  for (const [dx, dy] of [[-22, -46], [24, -52], [-16, -60]]) flower(c, dx, dy, 5, '#e85a6a', 1500 + dx, false);
  pp(c, poly([[-30, -40], [30, -40], [26, 0], [-26, 0]]), '#d9c08a', 0.25); for (const yy of [-30, -14]) pp(c, rectP(-29, yy, 58, 4), '#a8864a', 0);
  c.restore();
}
function kagamiMochi(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  pp(c, poly([[-26, 0], [26, 0], [22, -12], [-22, -12]]), '#e8d4a8', 0.2);
  pp(c, ell(0, -22, 24, 11), '#fbfaf4', 0.2); pp(c, ell(0, -36, 18, 9), '#fbfaf4', 0.2);
  pp(c, circ(0, -50, 9), '#f39a2a', 0.15); leaf(c, 2, -58, 12, 4, -0.6, '#4f8a52');
  c.restore();
}
function pcNewYear(c, W, H) {
  skyBands(c, W, ['#283070', '#433f86', '#7c5f9e', '#d9839c', '#f4ad86', '#fbd68e'], 50, 290, 1500);
  // the rising sun sits exactly on the summit, rays fanning out behind
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 14; i++) { const a = -Math.PI + (i + 0.5) / 14 * Math.PI, L = 520; piece(c, poly([[450, 166], [450 + Math.cos(a - 0.04) * L, 166 + Math.sin(a - 0.04) * L], [450 + Math.cos(a + 0.04) * L, 166 + Math.sin(a + 0.04) * L]]), 'rgba(255,220,150,0.18)', { mul: 0, scr: 0 }); }
  glow(c, 450, 166, 300, '255,214,140', 0.8); c.restore();
  tornPiece(c, ellipsePts(450, 166, 30, 30, 48), '#fff0b8', { amp: 1, seed: 1501, shadow: 0, rimCol: '#fffbe8' });
  fujiShape(c, 450, 330, 330, 162);
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 450, 190, 110, '255,180,160', 0.5); c.restore();   // first light on the snow
  strip(c, -20, W + 20, x => 318 - 16 * Math.max(0, fbm1(x / 90, 2) + 0.4), H, '#3f4a78', { seed: 1502, rimCol: '#8a90c0', shadow: 0.15 });
  const lake = rectP(-20, 326, W + 40, 300); pp(c, lake, '#8a94c8', 0);
  clipped(c, lake, () => { c.save(); c.globalAlpha = 0.4; fujiShape(c, 450, 330, 330, 150, true); c.restore(); c.save(); c.globalAlpha = 0.6; const r = rng(1503); for (let k = 0; k < 12; k++) piece(c, rectP(450 - (12 - k) * 3 - r() * 8, 336 + k * 12, (12 - k) * 6 + r() * 20, 2.5), '#fbe2a0', { mul: 0.2 }); c.restore(); });
  pp(c, rectP(-20, 324, W + 40, 5), '#3f4a78', 0);
  for (const [x, y, s] of [[620, 110, 1.6], [668, 132, 1.3]]) bird(c, x, y, s, '#fff6ea');                       // two cranes flying into the new year
  strip(c, -20, W + 20, x => 486 + 6 * fbm1(x / 80, 4), H, '#e6e2ec', { seed: 1504, rimCol: '#ffffff', shadow: 0.2 });   // a dusting of snow on the shore
}
function pcNewYearFront(c, W, H, res) {
  pcNewYear(c, W, H);
  kadomatsu(c, 150, 590, 1.1); kagamiMochi(c, 720, 586, 1.2);
  pcParker(c, res, BOX_WAVE, 0.92, p => drawWaveB(p, 0, { pack: true, paws: 'bow' }), 450, 590);
  vignette(c, W, H, '120,90,140', 0.45, 1.05);
}

// ---- Chinese New Year: the Li River at dusk, red lanterns all along it, fireworks ----
function redLantern(c, x, y, s) {
  glow(c, x, y, 34 * s, '255,120,80', 0.55);
  pp(c, slab([x, y - 22 * s], [x, y - 14 * s], 2 * s), ARCH.gold, 0);
  pp(c, ell(x, y, 16 * s, 13 * s), '#d9332e', 0.2); clipped(c, ell(x, y, 16 * s, 13 * s), () => { for (const dx of [-8, 0, 8]) piece(c, ell(x + dx * s, y, 2 * s, 13 * s), '#b8282a', { mul: 0.4 }); });
  pp(c, rectP(x - 8 * s, y - 15 * s, 16 * s, 4 * s), ARCH.gold, 0); pp(c, rectP(x - 8 * s, y + 11 * s, 16 * s, 4 * s), ARCH.gold, 0);
  pp(c, rectP(x - 2 * s, y + 15 * s, 4 * s, 12 * s), '#e2a93d', 0);
}
function firework(c, x, y, r, col, seed) {
  glow(c, x, y, r * 1.6, col, 0.35); const rr = rng(seed), p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + rr() * 0.1, L = r * (0.7 + rr() * 0.3); p.addPath(poly([[x + Math.cos(a) * 6, y + Math.sin(a) * 6], [x + Math.cos(a - 0.05) * L, y + Math.sin(a - 0.05) * L], [x + Math.cos(a) * (L + 6), y + Math.sin(a) * (L + 6)], [x + Math.cos(a + 0.05) * L, y + Math.sin(a + 0.05) * L]])); }
  c.save(); c.globalCompositeOperation = 'screen'; piece(c, p, `rgb(${col})`, { mul: 0, scr: 0.2 }); c.restore();
}
function pcCNY(c, W, H) {
  skyBands(c, W, ['#30244e', '#53305e', '#963e5a', '#d96a4a', '#f2a65e'], 40, 210, 1600);
  firework(c, 220, 90, 60, '255,200,120', 1601); firework(c, 640, 70, 70, '255,140,160', 1602); firework(c, 790, 160, 44, '255,230,160', 1603);
  karstRow(c, 236, '#8a5f86', 1604, 0, 60, 150, 0.35); karstRow(c, 270, '#6e4a72', 1605, 0, 90, 200, 0.3); karstRow(c, 304, '#55385c', 1606, 0, 110, 230, 0.25);
  const river = rectP(-20, 306, W + 40, 300); pp(c, river, '#5a3e66', 0);
  clipped(c, river, () => { c.save(); c.globalAlpha = 0.25; c.translate(0, 612); c.scale(1, -1); karstRow(c, 306, '#55385c', 1606, 0, 110, 230, 0); c.restore(); const r = rng(1607); for (let k = 0; k < 26; k++) piece(c, rectP(r() * W, 312 + r() * 200, 30 + r() * 60, 2), r() < 0.5 ? '#f2a65e' : '#e85a4a', { mul: 0.2 }); });
  // a small boat with a lantern on the water
  const hull = new Path2D(); hull.moveTo(560, 380); hull.quadraticCurveTo(620, 396, 700, 380); hull.lineTo(690, 392); hull.quadraticCurveTo(620, 404, 570, 392); hull.closePath(); pp(c, hull, '#3a2a30', 0.2);
  pp(c, slab([660, 382], [660, 346], 2), '#3a2a30', 0); redLantern(c, 660, 340, 0.6);
  // strings of red lanterns across the top
  for (const [y0, sag, n, s] of [[16, 60, 7, 0.9], [-6, 40, 6, 0.75]]) {
    c.save(); c.strokeStyle = '#3a2a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, y0); c.quadraticCurveTo(450, y0 + sag * 2, 920, y0); c.stroke(); c.restore();
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(-20, 920, u), y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (y0 + sag * 2) + u * u * y0 + 22 * s; redLantern(c, x, y, s); }
  }
  // the riverside pier
  pp(c, rectP(-20, 506, W + 40, 100), '#7a4a3a', 0.25); for (let k = 0; k < 9; k++) piece(c, rectP(-20, 512 + k * 11, W + 40, 2), '#5e3628', { mul: 0.4 });
  for (const x of [60, 840]) { pp(c, rectP(x - 5, 440, 10, 70), '#5e3628', 0.2); redLantern(c, x, 436, 1.0); }
}
function mandarins(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); pp(c, ell(0, 0, 40, 10), '#e8d4a8', 0.2); for (const [dx, dy] of [[-18, -10], [0, -12], [18, -10], [-9, -26], [9, -26]]) { pp(c, circ(dx, dy, 11), '#f39a2a', 0.15); leaf(c, dx + 2, dy - 10, 10, 3, -0.8, '#4f8a52'); } c.restore(); }
function firecrackers(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); pp(c, slab([0, -120], [0, -8], 2), '#7a5a3a', 0); for (let i = 0; i < 9; i++) pp(c, rectP(-10 + (i % 2) * 8, -110 + i * 11, 8, 12), '#d9332e', 0.12); pp(c, rectP(-8, -122, 16, 8), ARCH.gold, 0.1); c.restore(); }
function pcCNYFront(c, W, H, res) {
  pcCNY(c, W, H);
  mandarins(c, 250, 584, 1.2); firecrackers(c, 680, 590, 1.1);
  pcParker(c, res, BOX_WAVE, 0.92, p => drawWaveB(p, 0, { pack: true, paws: 'gong' }), 450, 590);
  vignette(c, W, H, '120,70,90', 0.45, 1.05);
}

// ---- Songkran: Tha Phae Gate in Chiang Mai, water flying everywhere; Parker soaked and delighted ----
function waterArc(c, x0, y0, x1, y1, h, w, seed) {
  const p = new Path2D(), mx = (x0 + x1) / 2, my = Math.min(y0, y1) - h;
  p.moveTo(x0, y0 - w / 2); p.quadraticCurveTo(mx, my - w / 2, x1, y1); p.quadraticCurveTo(mx, my + w / 2, x0, y0 + w / 2); p.closePath();
  c.save(); c.globalAlpha = 0.75; fp(c, p, '#8fd0f0', { sh: 0.12, mul: 0.2 }); c.restore();
  const r = rng(seed); for (let k = 0; k < 10; k++) { const u = 0.7 + r() * 0.35, x = lerp(x0, x1, u) + (r() - 0.5) * 40, y = lerp(y0, y1, u) - (1 - u) * h + (r() - 0.5) * 30; drop(c, x, y, 3 + r() * 3); }
}
function drop(c, x, y, s) { const p = new Path2D(); p.moveTo(x, y - s * 1.8); p.quadraticCurveTo(x + s, y, x, y + s); p.quadraticCurveTo(x - s, y, x, y - s * 1.8); fp(c, p, '#7cc4ec', { sh: 0.08, mul: 0.3 }); }
function waterGun(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); pp(c, rectP(-26, -14, 52, 14), col, 0.2); pp(c, rectP(-20, 0, 12, 20), col, 0.15); pp(c, rectP(18, -10, 16, 6), '#3a3a4a', 0); pp(c, circ(-6, -22, 10), '#8fd0f0', 0.12); c.restore(); }
function silverBowl(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); pp(c, poly([[-30, -20], [30, -20], [22, 0], [-22, 0]]), '#d6dae2', 0.22); pp(c, ell(0, -20, 30, 7), '#8fd0f0', 0); for (const dx of [-14, -2, 10]) pp(c, circ(dx, -22, 4), '#fff8ee', 0); for (let i = 0; i < 4; i++) piece(c, rectP(-24 + i * 14, -16, 6, 12), '#eef0f4', { mul: 0.3 }); c.restore(); }
function pcSongkran(c, W, H) {
  skyBands(c, W, ['#4fb0ea', '#68bcee', '#8acbf0', '#b4dcf2'], 40, 200, 1700);
  glow(c, 760, 70, 160, '255,250,220', 0.5);
  strip(c, -20, W + 20, x => 268 - 12 * Math.max(0, fbm1(x / 70, 9) + 0.4) * 1.6, H, '#5f9a80', { seed: 1701, rimCol: '#a8d0b8', shadow: 0.14, amp: 3 });
  // festival bunting strung across the sky
  for (const [y0, sag, seed] of [[30, 30, 1711], [96, 26, 1712]]) {
    c.save(); c.strokeStyle = '#7a5a48'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-20, y0); c.quadraticCurveTo(450, y0 + sag * 2, 920, y0); c.stroke(); c.restore();
    const cols = ['#e2463c', '#f7c234', '#5fae5a', '#3f8fd0', '#f58cbf', '#ffffff'];
    for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22, x = lerp(-20, 920, u), y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (y0 + sag * 2) + u * u * y0; pp(c, poly([[x - 12, y], [x + 12, y], [x, y + 22]]), cols[(i + seed) % 6], 0.12); }
  }
  cityWall(c, W, 300, 420, 450);
  [[140, 294, 56], [760, 294, 60]].forEach(([x, y, w], j) => { const r2 = rng(1702 + j); for (let k = 0; k < 9; k++) leaf(c, x + (r2() - 0.5) * w, y + r2() * 10, 14, 5, r2() * TAU, '#4f9a52'); for (let k = 0; k < 18; k++) pp(c, circ(x + (r2() - 0.5) * w * 1.1, y - 6 + r2() * 26, 4.5 + r2() * 3), r2() < 0.5 ? '#e8559a' : '#f58cbf', 0); });
  // the wet street in front of the gate, with puddles
  strip(c, -20, W + 20, x => 420 + 2 * fbm1(x / 90, 3), H, '#d8c4a8', { seed: 1703, rimCol: '#f2e6d4', shadow: 0.2 });
  for (const [x, y, w] of [[200, 520, 70], [660, 540, 90], [420, 470, 60]]) { pp(c, ell(x, y, w, w * 0.18), '#9fcfe6', 0); piece(c, ell(x - w * 0.3, y - 2, w * 0.3, 2), '#e8f6fc', { mul: 0.2 }); }
  // water flying in from both sides
  waterArc(c, -20, 260, 380, 470, 150, 26, 1704); waterArc(c, 920, 240, 560, 470, 170, 28, 1705); waterArc(c, -20, 420, 330, 520, 90, 20, 1706); waterArc(c, 920, 400, 620, 520, 80, 22, 1707);
}
function pcSongkranFront(c, W, H, res) {
  pcSongkran(c, W, H);
  waterGun(c, 170, 590, 1.2, '#f39a2a'); waterGun(c, 760, 586, 1.1, '#5fae5a'); silverBowl(c, 300, 594, 1.1);
  const rb = rng(1712); c.save(); c.globalAlpha = 0.8; for (let k = 0; k < 26; k++) { const a = -Math.PI + rb() * Math.PI, R = 110 + rb() * 70; drop(c, 470 + Math.cos(a) * R * 1.2, 470 + Math.sin(a) * R * 0.9, 4 + rb() * 4); } c.restore();   // a burst of spray behind him
  pcParker(c, res, BOX_SHAKE, 1.0, p => drawShakeB(p, 1, { pack: true }), 470, 592);
  const r = rng(1710); for (let k = 0; k < 14; k++) drop(c, 330 + r() * 280, 380 + r() * 200, 3 + r() * 3);
  vignette(c, W, H, '120,160,190', 0.45, 1.05);
}


// ================= ISTANBUL + "WE MET" CARDS + friends added to ordinary cards =================
function galataTower(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-26, -170, 52, 170), '#d9c8ae', 0.25); clipped(c, rectP(-26, -170, 52, 170), () => { piece(c, rectP(8, -170, 18, 170), '#c4b094', { mul: 0.4 }); for (const y of [-120, -70]) piece(c, rectP(-26, y, 52, 4), '#bca888', { mul: 0.4 }); });
  for (const [wy, n] of [[-150, 3], [-100, 3], [-48, 2]]) for (let i = 0; i < n; i++) { const wx = -14 + i * (28 / Math.max(1, n - 1)); const w = new Path2D(); w.moveTo(wx - 3, wy + 10); w.lineTo(wx - 3, wy); w.arc(wx, wy, 3, Math.PI, 0); w.lineTo(wx + 3, wy + 10); w.closePath(); piece(c, w, '#4a3a38', { mul: 0.4 }); }
  pp(c, rectP(-32, -182, 64, 12), '#e6d6bc', 0.2); for (let i = 0; i < 7; i++) piece(c, rectP(-29 + i * 9, -180, 4, 8), '#8a7a6a', { mul: 0.4 });   // the balcony
  pp(c, poly([[-30, -182], [0, -246], [30, -182]]), '#4a5a7a', 0.25); pp(c, slab([0, -246], [0, -258], 2), ARCH.gold, 0);
  c.restore();
}
function mosque(c, x, by, s, col) {
  c.save(); c.translate(x, by); c.scale(s, s);
  for (const dx of [-70, -46, 46, 70]) { pp(c, rectP(dx - 3, -120, 6, 120), col, 0.08); pp(c, poly([[dx - 4, -120], [dx, -138], [dx + 4, -120]]), col, 0.05); }
  pp(c, rectP(-56, -40, 112, 40), col, 0.12);
  for (const [dx, r] of [[-34, 16], [34, 16]]) { const d = new Path2D(); d.moveTo(dx - r, -40); d.arc(dx, -40, r, Math.PI, 0); d.closePath(); pp(c, d, col, 0.08); }
  const dome = new Path2D(); dome.moveTo(-32, -54); dome.arc(0, -54, 32, Math.PI, 0); dome.closePath(); pp(c, rectP(-34, -56, 68, 18), col, 0.08); pp(c, dome, col, 0.1);
  pp(c, slab([0, -86], [0, -96], 1.5), col, 0); c.restore();
}
function ferry(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  piece(c, poly([[-80, 8], [80, 8], [60, 14], [-70, 14]]), 'rgba(255,255,255,0.7)', { mul: 0, scr: 0 });
  pp(c, poly([[-70, 0], [74, 0], [64, 10], [-62, 10]]), '#fbfaf4', 0.2); pp(c, rectP(-66, 0, 136, 3), '#2f4a6a', 0);
  pp(c, rectP(-44, -18, 90, 18), '#fbfaf4', 0.15); for (let i = 0; i < 8; i++) piece(c, rectP(-40 + i * 11, -14, 7, 6), '#5a7a9a', { mul: 0.4 });
  pp(c, rectP(-4, -34, 12, 16), '#2f2a2e', 0.12); pp(c, rectP(-4, -30, 12, 4), '#fbfaf4', 0);
  c.restore();
}
function simitCart(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  for (const dx of [-30, 30]) pp(c, circ(dx, -10, 10), '#3a3a40', 0.15);
  pp(c, rectP(-44, -54, 88, 40), '#d9332e', 0.25); pp(c, rectP(-40, -96, 80, 42), '#e8f2f6', 0.15); pp(c, rectP(-44, -100, 88, 6), '#d9332e', 0.1);
  for (const [dx, dy] of [[-22, -80], [0, -84], [22, -80], [-11, -68], [11, -68]]) { c.save(); c.translate(dx, dy); drawItem(c, 'simit', 0.42); c.restore(); }
  pp(c, slab([44, -40], [70, -54], 4), '#7a5a3a', 0.1);
  c.restore();
}
function teaGlass(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, ell(0, -2, 14, 4), '#d9332e', 0.15);
  const g = new Path2D(); g.moveTo(-8, -32); g.quadraticCurveTo(-3, -18, -6, -4); g.lineTo(6, -4); g.quadraticCurveTo(3, -18, 8, -32); g.closePath();
  pp(c, g, '#c25a2a', 0.15); piece(c, rectP(-8, -32, 16, 5), '#f3e6d4', { mul: 0.2 }); piece(c, rectP(-5, -28, 2, 20), 'rgba(255,255,255,0.4)', { mul: 0, scr: 0 });
  c.restore();
}
function pcIstanbul(c, W, H, sunset) {
  skyBands(c, W, sunset ? ['#5a4a8a', '#9a5a8a', '#e07a7a', '#f4a46a', '#f8cc84'] : ['#78bde8', '#90caec', '#acd8ee', '#cfe6ee', '#efe2d0'], 50, 220, sunset ? 1910 : 1900);
  if (sunset) { glow(c, 640, 230, 300, '255,190,130', 0.6); tornPiece(c, ellipsePts(640, 236, 36, 36, 40), '#ffd98a', { amp: 1.2, seed: 1911, shadow: 0, rimCol: '#fff3cc' }); }
  // the old city across the water: domes and minarets
  const far = sunset ? '#7a5a86' : '#a6a6c4';
  strip(c, -20, W + 20, x => 296 + 4 * fbm1(x / 60, 2), H, far, { seed: 1901, rim: 0, shadow: 0.08, amp: 2 });
  mosque(c, 170, 298, 0.9, far); mosque(c, 360, 300, 0.6, far);
  // Galata hill: houses stepping up to the tower
  const hill = x => 300 - 70 * Math.exp(-(((x - 650) / 170) ** 2));
  const hp = strip(c, 440, W + 20, hill, H, sunset ? '#6a5a7a' : '#c9b8a0', { seed: 1902, rimCol: '#e8dcc8', shadow: 0.15 });
  const rh = rng(1903), cols = sunset ? ['#c98a7a', '#d9a080', '#b07a8a', '#e0b090'] : ['#f2c48a', '#e8907a', '#f6e2b8', '#a8c8d8', '#d9a6c0'];
  for (let k = 0; k < 26; k++) { const x = 460 + rh() * 440, top = hill(x) + 6 + rh() * 20, w = 18 + rh() * 16, h = 22 + rh() * 18; pp(c, rectP(x, top, w, h), cols[k % cols.length], 0.15); pp(c, poly([[x - 2, top], [x + w / 2, top - 8], [x + w + 2, top]]), '#c45a3a', 0.1); piece(c, rectP(x + 4, top + 6, 4, 6), '#5a4a48', { mul: 0.4 }); }
  galataTower(c, 650, 236, 0.85);
  // the Bosphorus
  strip(c, -20, W + 20, x => 312 + 1.5 * fbm1(x / 80, 3), H, sunset ? '#5a5a8a' : '#3f8fb0', { seed: 1904, rimCol: sunset ? '#e8a07a' : '#a6d6e6', amp: 1.5, shadow: 0.12 });
  wavyGlints(c, sunset ? 640 : 300, 330, 5, 110, 1905, sunset ? '#ffd98a' : '#ffffff', sunset ? '#f6b06a' : '#d6eef6');
  ferry(c, 300, 372, 1.0);
  [[140, 140, 1.2], [176, 120, 1], [520, 100, 1.1], [760, 160, 0.9], [420, 200, 0.8]].forEach(([x, y, s]) => bird(c, x, y, s, '#fbfaf4'));
  // the quay
  strip(c, -20, W + 20, x => 450 + 3 * fbm1(x / 120, 4), H, sunset ? '#b89a8a' : '#d8c8b0', { seed: 1906, rimCol: '#f2e6d4', shadow: 0.22 });
  for (let k = 0; k < 10; k++) piece(c, rectP(-20, 470 + k * 14, W + 40, 1.5), sunset ? '#a08070' : '#c4b094', { mul: 0.4 });
  pp(c, rectP(560, 494, 360, 40), sunset ? '#a88a7a' : '#cbb89a', 0.25); for (let k = 0; k < 6; k++) piece(c, rectP(560 + k * 60, 494, 2, 40), sunset ? '#8a6a5a' : '#b09a7a', { mul: 0.4 });   // a low stone wall
}
function pcIstanbulFront(c, W, H, res) {
  pcIstanbul(c, W, H, false);
  simitCart(c, 170, 580, 1.0); teaGlass(c, 290, 588, 1.2);
  pp(c, rectP(800, 470, 12, 30), '#5a5a62', 0.2); bird(c, 806, 462, 1.4, '#fbfaf4');                        // a gull on a bollard
  pcParker(c, res, BOX_SIT, 0.82, p => drawSitB(p, 'calm', 0.1, { pack: true, mouth: 'simit' }), 440, 588);
  vignette(c, W, H, '140,160,190', 0.45, 1.05);
}
const fr = (c, res, id, pose, x, y, k, flip) => pcParker(c, res, id === 'peafowl' && pose === 'display' ? { w: 320, h: 230, ox: 160, oy: 210 } : BOX_FRIEND[id], k, p => FRIEND_DRAW[id](p, pose), x, y, flip);
// --- we met: Simit, on the Bosphorus wall at sunset, sharing a sesame ring
function pcMeetCatFront(c, W, H, res) {
  pcIstanbul(c, W, H, true);
  fr(c, res, 'cat', 'loaf', 650, 500, 1.0, true);
  c.save(); c.translate(560, 486); drawItem(c, 'simit', 0.7); c.restore(); teaGlass(c, 610, 494, 0.9); teaGlass(c, 520, 494, 0.9);
  pcParker(c, res, BOX_SIT, 0.84, p => drawSitB(p, 'happy', 0.2, { pack: true }), 420, 588);
  vignette(c, W, H, '140,100,130', 0.45, 1.05);
}
// --- we met: Jade, in the misty Inthanon forest by a waterfall
function pcMeetPeafowl(c, W, H) {
  skyBands(c, W, ['#b8d6c8', '#c8e0d0', '#d8e8da', '#e8f0e4'], 40, 180, 2000);
  for (const [base, col, seed, mist] of [[200, '#9fc0ac', 2001, 0.5], [270, '#7aa68a', 2002, 0.4], [340, '#5a8a6a', 2003, 0.3]]) {
    strip(c, -20, W + 20, x => base - 40 * Math.abs(Math.sin(x / 60 + seed)) - 10 * fbm1(x / 30, seed), H, col, { seed, rimCol: shade(col, 1.2), shadow: 0.12 });
    c.save(); c.globalAlpha = mist; strip(c, -20, W + 20, x => base + 8 + 4 * Math.sin(x / 50), H, '#f2f6f0', { seed: seed + 5, rim: 0, shadow: 0, amp: 3 }); c.restore();
  }
  // the waterfall
  // mossy cliffs either side of the fall
  tornPiece(c, [[540, 440], [560, 200], [610, 130], [640, 150], [636, 440]], '#4a5e52', { amp: 3, seed: 2004, rimCol: '#7a9a80', shadow: 0.2 });
  tornPiece(c, [[700, 440], [704, 150], [740, 120], [800, 190], [820, 440]], '#435648', { amp: 3, seed: 2005, rimCol: '#7a9a80', shadow: 0.2 });
  for (const [x, y] of [[570, 230], [600, 300], [760, 220], [790, 320], [720, 380]]) tornPiece(c, ellipsePts(x, y, 18, 9, 16), '#6f9a5a', { amp: 2, seed: 2006 + x, rim: 0, shadow: 0.1 });
  // the white curtain of water, then the plunge pool and its spray
  const fall = poly([[632, 146], [708, 146], [714, 432], [626, 432]]); pp(c, fall, '#e8f4f6', 0.15);
  clipped(c, fall, () => { const rw = rng(2007); for (let k = 0; k < 16; k++) piece(c, rectP(628 + rw() * 84, 140 + rw() * 40, 2 + rw() * 4, 300), rw() < 0.5 ? '#b8dce6' : '#ffffff', { mul: 0.2 }); });
  pp(c, ell(670, 444, 110, 16), '#8fc8d6', 0.1);
  for (let k = 0; k < 9; k++) tornPiece(c, ellipsePts(600 + k * 18, 436 - (k % 2) * 6, 22, 10, 18), '#ffffff', { amp: 2, seed: 2010 + k, rim: 0, shadow: 0.04, mul: 0.3 });
  strip(c, -20, W + 20, x => 440 + 5 * fbm1(x / 90, 2), H, '#5f9a5a', { seed: 2006, rimCol: '#a6d08a', shadow: 0.2 });
  const rf = rng(2007); for (let k = 0; k < 10; k++) { const x = rf() * W; for (let i = 0; i < 5; i++) leaf(c, x, 470 + rf() * 40, 40, 8, -Math.PI / 2 + (i - 2) * 0.5, i % 2 ? '#3f7a4a' : '#4f8a52'); }
}
function pcMeetPeafowlFront(c, W, H, res) {
  pcMeetPeafowl(c, W, H);
  rhodo(c, 90, 520, 1.4, 2010); rhodo(c, 820, 530, 1.3, 2011);
  fr(c, res, 'peafowl', 'display', 590, 586, 1.05, true);
  pcParker(c, res, BOX_WAVE, 0.9, p => drawWaveB(p, 0, { pack: true, paws: 'bow' }), 300, 590);
  vignette(c, W, H, '120,150,130', 0.45, 1.05);
}
// --- we met: Kinako, playing in the torii tunnel
function pcMeetKinakoFront(c, W, H, res) {
  pcFushimi(c, W, H);
  stoneLantern(c, 820, 600, 1.4);
  fr(c, res, 'kinako', 'play', 590, 592, 1.25, true);
  pcParker(c, res, BOX_BOW, 0.82, p => drawPlayBowB(p, 'pant', { pack: true, wag: 0.25 }), 330, 590);
  bigTorii(c);
  vignette(c, W, H, '90,60,60', 0.4, 1.0);
}
// --- we met: Sasa, under the crescent moon and the stars in the dunes
function pcMeetFennec(c, W, H) {
  skyBands(c, W, ['#131a3e', '#1a2350', '#232e60', '#2e3a6e', '#3e4678'], 50, 260, 2100);
  const rs = rng(2101); for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(255,248,226,${0.3 + rs() * 0.6})`; c.beginPath(); c.arc(rs() * W, rs() * 320, 0.5 + rs() * 1.2, 0, TAU); c.fill(); }
  glow(c, 230, 110, 160, '255,240,200', 0.4);
  const m = mk(120, 120), mc = m.getContext('2d'); piece(mc, circ(60, 60, 34), '#fff1c8', { mul: 0.3 }); mc.globalCompositeOperation = 'destination-out'; mc.fill(circ(76, 50, 30)); c.drawImage(m, 170, 50);   // a crescent moon, like the lake
  dune(c, -120, 160, 230, 460, 380, '#5a5a8a', '#3e3e6a', 2102);
  dune(c, 320, 620, 200, 1000, 380, '#62629a', '#44447a', 2103);
  dune(c, -200, 300, 400, 1100, 600, '#7070a8', '#55558a', 2104);
}
function pcMeetFennecFront(c, W, H, res) {
  pcMeetFennec(c, W, H);
  fr(c, res, 'fennec', 'sit', 600, 560, 1.25, true);
  pcParker(c, res, BOX_LIE, 0.82, p => drawLieB(p, 'calm', { headRot: -0.05 }), 380, 572);
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 480, 540, 200, '160,170,255', 0.2); c.restore();
  vignette(c, W, H, '50,50,100', 0.45, 1.0);
}
// where a friend stands when they show up on an ordinary card from their place
const FRIEND_SPOT = {
  istanbul: { pose: 'loaf', x: 700, y: 500, k: 0.8, flip: true },
  inthanon: { pose: 'stand', x: 150, y: 452, k: 0.55, flip: false },
  fushimi: { pose: 'sit', x: 660, y: 592, k: 0.85, flip: true },
  dunhuang: { pose: 'sit', x: 680, y: 556, k: 0.85, flip: true },
};


// ================= EGYPT: the pyramids of Giza and the Sphinx =================
function pyramid(c, cx, by, w, h, lit, shadow, seed, cap) {
  const L = [cx - w / 2, by], R = [cx + w / 2, by], T = [cx, by - h], M = [cx + w * 0.12, by];
  const all = poly([L, T, R]);
  castShadow(c, all, 4, 2, 4, 0.18);
  piece(c, poly([L, T, M]), shadow, { mul: 0.55, scr: 0.15 }); piece(c, poly([M, T, R]), lit, { mul: 0.55, scr: 0.2 });
  clipped(c, all, () => { for (let k = 1; k < 16; k++) piece(c, rectP(cx - w, by - h * k / 16, w * 2, 1.2), shade(shadow, 0.9), { mul: 0.3 }); });   // the steps
  if (cap) clipped(c, all, () => piece(c, rectP(cx - w, by - h, w * 2, h * 0.16), '#f6e6c4', { mul: 0.3 }));                                   // what's left of the white casing
}
function palm(c, x, by, h, s, seed) {
  const r = rng(seed); pp(c, limb([x, by], [x + 6 * s, by - h], 4 * s, 3 * s), '#8a6a42', 0.12);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45 + (r() - 0.5) * 0.2; leaf(c, x + 6 * s, by - h, 34 * s, 6 * s, a + (Math.abs(i - 3) > 1 ? 0.6 * Math.sign(i - 3) : 0), i % 2 ? '#4f8a4a' : '#5f9a52'); }
}
function sphinx(c, x, by, s) {                 // lying lion, paws forward, head in the striped nemes headdress, facing right
  c.save(); c.translate(x, by); c.scale(s, s);
  const stone = '#c8955a', dark = '#9e6a38', light = '#ddb07a';
  c.save(); c.globalAlpha = 0.5; piece(c, ell(10, 4, 190, 12), '#b8884e', { mul: 0.4 }); c.restore();       // its shadow on the sand
  const body = union(ell(-60, -48, 96, 42), circ(-130, -42, 36), ell(30, -40, 60, 36));
  pp(c, body, stone, 0.3);                                                                              // body and haunch
  clipped(c, body, () => { piece(c, ell(-50, -10, 130, 18), dark, { mul: 0.45 }); piece(c, ell(-70, -78, 80, 12), light, { mul: 0.3 }); for (const x of [-120, -60, 0]) piece(c, rectP(x, -90, 1.6, 80), dark, { mul: 0.3 }); });   // weathered stone blocks
  for (const [y, w] of [[-14, 16], [-4, 18]]) pp(c, union(limb([40, y - 6], [150, y], w, w * 0.9), ell(154, y, w * 0.7, w * 0.55)), y < -10 ? light : stone, 0.15);   // the long front paws
  pp(c, slab([-150, -30], [-176, 0], 8), stone, 0.1);                                                 // tail
  // head + nemes
  c.save(); c.translate(70, -96);
  const nemes = poly([[-34, -30], [34, -30], [44, 30], [24, 46], [-24, 46], [-44, 30]]); pp(c, nemes, light, 0.2);
  clipped(c, nemes, () => { for (let k = 0; k < 9; k++) piece(c, rectP(-50, -26 + k * 9, 100, 4), dark, { mul: 0.35 }); });
  pp(c, union(ell(0, -4, 24, 30), ell(0, -38, 30, 10)), stone, 0.15);                                 // face and the band on the brow
  piece(c, rectP(-30, -42, 60, 5), dark, { mul: 0.3 });
  c.strokeStyle = '#7a5a3a'; c.lineWidth = 2; c.lineCap = 'round'; for (const ex of [-10, 10]) { c.beginPath(); c.moveTo(ex - 6, -10); c.lineTo(ex + 6, -10); c.stroke(); }
  piece(c, poly([[0, -6], [5, 8], [-5, 8]]), dark, { mul: 0.3 }); c.beginPath(); c.moveTo(-8, 16); c.quadraticCurveTo(0, 20, 8, 16); c.stroke();
  pp(c, rectP(-5, 24, 10, 22), dark, 0.1);                                                             // the beard
  c.restore(); c.restore();
}
function pcEgypt(c, W, H) {
  skyBands(c, W, ['#7cc0ea', '#98ceec', '#c2dde6', '#ecdcb8', '#f6c88a'], 46, 300, 2000);
  glow(c, 800, 250, 260, '255,214,150', 0.55); tornPiece(c, ellipsePts(800, 252, 26, 26, 36), '#fff0c4', { amp: 1.2, seed: 2001, shadow: 0, rimCol: '#fffbe8' });
  // far edge of the plateau: the green palm line and a haze of the city
  strip(c, -20, W + 20, x => 318 + 3 * fbm1(x / 50, 2), H, '#b8bba0', { seed: 2002, rim: 0, shadow: 0.06, amp: 2 });
  const rp = rng(2003); for (let k = 0; k < 18; k++) tornPiece(c, ellipsePts(-10 + k * 26 + rp() * 10, 318, 14, 9, 16), '#7a9a6a', { amp: 1.5, seed: 2010 + k, rim: 0, shadow: 0.08 });
  pyramid(c, 120, 330, 170, 110, '#ecc68c', '#c99a62', 2020, false);
  pyramid(c, 330, 334, 300, 205, '#f0cc90', '#cc9c64', 2021, true);
  pyramid(c, 620, 338, 380, 236, '#f2d096', '#cf9f66', 2022, false);
  for (let i = 0; i < 4; i++) camel(c, 470 + i * 22, 340 + (i % 2) * 2, 0.55, '#a07a52');               // a camel line far off
  // the sand, rolling toward us
  dune(c, -200, 120, 352, 520, 380, '#efcc8e', '#d6a868', 2030);
  dune(c, 300, 780, 360, 1150, 400, '#f2d094', '#d8aa6a', 2031);
  strip(c, -20, W + 20, x => 430 + 4 * fbm1(x / 110, 3), H, '#f4d69c', { seed: 2032, rimCol: '#fbe8c0', shadow: 0.16 });
  sphinx(c, 250, 476, 1.05);
  palm(c, 40, 460, 120, 1, 2040); palm(c, 860, 470, 100, 0.9, 2041);
  strip(c, -20, W + 20, x => 520 + 4 * fbm1(x / 130, 4), H, '#f6dca4', { seed: 2033, rimCol: '#fff0cc', shadow: 0.18 });
  const rr = rng(2034); for (let k = 0; k < 14; k++) { const x = rr() * W, y = 540 + rr() * 50; piece(c, slab([x - 26, y], [x + 26, y + 3], 0.9), '#e2bc7a', { mul: 0.2 }); }   // wind ripples
}
function pcEgyptFront(c, W, H, res) {
  pcEgypt(c, W, H);
  for (let i = 0; i < 6; i++) pp(c, ell(760 - i * 34, 588 - i * 4 + (i % 2) * 5, 5, 2.4), '#ddb276', 0);   // his paw prints
  // Parker lying just like the Sphinx, paws out front, head up, keeping watch with it
  pcParker(c, res, BOX_LIE, 1.05, p => drawLieB(p, 'happy', { headRot: -0.12 }), 600, 586);
  vignette(c, W, H, '190,150,110', 0.45, 1.05);
}

// ================= BIRTHDAYS: Parker's (Nov 13), big sister's (May 2), Mommy's (Jan 25) =================
function partyHat(c, x, y, s, rot, col, stripe) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const cone = poly([[-16, 0], [0, -42], [16, 0]]); pp(c, cone, col, 0.2);
  clipped(c, cone, () => { for (let k = 0; k < 4; k++) piece(c, slab([-20, -6 - k * 11], [20, -14 - k * 11], 4), stripe, { mul: 0.3 }); });
  pp(c, ell(0, 0, 17, 4), '#fff3dc', 0.08); pp(c, circ(0, -44, 6), '#fff3dc', 0.12);
  c.restore();
}
function balloon(c, x, y, r, col, sx, sy) {
  c.save(); c.strokeStyle = 'rgba(90,70,70,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + r * 1.2); c.bezierCurveTo(x - 8, y + r * 2, sx + 10, (y + sy) / 2 + 20, sx, sy); c.stroke(); c.restore();
  pp(c, ell(x, y, r, r * 1.18), col, 0.2); pp(c, poly([[x - 4, y + r * 1.25], [x + 4, y + r * 1.25], [x, y + r * 1.12]]), col, 0.05);
  piece(c, ell(x - r * 0.35, y - r * 0.45, r * 0.22, r * 0.36, -0.4), 'rgba(255,255,255,0.6)', { mul: 0 });
}
function bunting(c, x0, x1, y, sag, cols, seed) {
  const n = Math.floor((x1 - x0) / 34), pt = u => [lerp(x0, x1, u), y + sag * 4 * u * (1 - u)];
  c.save(); c.strokeStyle = 'rgba(90,70,60,0.6)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 40; i++) { const [px, py] = pt(i / 40); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
  for (let i = 0; i < n; i++) { const [ax, ay] = pt((i + 0.15) / n), [bx, by] = pt((i + 0.85) / n); pp(c, poly([[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + 22]]), cols[i % cols.length], 0.15); }
}
function cake(c, x, by, s, o = {}) {           // a little cake: tiers, dripping icing, candles with flames
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, ell(0, 2, 56, 10), '#f6efe4', 0.2);                                                                 // the plate
  const tiers = o.tiers || [[44, 34, o.col || '#f2b8c6']];
  let y = 0;
  for (const [w, h, col] of tiers) {
    pp(c, rectP(-w, y - h, w * 2, h), col, 0.2); pp(c, ell(0, y - h, w, w * 0.22), shade(col, 1.15), 0.05);
    const ic = new Path2D(); ic.moveTo(-w, y - h); for (let k = 0; k <= 8; k++) { const px = -w + k * w / 4; ic.lineTo(px, y - h + 6 + (k % 2 ? 8 : 3)); } ic.lineTo(w, y - h); ic.closePath();
    piece(c, ic, o.icing || '#fffaf0', { mul: 0.2 }); piece(c, ell(0, y - h, w, w * 0.2), o.icing || '#fffaf0', { mul: 0.2 });
    y -= h;
  }
  if (o.top) o.top(c, y);
  const n = o.candles || 1;
  for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * 14; pp(c, rectP(cx - 2.5, y - 24, 5, 22), ['#7ab6e8', '#f5c04a', '#e98a8a'][i % 3], 0.1); glow(c, cx, y - 30, 22, '255,214,140', 0.8); pp(c, poly([[cx, y - 38], [cx + 4, y - 28], [cx, y - 24], [cx - 4, y - 28]]), '#ffcf5a', 0); }
  c.restore();
}
function present(c, x, by, w, h, col, ribbon) { pp(c, rectP(x - w / 2, by - h, w, h), col, 0.2); pp(c, rectP(x - 3, by - h, 6, h), ribbon, 0); pp(c, union(ell(x - 7, by - h - 3, 8, 4, 0.4), ell(x + 7, by - h - 3, 8, 4, -0.4)), ribbon, 0.1); }
function confetti(c, x0, y0, x1, y1, n, seed) { const r = rng(seed), cols = ['#e2574a', '#f5c04a', '#7ab6e8', '#8fd09a', '#f2a0c0']; for (let k = 0; k < n; k++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), a = r() * TAU; piece(c, poly([[x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x - Math.sin(a) * 2, y + Math.cos(a) * 2], [x - Math.cos(a) * 4, y - Math.sin(a) * 4]]), cols[k % 5], { mul: 0.3 }); } }
// Parker's birthday: a party in his own yard, with his little visitors as guests
function pcBdayParker(c, W, H) {
  skyBands(c, W, ['#8cc8f0', '#a2d2f0', '#bcdef0', '#d6eaf0', '#eef0e4'], 40, 280, 2100);
  for (const [x, y, w] of [[160, 110, 70], [640, 80, 90]]) { tornPiece(c, ellipsePts(x, y, w, w * 0.3, 30), '#ffffff', { amp: 2.5, seed: 2101 + x, rimCol: '#ffffff', shadow: 0.08, mul: 0.5 }); }
  strip(c, -20, W + 20, x => 300 + 6 * fbm1(x / 90, 2), H, '#a6d878', { seed: 2102, rimCol: '#e1f3c8', shadow: 0.14 });
  c.save(); c.translate(0, 26); c.scale(2.25, 2.25); fence(c, 130, 300); c.restore();
  for (const [x, w] of [[470, 60], [560, 46], [880, 56]]) tornPiece(c, ellipsePts(x, 336, w, w * 0.6, 30), '#5fae62', { amp: 2.4, seed: 2110 + x, rimCol: '#a6d8a0', shadow: 0.2 });
  strip(c, -20, W + 20, x => 360 + 4 * fbm1(x / 110, 3), H, '#9bd16f', { seed: 2103, rimCol: '#d8efbb', shadow: 0.18 });
  c.save(); c.translate(30, 470); c.scale(1.55, 1.55); doghouse(c, 0, 0); c.restore();
  bunting(c, -10, 520, 150, 60, ['#e2574a', '#f5c04a', '#7ab6e8', '#8fd09a', '#f2a0c0'], 2104);
  bunting(c, 480, 910, 120, 50, ['#f2a0c0', '#7ab6e8', '#f5c04a', '#e2574a'], 2105);
  for (const [x, y, r, col] of [[300, 210, 26, '#e2574a'], [340, 180, 24, '#f5c04a'], [272, 168, 22, '#7ab6e8']]) balloon(c, x, y, r, col, 250, 352);
  strip(c, -20, W + 20, x => 470 + 4 * fbm1(x / 120, 4), H, '#93cb68', { seed: 2106, rimCol: '#cfe9b1', shadow: 0.12 });
  const rt = rng(2107); for (let k = 0; k < 24; k++) tuft(c, rt() * W, 480 + rt() * 110, 14 + rt() * 8, rt() < 0.5 ? '#78b553' : '#86c15e', 2120 + k);
  for (let k = 0; k < 8; k++) flower(c, 40 + rt() * 820, 500 + rt() * 90, 6, ['#fff7ee', '#f58cbf', '#f8d36a'][k % 3], 2140 + k, false);
}
function pcBdayParkerFront(c, W, H, res) {
  pcBdayParker(c, W, H);
  // a meaty birthday cake with a bone on top, one candle
  cake(c, 560, 560, 1.05, { tiers: [[46, 30, '#c98a5a'], [32, 24, '#d9a070']], icing: '#fff6e8', candles: 1, top: (c, y) => { c.save(); c.translate(-16, y - 2); drawItem(c, 'bone', 0.5); c.restore(); } });
  present(c, 700, 590, 56, 44, '#7ab6e8', '#fff3dc'); present(c, 750, 594, 40, 30, '#f2a0c0', '#f5c04a');
  // the guests: the neighbour's cat (in a hat too), the squirrel with a nut, the sparrow on the roof
  pcParker(c, res, BOX_NCAT, 1.0, p => drawNeighborCat(p, 'blink'), 820, 560, true); partyHat(c, 820, 428, 0.7, 0.18, '#8fd09a', '#fff3dc');
  pcParker(c, res, BOX_SQ, 1.2, p => drawSquirrel(p, 'nibble'), 640, 596);
  pcParker(c, res, { w: 60, h: 60, ox: 30, oy: 48 }, 1.5, p => drawBird(p, 0), 160, 300);
  pcParker(c, res, BOX_SIT, 0.9, p => drawSitB(p, 'happy', 0.25), 380, 596);
  partyHat(c, 404, 428, 1.1, 0.2, '#e2574a', '#f5c04a');
  confetti(c, 200, 120, 880, 420, 60, 2150);
  vignette(c, W, H, '200,170,170', 0.45, 1.05);
}
// big sister's birthday: a picnic in a spring garden
function pcBdaySister(c, W, H) {
  skyBands(c, W, ['#86c6ee', '#9ed0ee', '#bcdcee', '#dcecee', '#f4eee0'], 40, 260, 2200);
  strip(c, -20, W + 20, x => 270 - 40 * Math.exp(-(((x - 650) / 220) ** 2)) + 4 * fbm1(x / 60, 2), H, '#b5dc96', { seed: 2201, shadow: 0.1 });
  strip(c, -20, W + 20, x => 300 - 26 * Math.exp(-(((x - 200) / 200) ** 2)) + 4 * fbm1(x / 60, 3), H, '#9ccf7e', { seed: 2202, shadow: 0.12 });
  for (const [x, y, r] of [[120, 270, 54], [760, 250, 60]]) {                                         // blossoming trees
    pp(c, limb([x, y + 70], [x + 4, y + 10], 9, 7), '#7a5a42', 0.15);
    tornPiece(c, ellipsePts(x, y, r, r * 0.8, 30), '#f4b8c8', { amp: 2.4, seed: 2210 + x, rimCol: '#fde0e8', shadow: 0.18 });
    tornPiece(c, ellipsePts(x - r * 0.3, y - r * 0.4, r * 0.55, r * 0.45, 24), '#f8cad6', { amp: 2, seed: 2220 + x, rim: 0, shadow: 0.1 });
    const rb = rng(2230 + x); for (let k = 0; k < 22; k++) { const a = rb() * TAU, d = Math.sqrt(rb()) * r * 0.85; piece(c, circ(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2.5 + rb() * 2.5), k % 3 ? '#fde4ec' : '#e88aa6', { mul: 0.3 }); }
  }
  strip(c, -20, W + 20, x => 360 + 4 * fbm1(x / 100, 4), H, '#8cc86a', { seed: 2203, rimCol: '#cde8b4', shadow: 0.16 });
  const rf = rng(2204); for (let k = 0; k < 30; k++) flower(c, rf() * W, 380 + rf() * 210, 4 + rf() * 3, ['#fff7ee', '#f58cbf', '#f8d36a', '#c8a6df'][k % 4], 2240 + k, false);
  // the picnic blanket (red gingham) in perspective
  const blanket = poly([[360, 470], [800, 470], [880, 590], [300, 590]]);
  pp(c, blanket, '#fbeeee', 0.2);
  clipped(c, blanket, () => { for (let k = 0; k < 12; k++) { const u = k / 12; piece(c, poly([[lerp(360, 800, u), 470], [lerp(360, 800, u) + 18, 470], [lerp(300, 880, u) + 24, 590], [lerp(300, 880, u), 590]]), 'rgba(226,87,74,0.55)', { mul: 0 }); } for (let k = 0; k < 5; k++) piece(c, rectP(280, 476 + k * 26, 620, 11), 'rgba(226,87,74,0.45)', { mul: 0 }); });
}
function pcBdaySisterFront(c, W, H, res) {
  pcBdaySister(c, W, H);
  cake(c, 640, 552, 1.0, { tiers: [[46, 36, '#fbe6ee']], icing: '#ffffff', candles: 3, top: (c, y) => { for (const dx of [-26, -8, 12, 28]) { pp(c, ell(dx, y + 2, 6, 5), '#e2574a', 0.08); piece(c, ell(dx, y - 3, 3, 1.4), '#5fae5a', { mul: 0.3 }); } } });
  present(c, 770, 576, 48, 38, '#c8a6df', '#fff3dc');
  // a little basket of flowers he picked for her
  pp(c, ell(500, 566, 40, 14), '#c9944e', 0.2); pp(c, rectP(462, 540, 76, 26), '#d9a45e', 0.15); c.save(); c.strokeStyle = '#a8742f'; c.lineWidth = 4; c.beginPath(); c.arc(500, 540, 34, Math.PI, 0); c.stroke(); c.restore();
  for (let k = 0; k < 7; k++) flower(c, 474 + k * 9, 534 - (k % 2) * 6, 7, ['#f58cbf', '#fff7ee', '#f8d36a'][k % 3], 2250 + k, false);
  for (const [x, y, r, col] of [[210, 180, 26, '#f2a0c0'], [250, 150, 24, '#fff3a8'], [176, 140, 22, '#a8d8f0']]) balloon(c, x, y, r, col, 300, 440);
  pcParker(c, res, BOX_SIT, 0.92, p => drawSitB(p, 'happy', 0.2, { mouth: 'gift' }), 300, 594);
  for (const [x, y, col] of [[420, 230, '#f5c04a'], [560, 300, '#fff7ee'], [860, 380, '#c8a6df']]) { for (const d of [-1, 1]) pp(c, ell(x + d * 7, y, 8, 5, d * 0.5), col, 0.1); pp(c, ell(x, y + 1, 1.6, 5), '#5b3f37', 0); }   // butterflies
  confetti(c, 340, 120, 880, 360, 30, 2260);
  vignette(c, W, H, '190,160,180', 0.45, 1.05);
}
// Mommy's birthday: a warm room on a snowy winter evening
function pcBdayMom(c, W, H) {
  piece(c, rectP(0, 0, W, H), '#f4e2c6', { scr: 0.2 });                                              // wallpaper
  for (let x = 30; x < W; x += 60) for (let y = 30; y < 440; y += 60) piece(c, circ(x + ((y / 60) % 2) * 30, y, 4), '#ead0a8', { mul: 0.3 });
  pp(c, rectP(0, 420, W, 14), '#c99a6a', 0.2);                                                       // a dado rail
  piece(c, rectP(0, 434, W, 170), '#e6c49a', { mul: 0.4 });
  // the window: snowy evening outside
  const win = rectP(300, 70, 300, 230);
  pp(c, rectP(286, 56, 328, 258), '#fbf4e8', 0.25);
  clipped(c, win, () => {
    skyBands(c, W, ['#2a3366', '#344080', '#4a5294', '#6a6aa8', '#8a82b8'], 70, 260, 2300);
    for (const [x, w, h] of [[320, 60, 40], [400, 80, 56], [500, 70, 46], [580, 60, 38]]) { pp(c, rectP(x - w / 2, 300 - h, w, h), '#5a5a86', 0.1); pp(c, poly([[x - w / 2 - 6, 300 - h], [x, 300 - h - 22], [x + w / 2 + 6, 300 - h]]), '#eef2fc', 0.1); glow(c, x, 300 - h / 2, 18, '255,200,120', 0.7); piece(c, rectP(x - 6, 300 - h / 2 - 6, 12, 12), '#ffd88a', { mul: 0.2 }); }
    snowPine(c, 360, 300, 60, 2310); snowPine(c, 560, 300, 50, 2311);
    piece(c, rectP(300, 280, 300, 20), '#e8eef8', { mul: 0.2 });
    snowFall(c, W, 320, 2312, 60);
  });
  pp(c, rectP(446, 70, 8, 230), '#fbf4e8', 0.1); pp(c, rectP(300, 180, 300, 8), '#fbf4e8', 0.1);
  for (const side of [-1, 1]) { const x = side < 0 ? 270 : 630; const cur = poly([[x - 26, 50], [x + 26, 50], [x + 18 + side * 10, 330], [x - 18 + side * 10, 330]]); pp(c, cur, '#d9786a', 0.2); clipped(c, cur, () => { for (let k = 0; k < 5; k++) piece(c, rectP(x - 30 + k * 13, 40, 3, 300), '#c4645a', { mul: 0.3 }); }); }
  // string lights along the top, a framed paw print
  for (let i = 0; i < 14; i++) { const u = i / 13, x = lerp(30, 870, u), y = 30 + Math.sin(u * Math.PI * 3) * 10; glow(c, x, y, 14, ['255,200,120', '255,150,150', '170,220,255'][i % 3], 0.8); }
  pp(c, rectP(90, 120, 110, 130), '#c99a6a', 0.25); pp(c, rectP(100, 130, 90, 110), '#fff6e8', 0); pawPrint(c, 145, 190, 1.6, '#e2574a');
  pp(c, rectP(700, 110, 130, 100), '#c99a6a', 0.25); pp(c, rectP(710, 120, 110, 80), '#fff6e8', 0); for (let k = 0; k < 3; k++) piece(c, ell(740 + k * 26, 172, 10, 14), ['#f2a0c0', '#7ab6e8', '#f5c04a'][k], { mul: 0.3 });   // a little drawing of the family
  // the table
  pp(c, rectP(140, 450, 620, 20), '#fbf4ee', 0.25); clipped(c, rectP(140, 450, 620, 80), () => { for (let k = 0; k < 20; k++) piece(c, circ(150 + k * 32, 470, 8), '#fbf4ee', { mul: 0.2 }); });   // lace edge
  pp(c, rectP(150, 470, 18, 140), '#a8743e', 0.2); pp(c, rectP(732, 470, 18, 140), '#a8743e', 0.2);
  glow(c, 450, 300, 360, '255,210,150', 0.25);
}
function pcBdayMomFront(c, W, H, res) {
  pcBdayMom(c, W, H);
  cake(c, 560, 450, 1.0, { tiers: [[50, 34, '#fbe2c0'], [34, 26, '#fbe2c0']], icing: '#ffffff', candles: 5, top: (c, y) => { pp(c, ell(0, y - 2, 8, 6), '#e2574a', 0.08); } });
  // a vase of tulips
  pp(c, poly([[268, 450], [300, 450], [306, 410], [262, 410]]), '#7ab6e8', 0.2);
  for (const [dx, col] of [[-14, '#e2574a'], [0, '#f2a0c0'], [14, '#f5c04a']]) { pp(c, limb([284, 412], [284 + dx, 350], 2, 1.6), '#5f9a52', 0.08); pp(c, union(ell(284 + dx, 342, 9, 12), poly([[275 + dx, 340], [279 + dx, 328], [284 + dx, 336], [289 + dx, 328], [293 + dx, 340]])), col, 0.12); }
  pp(c, ell(450, 590, 260, 22), '#d98a6a', 0.15); pp(c, ell(450, 590, 220, 16), '#e8a87a', 0);     // the rug
  pcParker(c, res, BOX_SIT, 0.92, p => drawSitB(p, 'happy', 0.2, { mouth: 'bouquet' }), 420, 596);
  vignette(c, W, H, '170,120,100', 0.45, 1.05);
}

// ================= MORE PLACES (round 4): Hoi An, Bali, Venice, Santorini, the Netherlands, Paris, ★ Kenya, ★ Antarctica =================
// ---- Hoi An, Vietnam: the old town at night, strings of silk lanterns, little boats on the Thu Bon river ----
function silkLantern(c, x, y, s, col, lit = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (lit) glow(c, 0, 2, 26, '255,190,110', 0.55);
  pp(c, rectP(-1, -20, 2, 6), '#4a3a32', 0.05);
  const body = ell(0, 2, 11, 14); pp(c, body, col, 0.15);
  clipped(c, body, () => { for (const dx of [-6, 0, 6]) piece(c, ell(dx, 2, 1.2, 15), shade(col, 0.8), { mul: 0.3 }); piece(c, ell(-3, -3, 4, 7), 'rgba(255,240,200,0.35)', { mul: 0 }); });
  pp(c, rectP(-6, -14, 12, 3), '#3a2a26', 0.05); pp(c, rectP(-6, 15, 12, 3), '#3a2a26', 0.05);
  pp(c, limb([0, 18], [0, 28], 1.4, 2.4), '#e8b84a', 0.05);
  c.restore();
}
function lanternRow(c, x0, x1, y, sag, n, cols, s = 0.8) {
  c.save(); c.strokeStyle = 'rgba(40,30,30,0.7)'; c.lineWidth = 1.2; c.beginPath();
  for (let i = 0; i <= 30; i++) { const u = i / 30, px = lerp(x0, x1, u), py = y + sag * 4 * u * (1 - u); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; silkLantern(c, lerp(x0, x1, u), y + sag * 4 * u * (1 - u) + 20 * s, s, cols[i % cols.length]); }
}
function hoianHouse(c, x, by, w, h, wall, seed) {
  const r = rng(seed), shut = ['#3f7a6a', '#4a6a9a', '#7a4a3a'][Math.floor(r() * 3)];
  pp(c, rectP(x, by - h, w, h), wall, 0.22);
  clipped(c, rectP(x, by - h, w, h), () => { piece(c, rectP(x, by - h, w, 10), shade(wall, 0.85), { mul: 0.3 }); for (let k = 0; k < 5; k++) piece(c, ell(x + r() * w, by - r() * h, 10 + r() * 14, 5 + r() * 6), shade(wall, 0.9), { mul: 0.2 }); });   // old weathered plaster
  // upstairs: a window with wooden shutters and a little balcony
  const uy = by - h + 26, n = w > 110 ? 2 : 1;
  for (let k = 0; k < n; k++) { const wx = x + w * (n === 1 ? 0.5 : 0.28 + k * 0.44) - 10; glow(c, wx + 10, uy + 12, 22, '255,200,120', 0.55); pp(c, rectP(wx, uy, 20, 24), '#ffd27a', 0.05); pp(c, rectP(wx - 9, uy - 1, 8, 26), shut, 0.08); pp(c, rectP(wx + 21, uy - 1, 8, 26), shut, 0.08); }
  pp(c, rectP(x + 6, uy + 28, w - 12, 4), '#6a3a2a', 0.1); for (let k = 0; k < (w - 12) / 9; k++) piece(c, rectP(x + 8 + k * 9, uy + 32, 2, 10), '#6a3a2a', { mul: 0.3 });
  // downstairs: open wooden doors, warm light inside
  const dw = Math.min(56, w - 24), dx = x + (w - dw) / 2;
  glow(c, dx + dw / 2, by - 24, 40, '255,190,110', 0.6); pp(c, rectP(dx, by - 44, dw, 44), '#f6b85a', 0.05);
  for (const sx of [dx - 2, dx + dw - 10]) pp(c, rectP(sx, by - 46, 12, 46), '#7a4a2a', 0.1);
  // the tiled roof with upturned eaves, lanterns hung beneath
  const roof = poly([[x - 12, by - h + 6], [x + w + 12, by - h + 6], [x + w - 2, by - h - 20], [x + 2, by - h - 20]]); pp(c, roof, '#5a3a32', 0.2);
  clipped(c, roof, () => { for (let k = 0; k < w + 24; k += 7) piece(c, rectP(x - 12 + k, by - h - 22, 2.4, 30), '#3f2824', { mul: 0.4 }); });
  for (const ex of [x - 12, x + w + 12]) pp(c, poly([[ex, by - h + 6], [ex + (ex < x ? -6 : 6), by - h - 2], [ex, by - h + 1]]), '#5a3a32', 0.05);
  const lc = ['#e2574a', '#f5c04a', '#e98a8a', '#4fa07a'];
  for (let k = 0; k < 2; k++) silkLantern(c, x + w * (0.18 + k * 0.64), by - h + 22, 0.55, lc[(Math.floor(r() * 4) + k) % 4]);
}
function lampBoat(c, x, y, s, col, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  pp(c, poly([[-60, -8], [56, -8], [70, -18], [52, 6], [-46, 6], [-66, -16]]), col, 0.2); piece(c, rectP(-56, -8, 108, 3), '#e8c47a', { mul: 0.3 });
  pp(c, poly([[-16, -8], [-16, -30], [18, -30], [22, -8]]), '#3a2a26', 0.1);
  for (const dx of [-40, 34]) silkLantern(c, dx, -32, 0.6, dx < 0 ? '#e2574a' : '#f5c04a');
  c.restore();
}
function pcHoiAn(c, W, H) {
  skyBands(c, W, ['#1b2350', '#26306a', '#353f80', '#4a4a8e', '#6a5a96'], 40, 220, 2400);
  const rs = rng(2401); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,246,214,${0.3 + rs() * 0.5})`; c.beginPath(); c.arc(rs() * W, rs() * 160, 0.6 + rs(), 0, TAU); c.fill(); }
  glow(c, 760, 90, 80, '255,240,200', 0.5); tornPiece(c, ellipsePts(760, 90, 22, 22, 30), '#fff2c4', { amp: 1, seed: 2402, shadow: 0, rimCol: '#fffbe8' });
  const cols = ['#f2c14a', '#e9b04a', '#f0cc66', '#e6a84a', '#f4d27a'], r = rng(2403);
  let x = -20; while (x < W) { const w = 100 + r() * 50, h = 120 + r() * 40; hoianHouse(c, x, 340, w, h, cols[Math.floor(r() * cols.length)], 2410 + x | 0); x += w + 14; }
  lanternRow(c, -20, 480, 70, 46, 8, ['#e2574a', '#f5c04a', '#4fa07a', '#e98a8a', '#5b8ed1'], 1.05);
  lanternRow(c, 420, 920, 56, 56, 8, ['#f5c04a', '#e2574a', '#c86ad0', '#4fa07a', '#f08a3c'], 1.05);
  strip(c, -20, W + 20, x => 346 + 2 * fbm1(x / 90, 3), H, '#9a8a70', { seed: 2404, rimCol: '#c8b894', shadow: 0.15 });
  strip(c, -20, W + 20, x => 362 + 1.5 * fbm1(x / 80, 4), H, '#2a3870', { seed: 2405, rimCol: '#4a5aa0', amp: 1.5, shadow: 0.12 });
  for (const gx of [120, 260, 420, 600, 780]) wavyGlints(c, gx, 380, 4, 30, 2406 + gx, '#ffd98a', '#f6b06a');
  lampBoat(c, 640, 430, 0.9, '#4a6a9a', false); lampBoat(c, 200, 470, 1.0, '#6a4a3a', true);
  const rf = rng(2407); for (let k = 0; k < 10; k++) { const fx = rf() * W, fy = 400 + rf() * 120; glow(c, fx, fy, 16, '255,200,120', 0.7); pp(c, poly([[fx - 7, fy], [fx, fy - 8], [fx + 7, fy], [fx, fy + 3]]), ['#e2574a', '#f5c04a', '#f2a0c0'][k % 3], 0.05); }   // little floating candle lanterns
  strip(c, -20, W + 20, x => 520 + 3 * fbm1(x / 120, 5), H, '#8a7a6a', { seed: 2408, rimCol: '#b8a890', shadow: 0.22 });
  for (let k = 0; k < 9; k++) piece(c, rectP(-20, 536 + k * 9, W + 40, 1.3), '#6e6052', { mul: 0.4 });
}
function pcHoiAnFront(c, W, H, res) {
  pcHoiAn(c, W, H);
  pcParker(c, res, BOX_SIT, 0.86, p => drawSitB(p, 'happy', 0.15, { pack: true, mouth: 'lantern' }), 460, 590);
  vignette(c, W, H, '60,50,100', 0.42, 1.0);
}

// ---- Bali, Indonesia: rice terraces in the morning, coconut palms, a swing hung from a palm ----
function pcBali(c, W, H) {
  skyBands(c, W, ['#9fd0ee', '#b4daee', '#cfe6ea', '#e6efe0', '#f4eed6'], 40, 200, 2500);
  // the volcano in the haze
  tornPiece(c, [[380, 210], [560, 80], [600, 76], [790, 210]], '#a8b8b8', { amp: 2, seed: 2501, rim: 0, shadow: 0.06 });
  c.save(); c.globalAlpha = 0.5; strip(c, -20, W + 20, x => 196 + 4 * Math.sin(x / 70), H, '#f4f6f0', { seed: 2502, rim: 0, shadow: 0, amp: 3 }); c.restore();
  // terraces: many narrow steps that all follow the same contour of the hill, each with a bright lip and a dark riser
  const greens = ['#a8d67a', '#94cc6a', '#b4dc86', '#86c45e', '#9ed072', '#7cbc56', '#a2d276', '#72b450', '#94ca66', '#68aa48', '#8cc462', '#5fa244', '#84be5c', '#58983e'];
  const hill = x => 46 * Math.sin(x / 210 + 0.5) + 18 * Math.sin(x / 85 + 1.7);
  for (let i = 0; i < greens.length; i++) {
    const y0 = 214 + i * 27 + i * i * 0.9, k = 0.55 + i * 0.05, wet = i % 4 === 2;
    strip(c, -40, W + 40, x => y0 + hill(x) * k + 1.5 * fbm1(x / 50, i), H, wet ? '#9ccab8' : greens[i], { seed: 2510 + i, rimCol: '#e0f4b8', rimA: 0.95, shadow: 0.28, amp: 1.5 });
    const rr = rng(2520 + i); if (!wet) for (let j = 0; j < 26; j++) { const x = rr() * W, y = y0 + hill(x) * k + 8 + rr() * 12; piece(c, slab([x, y], [x + 1, y - 5 - i * 0.3], 1.3), shade(greens[i], 0.8), { mul: 0.3 }); }   // rows of rice plants
    else wavyGlints(c, 200 + rr() * 500, y0 + 14, 2, 60, 2540 + i, '#ffffff', '#d6f0ea');                                            // a flooded terrace catching the sky
  }
  palm(c, 70, 330, 220, 1.2, 2530); palm(c, 830, 360, 180, 1.0, 2531); palm(c, 760, 300, 140, 0.8, 2532);
}
function canangSari(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  pp(c, poly([[-18, -4], [18, -4], [14, 6], [-14, 6]]), '#9ac46a', 0.2);
  for (const [dx, col] of [[-10, '#fff7ee'], [-3, '#f5c04a'], [4, '#e2574a'], [11, '#c86ad0']]) for (const dy of [-8, -12]) piece(c, circ(dx + (dy === -12 ? 3 : 0), dy, 3.4), col, { mul: 0.3 });
  pp(c, slab([4, -10], [8, -24], 1.2), '#8a6a4a', 0.05); c.save(); c.globalAlpha = 0.5; for (let k = 0; k < 3; k++) { c.strokeStyle = '#f6f2ea'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(8, -24 - k * 8); c.quadraticCurveTo(14, -30 - k * 8, 8, -34 - k * 8); c.stroke(); } c.restore();   // a stick of incense
  c.restore();
}
function pcBaliFront(c, W, H, res) {
  pcBali(c, W, H);
  // the swing hangs from a big coconut palm leaning right over the terraces
  const bz = u => { const P0 = [880, 640], P1 = [820, 200], P2 = [640, 40], P3 = [420, 70], v = 1 - u; return [v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]]; };
  for (let i = 0; i < 24; i++) { const a = bz(i / 24), b = bz((i + 1) / 24), w = lerp(22, 11, i / 24); pp(c, limb(a, b, w, w * 0.94), i % 3 ? '#8a6a42' : '#7a5a38', 0.12); }
  const top = bz(1); for (let i = 0; i < 8; i++) leaf(c, top[0], top[1], 70, 11, Math.PI * (0.75 + i * 0.22), i % 2 ? '#4f8a4a' : '#5f9a52');
  for (let i = 0; i < 3; i++) pp(c, circ(top[0] + 8 + i * 9, top[1] + 10, 7), '#6a8a3a', 0.12);           // coconuts
  const sx = 520, seat = 470, ropeTop = x => { let best = bz(0); for (let i = 0; i <= 60; i++) { const p = bz(i / 60); if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p; } return best; };
  for (const dx of [-44, 44]) { const t = ropeTop(sx + dx * 0.8); pp(c, slab([t[0], t[1] + 6], [sx + dx, seat], 3), '#c9a46a', 0.12); }
  pcParker(c, res, BOX_SIT, 0.78, p => drawSitB(p, 'happy', 0.2, { pack: true }), sx - 4, seat - 4);
  pp(c, rectP(sx - 56, seat - 6, 112, 12), '#a8743e', 0.25); piece(c, rectP(sx - 56, seat - 6, 112, 3), '#c8945e', { mul: 0.3 });
  canangSari(c, 230, 584, 2.0); canangSari(c, 140, 592, 1.5);
  vignette(c, W, H, '150,170,140', 0.45, 1.05);
}

// ---- Venice, Italy: a canal between pastel palazzi, a little arched bridge, a gondola ----
function palazzo(c, x, by, w, h, col, seed) {
  pp(c, rectP(x, by - h, w, h), col, 0.2);
  const r = rng(seed), rows = Math.floor(h / 46), cols = Math.max(2, Math.floor(w / 30));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const wx = x + 10 + j * (w - 20) / cols + 3, wy = by - h + 18 + i * 46, ww = (w - 20) / cols - 6, wh = 26;
    const win = new Path2D(); win.moveTo(wx, wy + wh); win.lineTo(wx, wy + ww / 2); win.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); win.lineTo(wx + ww, wy + wh); win.closePath();
    pp(c, win, '#4a5a6a', 0.05); piece(c, rectP(wx - 2, wy + wh, ww + 4, 3), '#f6efe2', { mul: 0.3 });
    if (r() < 0.3) for (let f = 0; f < 3; f++) piece(c, circ(wx + 3 + f * (ww - 6) / 2, wy + wh + 3, 2.4), ['#e2574a', '#f2a0c0', '#fff7ee'][f], { mul: 0.3 });   // window-box flowers
  }
  pp(c, rectP(x - 3, by - h - 6, w + 6, 7), shade(col, 0.85), 0.1);
}
function gondola(c, x, y, s, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  const hull = new Path2D(); hull.moveTo(-170, -24); hull.quadraticCurveTo(-120, 10, 0, 10); hull.quadraticCurveTo(130, 10, 176, -38); hull.lineTo(170, -42); hull.quadraticCurveTo(120, -6, 0, -8); hull.quadraticCurveTo(-110, -8, -164, -30); hull.closePath();
  pp(c, hull, '#22222a', 0.25); piece(c, slab([-150, -14], [150, -16], 2), '#5a4a3a', { mul: 0.3 });
  pp(c, poly([[176, -38], [190, -60], [186, -44], [196, -50], [186, -34]]), '#d8d0c0', 0.1);                      // the ferro on the prow
  pp(c, rectP(-40, -24, 70, 14), '#a8322e', 0.12); for (let k = 0; k < 4; k++) piece(c, circ(-30 + k * 17, -18, 2), ARCH.gold, { mul: 0.3 });   // a red cushioned seat
  c.restore();
}
function pcVenice(c, W, H) {
  skyBands(c, W, ['#8cc4ea', '#a4d0ec', '#c4dcea', '#e6e4d4', '#f6dcb8'], 40, 180, 2600);
  const cols = ['#e8a87a', '#f2c88a', '#d98a7a', '#f4dcb0', '#e8b0a0', '#d9b88a'], r = rng(2601);
  let x = -30; while (x < 330) { const w = 70 + r() * 40, h = 190 + r() * 80; palazzo(c, x, 380, w, h, cols[Math.floor(r() * cols.length)], 2610 + x); x += w + 2; }
  x = 570; while (x < W + 30) { const w = 70 + r() * 40, h = 190 + r() * 80; palazzo(c, x, 380, w, h, cols[Math.floor(r() * cols.length)], 2620 + x); x += w + 2; }
  // the far end of the canal: a campanile and a dome in the haze
  pp(c, rectP(430, 150, 26, 210), '#c8a090', 0.1); pp(c, poly([[426, 152], [443, 110], [460, 152]]), '#8a9a8a', 0.1);
  const dome = new Path2D(); dome.moveTo(470, 300); dome.arc(510, 300, 40, Math.PI, 0); dome.closePath(); pp(c, dome, '#b0c0c4', 0.1); pp(c, rectP(466, 300, 88, 60), '#d8c8b0', 0.1);
  // the little stone bridge
  const br = new Path2D(); br.moveTo(320, 380); br.lineTo(320, 330); br.quadraticCurveTo(450, 270, 580, 330); br.lineTo(580, 380); br.lineTo(552, 380); br.quadraticCurveTo(450, 300, 348, 380); br.closePath();
  pp(c, br, '#f0e6d4', 0.25); for (let k = 0; k < 9; k++) { const u = k / 8, px = lerp(330, 570, u), py = 330 - Math.sin(u * Math.PI) * 30; pp(c, rectP(px - 2, py - 18, 4, 18), '#e6dac4', 0.05); } pp(c, slab([322, 314], [450, 282], 4), '#e6dac4', 0.05); pp(c, slab([450, 282], [578, 314], 4), '#e6dac4', 0.05);
  // the canal
  strip(c, -20, W + 20, x => 380 + 1.5 * fbm1(x / 80, 2), H, '#3f9a9a', { seed: 2602, rimCol: '#9ad8d0', amp: 1.5, shadow: 0.1 });
  wavyGlints(c, 450, 400, 6, 140, 2603, '#ffffff', '#c8ecec');
  for (const [px, col] of [[150, '#5b8ed1'], [190, '#5b8ed1'], [720, '#e2574a'], [760, '#e2574a']]) { pp(c, rectP(px - 4, 330, 8, 150), '#f6efe2', 0.15); clipped(c, rectP(px - 4, 330, 8, 150), () => { for (let k = 0; k < 8; k++) piece(c, slab([px - 6, 336 + k * 20], [px + 6, 344 + k * 20], 5), col, { mul: 0.3 }); }); }   // striped mooring poles
}
function pcVeniceFront(c, W, H, res) {
  pcVenice(c, W, H);
  gondola(c, 470, 560, 1.15, false);
  pcParker(c, res, BOX_SIT, 0.8, p => drawSitB(p, 'happy', 0.15, { pack: true, scarf: true }), 560, 530);
  vignette(c, W, H, '120,150,160', 0.45, 1.05);
}

// ---- Santorini, Greece: white houses tumbling down the cliff, blue domes, the Aegean at sunset ----
function whiteHouse(c, x, by, w, h, seed) {
  const r = rng(seed); pp(c, rectP(x, by - h, w, h), '#fbf8f2', 0.22); piece(c, rectP(x + w * 0.65, by - h, w * 0.35, h), '#e8e4ec', { mul: 0.3 });
  if (r() < 0.8) pp(c, rectP(x + w * 0.3, by - h * 0.6, w * 0.22, h * 0.36), r() < 0.5 ? '#3a6ab0' : '#5a8ad0', 0.05);
  if (r() < 0.5) pp(c, rectP(x + w * 0.66, by - h * 0.7, w * 0.16, h * 0.2), '#3a6ab0', 0.05);
}
function blueDome(c, x, by, r) {
  pp(c, rectP(x - r, by - r * 0.7, r * 2, r * 0.7), '#fbf8f2', 0.2);
  const d = new Path2D(); d.moveTo(x - r, by - r * 0.7); d.arc(x, by - r * 0.7, r, Math.PI, 0); d.closePath(); pp(c, d, '#2f63b8', 0.2);
  piece(c, ell(x - r * 0.35, by - r * 1.2, r * 0.25, r * 0.4, -0.5), '#6a96e0', { mul: 0.2 });
  pp(c, slab([x, by - r * 1.7], [x, by - r * 2.2], 2), '#fbf8f2', 0.05); pp(c, slab([x - 5, by - r * 2], [x + 5, by - r * 2], 2), '#fbf8f2', 0.05);
}
function pcSantorini(c, W, H) {
  skyBands(c, W, ['#6a6aa8', '#a07aae', '#e092a0', '#f4ae86', '#f8d08e'], 40, 300, 2700);
  glow(c, 650, 290, 280, '255,190,130', 0.6); tornPiece(c, ellipsePts(650, 292, 34, 34, 40), '#ffd98a', { amp: 1.2, seed: 2701, shadow: 0, rimCol: '#fff3cc' });
  tornPiece(c, [[700, 300], [780, 270], [900, 284], [920, 310], [700, 310]], '#7a6a8a', { amp: 2, seed: 2702, rim: 0, shadow: 0.06 });   // an island far off
  strip(c, -20, W + 20, x => 304 + 1.5 * fbm1(x / 70, 2), H, '#3a5a9a', { seed: 2703, rimCol: '#f4b080', amp: 1.5, shadow: 0.1 });
  wavyGlints(c, 650, 320, 6, 120, 2704, '#ffd98a', '#f6b06a');
  // the cliff and the village tumbling down it
  const cliff = x => 120 + x * 0.42 + 20 * Math.sin(x / 70);
  tornPiece(c, [[-20, 120], ...[...Array(13)].map((_, i) => [i * 40, cliff(i * 40)]), [480, 600], [-20, 600]], '#b8826a', { amp: 3, seed: 2705, rimCol: '#d8a080', shadow: 0.2 });
  // the village: rows of white houses stepping down the cliff, back rows first
  const r = rng(2706);
  for (let row = 0; row < 7; row++) for (let x = -30 + (row % 2) * 26; x < 470; x += 46 + r() * 16) {
    const base = cliff(x + 20) + 6 + row * 34; if (base > 470 || base < 110) continue;
    whiteHouse(c, x, base, 48 + r() * 16, 36 + r() * 16, 2710 + row * 40 + x | 0);
    if (r() < 0.25) pp(c, rectP(x - 2, base - 2, 56, 5), '#f2eee8', 0.08);                                   // a terrace ledge
  }
  blueDome(c, 120, 250, 32); blueDome(c, 330, 352, 26); blueDome(c, 230, 420, 22);
  pp(c, rectP(250, 210, 32, 54), '#fbf8f2', 0.2); pp(c, poly([[246, 212], [266, 182], [286, 212]]), '#2f63b8', 0.15); pp(c, rectP(260, 220, 12, 16), '#4a5a6a', 0);   // a little bell tower
  // the whitewashed terrace and steps in front
  strip(c, -20, W + 20, x => 470 + 2 * fbm1(x / 120, 3), H, '#f6f2ec', { seed: 2707, rimCol: '#ffffff', shadow: 0.22 });
  for (let k = 0; k < 4; k++) pp(c, rectP(560 + k * 24, 470 - k * 22, 340 - k * 24, 24), '#f2eee8', 0.15);
  const bg = rng(2708); for (let k = 0; k < 26; k++) piece(c, circ(20 + bg() * 160, 440 + bg() * 40, 4 + bg() * 4), k % 3 ? '#e8509a' : '#f27ab4', { mul: 0.3 });   // bougainvillea over the wall
  for (let k = 0; k < 6; k++) leaf(c, 30 + k * 26, 470, 18, 5, -1.2 + k * 0.2, '#4f8a4a');
}
function pcSantoriniFront(c, W, H, res) {
  pcSantorini(c, W, H);
  pp(c, poly([[196, 540], [236, 540], [232, 580], [200, 580]]), '#3a6ab0', 0.2); for (let k = 0; k < 6; k++) piece(c, circ(200 + k * 7, 532 - (k % 2) * 7, 6), '#e8509a', { mul: 0.3 });   // a blue pot of flowers
  pcParker(c, res, BOX_WAVE, 0.92, p => drawWaveB(p, 1, { pack: true }), 440, 590);
  vignette(c, W, H, '150,110,140', 0.45, 1.05);
}

// ---- the Netherlands: stripes of tulips running to the horizon, windmills by a canal ----
function windmill(c, x, by, s, rot) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, poly([[-26, 0], [-16, -110], [16, -110], [26, 0]]), '#7a5a4a', 0.25); pp(c, poly([[-18, -110], [0, -134], [18, -110]]), '#4a3a3a', 0.2);
  pp(c, rectP(-8, -30, 16, 30), '#4a3a32', 0); pp(c, rectP(-26, -48, 52, 5), '#5a4a3a', 0.1);
  c.save(); c.translate(0, -112); c.rotate(rot);
  for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); pp(c, rectP(-3, -86, 6, 86), '#e6dccc', 0.12); pp(c, rectP(3, -82, 16, 64), '#f6efe2', 0.1); clipped(c, rectP(3, -82, 16, 64), () => { for (let k = 0; k < 6; k++) piece(c, rectP(3, -80 + k * 11, 16, 1.4), '#b8ab98', { mul: 0.4 }); }); c.restore(); }
  pp(c, circ(0, 0, 6), '#4a3a32', 0.1); c.restore(); c.restore();
}
function pcHolland(c, W, H) {
  skyBands(c, W, ['#78bce8', '#92c8ec', '#b2d8ee', '#d6eaf0', '#eef4ec'], 40, 250, 2800);
  for (const [x, y, w] of [[180, 90, 80], [600, 60, 100], [820, 130, 60]]) tornPiece(c, ellipsePts(x, y, w, w * 0.3, 30), '#ffffff', { amp: 2.5, seed: 2801 + x, rimCol: '#ffffff', shadow: 0.08, mul: 0.5 });
  strip(c, -20, W + 20, x => 262 + 2 * fbm1(x / 70, 2), H, '#8cc86a', { seed: 2802, rimCol: '#c8e8a8', shadow: 0.1 });
  windmill(c, 700, 268, 0.95, 0.3); windmill(c, 820, 262, 0.6, 0.9); windmill(c, 120, 264, 0.5, 0.6);
  strip(c, -20, W + 20, x => 272 + 1 * fbm1(x / 60, 3), H, '#5a9ac8', { seed: 2803, rimCol: '#b8e0f0', amp: 1, shadow: 0.08 });   // the canal
  strip(c, -20, W + 20, x => 282 + 1.5 * fbm1(x / 60, 4), H, '#7cbc58', { seed: 2804, rimCol: '#b8e09a', shadow: 0.12 });
  // tulip stripes running to a point on the horizon
  const vx = 450, vy = 270, cols = ['#e2574a', '#f5c04a', '#f2a0c0', '#9a6ad0', '#fff7ee', '#e2574a', '#f08a3c', '#f2a0c0'], n = 16;
  for (let i = 0; i < n; i++) {
    const a0 = lerp(-1400, 2300, i / n), a1 = lerp(-1400, 2300, (i + 0.62) / n), col = cols[i % cols.length];
    pp(c, poly([[vx + (a0 - vx) * 0.01, 290], [vx + (a1 - vx) * 0.01, 290], [a1, 620], [a0, 620]]), col, 0.08, { mul: 0.45 });
    const g0 = lerp(-1400, 2300, (i + 0.62) / n), g1 = lerp(-1400, 2300, (i + 1) / n);
    piece(c, poly([[vx + (g0 - vx) * 0.01, 290], [vx + (g1 - vx) * 0.01, 290], [g1, 620], [g0, 620]]), '#5f9a4a', { mul: 0.4 });
    const rr = rng(2810 + i); for (let k = 0; k < 7; k++) { const u = 0.45 + rr() * 0.55, y = lerp(290, 620, u), ax = lerp(vx + (a0 - vx) * 0.01, a0, u), bx = lerp(vx + (a1 - vx) * 0.01, a1, u), tx = lerp(ax, bx, 0.2 + rr() * 0.6), sz = 3 + u * 7; pp(c, poly([[tx - sz, y], [tx - sz * 0.8, y - sz * 1.5], [tx, y - sz * 1.1], [tx + sz * 0.8, y - sz * 1.5], [tx + sz, y], [tx, y + sz * 0.6]]), shade(col, 1.08), 0.08); }   // a few tulip heads, bigger nearer
  }
}
function pcHollandFront(c, W, H, res) {
  pcHolland(c, W, H);
  pcParker(c, res, BOX_LIE, 0.88, p => drawLieB(p, 'happy', { headRot: -0.06 }), 400, 576);
  for (const [x, y, col] of [[566, 548, '#f2a0c0'], [540, 520, '#e2574a'], [300, 560, '#f5c04a']]) { const s = 9; pp(c, poly([[x - s, y], [x - s * 0.8, y - s * 1.5], [x, y - s * 1.1], [x + s * 0.8, y - s * 1.5], [x + s, y], [x, y + s * 0.6]]), col, 0.15); pp(c, limb([x, y + 4], [x, y + 30], 2, 1.6), '#5f9a4a', 0.08); }
  piece(c, ell(470, 506, 5, 2.6, 0.4), '#f2a0c0', { mul: 0.3 });                                 // a petal on his nose
  vignette(c, W, H, '140,160,170', 0.45, 1.05);
}

// ---- Paris, France: the Eiffel Tower at dusk, the Seine, a café table with a croissant ----
function eiffel(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  const col = '#6a4a4a', leg = (d) => { const p = new Path2D(); p.moveTo(d * 70, 0); p.quadraticCurveTo(d * 30, -90, d * 12, -190); p.lineTo(d * 4, -190); p.quadraticCurveTo(d * 20, -90, d * 46, 0); p.closePath(); return p; };
  for (const d of [-1, 1]) pp(c, leg(d), col, 0.15);
  const arch = new Path2D(); arch.moveTo(-56, -6); arch.quadraticCurveTo(0, -80, 56, -6); arch.lineTo(50, -6); arch.quadraticCurveTo(0, -66, -50, -6); arch.closePath(); pp(c, arch, col, 0.05);
  pp(c, rectP(-46, -86, 92, 8), col, 0.1); pp(c, rectP(-20, -196, 40, 7), col, 0.1);
  pp(c, poly([[-12, -196], [-4, -330], [4, -330], [12, -196]]), col, 0.15); pp(c, rectP(-7, -336, 14, 6), col, 0.05); pp(c, slab([0, -336], [0, -360], 2), col, 0);
  c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 1; for (let y = -20; y > -320; y -= 14) { c.beginPath(); c.moveTo(-60 * (1 + y / 330), y); c.lineTo(60 * (1 + y / 330), y - 10); c.stroke(); }
  for (let k = 0; k < 20; k++) glow(c, (k % 2 ? 1 : -1) * (6 + (k % 5) * 8) * (1 - k / 24), -20 - k * 15, 6, '255,220,150', 0.6);   // evening sparkle
  c.restore();
}
function pcParis(c, W, H) {
  skyBands(c, W, ['#5a5aa0', '#8a6aaa', '#c886a6', '#eea898', '#f6c8a0'], 40, 300, 2900);
  // Haussmann rooftops along the river
  const r = rng(2901);
  for (let x = -20; x < W; ) { const w = 60 + r() * 50, h = 60 + r() * 30; pp(c, rectP(x, 320 - h, w, h), '#d8c0a8', 0.12); pp(c, poly([[x - 4, 320 - h], [x + w + 4, 320 - h], [x + w - 8, 300 - h], [x + 8, 300 - h]]), '#7a8aa0', 0.1); for (let k = 0; k < Math.floor(w / 16); k++) { glow(c, x + 10 + k * 16, 340 - h * 0.5, 8, '255,200,120', 0.4); piece(c, rectP(x + 7 + k * 16, 332 - h * 0.6, 6, 10), '#ffd88a', { mul: 0.2 }); } x += w + 4; }
  eiffel(c, 640, 330, 0.9);
  strip(c, -20, W + 20, x => 332 + 1.5 * fbm1(x / 80, 2), H, '#4a5a8a', { seed: 2902, rimCol: '#e8a0a0', amp: 1.5, shadow: 0.1 });   // the Seine
  wavyGlints(c, 640, 350, 5, 100, 2903, '#ffd98a', '#f6b06a');
  const brg = new Path2D(); brg.moveTo(-20, 360); brg.lineTo(360, 360); brg.lineTo(360, 374); for (let k = 0; k < 4; k++) { const a = 360 - k * 95; brg.lineTo(a, 374); brg.quadraticCurveTo(a - 47, 340, a - 95, 374); } brg.lineTo(-20, 374); brg.closePath(); pp(c, brg, '#c8b8a0', 0.2);
  for (let k = 0; k < 5; k++) { pp(c, rectP(20 + k * 80, 330, 4, 30), '#3a3a4a', 0.05); glow(c, 22 + k * 80, 328, 14, '255,210,140', 0.8); pp(c, circ(22 + k * 80, 328, 4), '#ffe0a0', 0); }   // lamps on the bridge
  // the café pavement
  strip(c, -20, W + 20, x => 430 + 2 * fbm1(x / 120, 3), H, '#b8a898', { seed: 2904, rimCol: '#d8c8b8', shadow: 0.2 });
  for (let k = 0; k < 8; k++) for (let j = 0; j < 22; j++) piece(c, rectP(j * 44 - (k % 2) * 22, 446 + k * 20, 40, 1.4), '#9a8a7a', { mul: 0.4 });
  // a red awning in the top corner
  const aw = poly([[-10, 0], [300, 0], [270, 70], [-10, 70]]); pp(c, aw, '#c8322e', 0.25); clipped(c, aw, () => { for (let k = 0; k < 10; k++) piece(c, rectP(k * 40, 0, 20, 80), '#f6efe2', { mul: 0.3 }); });
  for (let k = 0; k < 9; k++) { const p = new Path2D(); p.moveTo(k * 32, 70); p.arc(k * 32 + 16, 70, 16, Math.PI, 0, true); p.closePath(); pp(c, p, k % 2 ? '#f6efe2' : '#c8322e', 0.1); }
}
function bistroTable(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-3, -90, 6, 90), '#3a3a40', 0.15); pp(c, ell(0, -2, 26, 5), '#3a3a40', 0.1); pp(c, ell(0, -92, 56, 12), '#e8e0d4', 0.22); piece(c, ell(0, -94, 50, 8), '#f6f2ea', { mul: 0.3 });
  c.save(); c.translate(-18, -98); drawItem(c, 'croissant', 0.9); c.restore();
  pp(c, poly([[14, -98], [34, -98], [32, -118], [16, -118]]), '#fbf8f2', 0.15); pp(c, ell(24, -118, 9, 3), '#6a3a2a', 0); pp(c, ell(26, -96, 16, 3.5), '#fbf8f2', 0.05);   // a little cup of coffee
  c.restore();
}
// his red beret, drawn in head space: on the crown between his ears, tipped to one side
function beretOn(c) {
  c.save(); c.translate(-4, -62); c.rotate(-0.24);
  pp(c, ell(0, 4, 40, 9), '#a82a26', 0.25);                                                     // the band, just under the crown
  pp(c, union(ell(-6, -6, 46, 15), ell(-10, -12, 36, 13)), '#c8322e', 0.2);                    // the soft top, a little floppy to one side
  piece(c, ell(-18, -15, 18, 5, -0.15), '#e05a50', { mul: 0.3 });
  pp(c, slab([-2, -22], [1, -31], 3.4), '#9a2420', 0.05);                                       // the little stalk
  c.restore();
}
function pcParisFront(c, W, H, res) {
  pcParis(c, W, H);
  bistroTable(c, 650, 590, 1.2);
  pcParker(c, res, BOX_SIT, 0.86, p => drawSitB(p, 'happy', 0.2, { pack: true, mouth: 'croissant', hat: beretOn }), 420, 594);
  vignette(c, W, H, '130,100,140', 0.45, 1.05);
}

// ---- ★ Kenya: the Maasai Mara at sunset, flat-topped acacias, giraffes, Kilimanjaro far away ----
function acacia(c, x, by, s, col) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, union(limb([0, 0], [-4, -60], 5, 3.5), limb([-4, -50], [-34, -84], 3, 2), limb([-2, -56], [30, -86], 3, 2)), col, 0.1);
  for (const [dx, dy, w] of [[-30, -90, 46], [24, -94, 40], [0, -98, 34]]) tornPiece(c, ellipsePts(dx, dy, w, 8, 22), col, { amp: 2, seed: 2950 + dx, rim: 0, shadow: 0.08 });
  c.restore();
}
function giraffe(c, x, by, s, col, flip) {
  c.save(); c.translate(x, by); c.scale(flip ? -s : s, s);
  const p = new Path2D(); p.moveTo(-22, 0); p.lineTo(-20, -40); p.quadraticCurveTo(-14, -60, 10, -56); p.lineTo(22, -130); p.lineTo(34, -134); p.lineTo(40, -126); p.lineTo(28, -124); p.lineTo(20, -52); p.lineTo(20, 0); p.lineTo(16, 0); p.lineTo(14, -36); p.lineTo(-12, -38); p.lineTo(-16, 0); p.closePath();
  piece(c, p, col, { mul: 0.4 }); pp(c, slab([26, -134], [24, -142], 1.6), col, 0); pp(c, slab([30, -134], [30, -142], 1.6), col, 0);
  c.restore();
}
function pcKenya(c, W, H) {
  skyBands(c, W, ['#5a3a6a', '#9a4a6a', '#e0705a', '#f4a24a', '#f8cc6a'], 40, 300, 3000);
  glow(c, 470, 300, 340, '255,170,90', 0.6); tornPiece(c, ellipsePts(470, 300, 70, 70, 50), '#ffcf6a', { amp: 1.5, seed: 3001, shadow: 0, rimCol: '#fff0b0' });
  tornPiece(c, [[600, 312], [720, 250], [760, 246], [800, 254], [900, 312]], '#a86a6a', { amp: 2, seed: 3002, rim: 0, shadow: 0.06 }); piece(c, poly([[714, 254], [760, 244], [800, 254], [780, 262], [760, 258], [736, 264]]), '#f6e0d8', { mul: 0.2 });   // Kilimanjaro, snow on top
  strip(c, -20, W + 20, x => 312 + 2 * fbm1(x / 80, 2), H, '#c8784a', { seed: 3003, rim: 0, shadow: 0.08 });
  const sil = '#3a2430';
  acacia(c, 160, 330, 1.2, sil); acacia(c, 800, 340, 0.9, sil); acacia(c, 380, 318, 0.6, sil);
  giraffe(c, 560, 330, 1.1, sil, false); giraffe(c, 610, 334, 0.7, sil, false); giraffe(c, 260, 326, 0.9, sil, true);
  for (let i = 0; i < 6; i++) bird(c, 300 + i * 40 + (i % 2) * 14, 170 + Math.sin(i) * 20, 0.9, sil);
  // the long golden grass, layer on layer
  for (const [y, col, seed] of [[340, '#d8964a', 3004], [400, '#e6a84e', 3005], [470, '#eab85a', 3006]]) {
    strip(c, -20, W + 20, x => y + 4 * fbm1(x / 60, seed), H, col, { seed, rimCol: '#f8d890', shadow: 0.18 });
    const rr = rng(seed + 50); for (let k = 0; k < 60; k++) { const x = rr() * W, h = 14 + rr() * 22; piece(c, poly([[x - 2, y + 6], [x + rr() * 6 - 3, y - h], [x + 2, y + 6]]), shade(col, rr() < 0.5 ? 0.86 : 1.1), { mul: 0.3 }); }
  }
}
function pcKenyaFront(c, W, H, res) {
  pcKenya(c, W, H);
  pcParker(c, res, BOX_BACK, 0.84, p => drawBackSitB(p, { pack: true }), 470, 588);
  const rr = rng(3010); for (let k = 0; k < 30; k++) { const x = 330 + rr() * 280, h = 20 + rr() * 30; piece(c, poly([[x - 2, 600], [x + rr() * 8 - 4, 600 - h], [x + 2, 600]]), rr() < 0.5 ? '#d8a050' : '#f0c870', { mul: 0.3 }); }   // grass in front of him
  vignette(c, W, H, '150,80,80', 0.42, 1.0);
}

// ---- ★ Antarctica: icebergs, a line of penguins, a fluffy grey chick ----
function iceberg(c, pts, seed) {
  const p = tornPiece(c, pts, '#f4f8fc', { amp: 1.5, seed, rimCol: '#ffffff', shadow: 0.15 });
  clipped(c, p, () => { const xs = pts.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = pts.map(q => q[1]), y0 = Math.min(...ys); piece(c, poly([[lerp(x0, x1, 0.55), y0], [x1 + 10, y0], [x1 + 10, 700], [lerp(x0, x1, 0.4), 700]]), '#bcd8ec', { mul: 0.2 }); piece(c, rectP(x0 - 10, Math.max(...ys) - 12, x1 - x0 + 20, 20), '#9ac4e0', { mul: 0.2 }); });
}
function penguin(c, x, by, s, flip, k = 0) {
  c.save(); c.translate(x, by); c.scale(flip ? -s : s, s);
  for (const d of [-1, 1]) pp(c, ell(d * 7, -1, 7, 3), '#f08a3c', 0.05);
  const body = union(ell(0, -26, 16, 26), circ(2, -54, 11)); pp(c, body, '#2a2a36', 0.18);
  pp(c, union(ell(4, -24, 11, 21), ell(6, -50, 6, 7)), '#fbfaf6', 0.05); piece(c, ell(7, -44, 4, 3), '#f5c04a', { mul: 0.3 });
  pp(c, ell(-12, -28 + k * 2, 5, 15, 0.3 + k * 0.3), '#2a2a36', 0.08);
  pp(c, poly([[11, -56], [20, -54], [11, -51]]), '#f08a3c', 0.05); c.fillStyle = '#111'; c.beginPath(); c.arc(7, -57, 1.4, 0, TAU); c.fill();
  c.restore();
}
function penguinChick(c, x, by, s, flip) {
  c.save(); c.translate(x, by); c.scale(flip ? -s : s, s);
  for (const d of [-1, 1]) pp(c, ell(d * 6, -1, 6, 3), '#5a5a62', 0.05);
  pp(c, union(ell(0, -22, 18, 22), circ(0, -46, 13)), '#a8a8b0', 0.2);
  piece(c, ell(0, -44, 10, 9), '#fbfaf6', { mul: 0.2 }); piece(c, ell(0, -54, 12, 6), '#3a3a44', { mul: 0.3 });
  for (const ex of [-4, 4]) { c.fillStyle = '#111'; c.beginPath(); c.arc(ex, -46, 1.6, 0, TAU); c.fill(); }
  pp(c, poly([[-2, -42], [2, -42], [0, -38]]), '#3a3a44', 0.05); blush(c, [[-8, -41], [8, -41]], 2.4, 0.5);
  c.restore();
}
function pcAntarctica(c, W, H) {
  skyBands(c, W, ['#9cc6e8', '#b0d2ec', '#c8deee', '#dce8f0', '#eef2f6'], 40, 260, 3100);
  tornPiece(c, [[-20, 250], [120, 170], [260, 210], [360, 150], [520, 240], [520, 270], [-20, 270]], '#e6eef6', { amp: 2, seed: 3101, rimCol: '#ffffff', shadow: 0.08 });   // far mountains
  strip(c, -20, W + 20, x => 270 + 1.5 * fbm1(x / 70, 2), H, '#3a6a9a', { seed: 3102, rimCol: '#9ac4e0', amp: 1.5, shadow: 0.1 });
  iceberg(c, [[540, 300], [580, 220], [640, 200], [700, 230], [740, 300]], 3103); iceberg(c, [[760, 290], [790, 250], [840, 244], [880, 290]], 3104); iceberg(c, [[60, 320], [90, 290], [150, 286], [190, 320]], 3105);
  const rf = rng(3106); for (let k = 0; k < 8; k++) { const x = rf() * W, y = 330 + rf() * 40, w = 14 + rf() * 20; tornPiece(c, ellipsePts(x, y, w, w * 0.25, 16), '#f4f8fc', { amp: 1, seed: 3110 + k, rim: 0, shadow: 0.1 }); }   // drifting floes
  strip(c, -20, W + 20, x => 380 + 6 * Math.sin(x / 110) + 3 * fbm1(x / 70, 3), H, '#f4f8fc', { seed: 3107, rimCol: '#ffffff', shadow: 0.2 });
  strip(c, -20, W + 20, x => 470 + 4 * fbm1(x / 120, 4), H, '#eaf2f8', { seed: 3108, rimCol: '#ffffff', shadow: 0.16 });
  for (let i = 0; i < 6; i++) penguin(c, 560 + i * 38, 420 + (i % 2) * 6, 0.8, false, i % 2);              // a line of penguins on the snow
}
function pcAntarcticaFront(c, W, H, res) {
  pcAntarctica(c, W, H);
  for (let i = 0; i < 6; i++) pp(c, ell(140 + i * 30, 600 - i * 4 + (i % 2) * 5, 5, 2.4), '#c8d8e8', 0);   // his paw prints
  pcParker(c, res, BOX_BOW, 0.86, p => drawPlayBowB(p, 'pant', { pack: true, wag: 0.25 }), 380, 586);
  penguinChick(c, 620, 584, 1.5, true); penguin(c, 700, 580, 1.3, true, 1);
  vignette(c, W, H, '140,160,190', 0.45, 1.05);
}

// ================= new places, 2026-12 (21 cards in five batches) =================
// ---- Jiufen, Taiwan: the old mountain town at dusk, red lanterns all the way up the stone steps, a teahouse, the sea far below ----
function lanternString(c, x0, x1, y, sag, n, s) {       // red lanterns strung across the lane
  c.save(); c.strokeStyle = 'rgba(40,24,24,0.75)'; c.lineWidth = 1.2; c.beginPath();
  for (let i = 0; i <= 30; i++) { const u = i / 30, px = lerp(x0, x1, u), py = y + sag * 4 * u * (1 - u); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; redLantern(c, lerp(x0, x1, u), y + sag * 4 * u * (1 - u) + 22 * s, s); }   // (the CNY card's lantern)
}
function teahouse(c, x, by, w, floors, seed) {          // the old wooden teahouse: floor on floor, dark tiled eaves, warm windows, lanterns under every eave
  const fh = 66;
  for (let f = 0; f < floors; f++) {
    const y = by - (f + 1) * fh, ww = w - f * 14, xx = x + f * 7;
    pp(c, rectP(xx, y, ww, fh), f % 2 ? '#8a4a30' : '#7a3e2a', 0.22);
    const n = Math.max(2, Math.floor(ww / 46)), cw = (ww - 16) / n;
    for (let k = 0; k < n; k++) {
      const wx = xx + 8 + k * cw; glow(c, wx + cw / 2, y + 34, 26, '255,200,120', 0.45);
      pp(c, rectP(wx + 3, y + 22, cw - 6, 26), '#ffcf7a', 0.05);
      for (let j = 1; j < 3; j++) piece(c, rectP(wx + 3 + j * (cw - 6) / 3, y + 22, 1.4, 26), '#7a3e2a', { mul: 0.3 });
    }
    pp(c, rectP(xx - 4, y + fh - 12, ww + 8, 4), '#5a2e20', 0.1);
    for (let k = 0; k < (ww + 8) / 8; k++) piece(c, rectP(xx - 2 + k * 8, y + fh - 8, 1.6, 8), '#5a2e20', { mul: 0.3 });
    const eave = poly([[xx - 18, y + 4], [xx + ww + 18, y + 4], [xx + ww + 4, y - 12], [xx - 4, y - 12]]);
    pp(c, eave, '#3a3036', 0.22);
    clipped(c, eave, () => { for (let k = 0; k < ww + 36; k += 6) piece(c, rectP(xx - 18 + k, y - 14, 2, 20), '#2a2228', { mul: 0.4 }); });
    for (const [ex, d] of [[xx - 18, -1], [xx + ww + 18, 1]]) pp(c, poly([[ex, y + 4], [ex + d * 8, y - 7], [ex - d * 2, y]]), '#3a3036', 0.05);   // upturned corners
    for (let k = 0; k < 4; k++) redLantern(c, xx + ww * (0.12 + k * 0.25), y + 22, 0.46);
  }
}
function pcJiufen(c, W, H) {
  skyBands(c, W, ['#34366e', '#4e4884', '#9a5c88', '#e0826e', '#f4b47a'], 40, 230, 3200);
  const rs = rng(3209); for (let k = 0; k < 16; k++) { c.fillStyle = `rgba(255,246,214,${0.3 + rs() * 0.5})`; c.beginPath(); c.arc(rs() * W, rs() * 90, 0.7 + rs(), 0, TAU); c.fill(); }
  glow(c, 780, 260, 220, '255,180,120', 0.5);
  // far headland, the sea far below with the lights of fishing boats, a little island
  tornPiece(c, [[360, 300], [450, 236], [540, 258], [640, 214], [740, 250], [920, 222], [920, 320], [360, 320]], '#6a5a8a', { amp: 2, seed: 3201, rimCol: '#a07aa0', shadow: 0.08 });
  strip(c, 360, W + 20, x => 300 + 2 * fbm1(x / 70, 2), H, '#4a5a8e', { seed: 3202, rimCol: '#e8a07a', amp: 1.5, shadow: 0.1 });
  wavyGlints(c, 760, 312, 4, 80, 3203, '#ffd28a', '#f6a86a');
  tornPiece(c, [[820, 312], [846, 296], [878, 300], [898, 314]], '#5a4a76', { amp: 1, seed: 3204, rim: 0, shadow: 0.05 });
  for (const [x, y] of [[600, 330], [680, 344], [860, 336]]) { glow(c, x, y, 12, '255,220,150', 0.8); piece(c, circ(x, y, 1.6), '#fff0c0', { mul: 0 }); }
  // the town tumbling down the hill on the right: little roofs, lit windows
  strip(c, 330, W + 20, x => 360 - 40 * Math.max(0, (x - 520) / 400) + 5 * fbm1(x / 60, 5), H, '#3e4a5a', { seed: 3205, rimCol: '#5a6a7a', shadow: 0.12 });
  const rh = rng(3206);
  for (let k = 0; k < 18; k++) {
    const x = 540 + rh() * 380, y = 380 - 30 * ((x - 520) / 400) + rh() * 70, w = 26 + rh() * 22, h = 18 + rh() * 14;
    pp(c, rectP(x, y, w, h), ['#c9a88a', '#b89078', '#d8b898', '#a8907a'][k % 4], 0.12);
    pp(c, poly([[x - 4, y + 2], [x + w + 4, y + 2], [x + w - 2, y - 7], [x + 2, y - 7]]), '#3a3036', 0.08);
    if (rh() < 0.8) { glow(c, x + w / 2, y + h / 2, 12, '255,200,120', 0.5); piece(c, rectP(x + w * 0.3, y + 5, w * 0.4, h * 0.45), '#ffd27a', { mul: 0.1 }); }
  }
  // the teahouse on the left, four floors up the hillside
  strip(c, -20, 360, x => 470 + 6 * fbm1(x / 60, 7), H, '#4a3a36', { seed: 3207, rim: 0, shadow: 0.15 });
  teahouse(c, 20, 476, 280, 4, 3210);
  // the stone steps climbing up the lane between the teahouse and the shops: light treads, dark risers, getting smaller as they climb
  const lane = poly([[300, 610], [770, 610], [600, 420], [440, 420]]);
  pp(c, lane, '#8a7666', 0.2);
  for (let k = 0; k < 11; k++) {
    const u0 = k / 11, u1 = (k + 1) / 11, e = u => u * u * 0.45 + u * 0.55, y0 = lerp(610, 420, e(u0)), y1 = lerp(610, 420, e(u1));
    const xl = u => lerp(300, 440, e(u)), xr = u => lerp(770, 600, e(u)), riser = (y0 - y1) * 0.42;
    pp(c, poly([[xl(u0), y0], [xr(u0), y0], [xr(u0), y0 - riser], [xl(u0), y0 - riser]]), '#7a6658', 0.05);              // riser
    pp(c, poly([[xl(u0), y0 - riser], [xr(u0), y0 - riser], [xr(u1), y1], [xl(u1), y1]]), k % 2 ? '#c8b49e' : '#c0ab94', 0.08);   // tread
    const r = rng(3211 + k); for (let j = 0; j < 3; j++) piece(c, rectP(lerp(xl(u0), xr(u0), 0.15 + r() * 0.7), y0 - riser - 1, 1.5, riser + 1), '#6a5648', { mul: 0.3 });   // joints between the stones
  }
  pp(c, poly([[290, 612], [306, 612], [446, 420], [436, 420]]), '#5a4a42', 0.1); pp(c, poly([[764, 612], [780, 612], [606, 420], [596, 420]]), '#5a4a42', 0.1);   // low walls on each side
  pp(c, poly([[784, 612], [920, 612], [920, 400], [604, 400], [604, 420]]), '#6a4434', 0.2);      // the shop on the right: warm inside, a teal shopfront
  glow(c, 760, 480, 70, '255,200,120', 0.55); pp(c, poly([[650, 430], [780, 430], [780, 500], [700, 500], [650, 470]]), '#ffcf7a', 0.05); pp(c, rectP(800, 430, 100, 70), '#3f7a7a', 0.1);
  for (let k = 0; k < 4; k++) piece(c, rectP(668 + k * 30, 430, 2, 70), '#6a4434', { mul: 0.3 });
  pp(c, rectP(600, 392, 330, 12), '#3a3036', 0.15);
  lanternString(c, 290, 790, 352, 34, 7, 0.72); lanternString(c, 330, 720, 402, 22, 5, 0.6); lanternString(c, 390, 640, 432, 12, 4, 0.48);
}
function pcJiufenFront(c, W, H, res) {
  pcJiufen(c, W, H);
  pcParker(c, res, BOX_SIT, 0.8, p => drawSitB(p, 'happy', 0.12, { pack: true, headRot: -0.08 }), 520, 596, true);
  vignette(c, W, H, '70,50,100', 0.42, 1.0);
}

// ---- Nara, Japan: the deer park in autumn, the five-storey pagoda among maples; a deer bows, and so does he ----
function sikaDeer(c, x, by, s, flip, o = {}) {           // a sika deer, side view: spots on its back, a white rump; o.bow lowers its head, o.antler
  c.save(); c.translate(x, by); c.scale(flip ? -s : s, s);
  const fur = '#c98a52', furD = '#a86a3a';
  for (const [lx, far] of [[-30, 1], [20, 1], [-24, 0], [26, 0]]) pp(c, union(limb([lx, -42], [lx + (far ? -2 : 1), -3], 6.5, 4), ell(lx + 1, -2, 4.5, 2.6)), far ? furD : fur, 0.1);
  const body = union(ell(0, -54, 40, 20), circ(-30, -52, 16)); pp(c, body, fur, 0.2);
  clipped(c, body, () => { piece(c, ell(2, -36, 36, 8), '#f2dcbc', { mul: 0.3 }); const r = rng(77); for (let k = 0; k < 11; k++) piece(c, circ(-30 + r() * 60, -66 + r() * 14, 2.3), '#fbf2e2', { mul: 0.15 }); });
  pp(c, ell(-44, -55, 7, 9), '#fbf6ec', 0.08); pp(c, ell(-47, -62, 3.5, 6, 0.4), furD, 0.05);
  const hd = o.bow ? [48, -40] : [46, -92];
  pp(c, limb([26, -60], [hd[0] - 4, hd[1] + 6], 14, 9), fur, 0.15);
  c.save(); c.translate(hd[0], hd[1]); c.rotate(o.bow ? 0.85 : 0.12);
  if (o.antler) { for (const d of [0, 1]) { const col = d ? '#d8c4a0' : '#efe0c4', ox = -2 - d * 5; pp(c, slab([ox, -8], [ox - 6, -34], 3), col, 0.05); pp(c, slab([ox - 3, -20], [ox + 6, -28], 2.4), col, 0.05); pp(c, slab([ox - 6, -32], [ox - 14, -38], 2.2), col, 0.05); } }
  pp(c, ell(-9, -9, 4, 9, -0.7), furD, 0.05);
  const head = union(ell(0, 0, 13, 10), ell(12, 4, 9, 6.5)); pp(c, head, fur, 0.15);
  pp(c, ell(-2, -10, 4, 9, -0.25), fur, 0.05); piece(c, ell(-2, -10, 2, 6, -0.25), '#f2d2b4', { mul: 0.2 });
  piece(c, ell(20, 4, 3, 2.6), '#2a2224', { mul: 0.3 }); c.fillStyle = '#2a2224'; c.beginPath(); c.arc(4, -2, 2.1, 0, TAU); c.fill();
  c.restore(); c.restore();
}
function pagoda5(c, cx, by, s, col = '#5a3430') {         // the five-storey pagoda: deep eaves, white walls, a finial of rings
  c.save(); c.translate(cx, by); c.scale(s, s);
  const roof = '#3a3236';
  let y = 0;
  for (let f = 0; f < 5; f++) {
    const w = 44 - f * 5, h = 30 - f * 1.5, ew = w + 30 - f * 2;
    pp(c, rectP(-w / 2, y - h, w, h), col, 0.15); piece(c, rectP(-w / 2 + 6, y - h + 6, w - 12, h - 10), '#f2e6d0', { mul: 0.2 }); piece(c, rectP(-3, y - h + 6, 6, h - 10), col, { mul: 0.3 });
    y -= h;
    const eave = poly([[-ew, y + 4], [ew, y + 4], [ew - 6, y - 4], [w * 0.4, y - 12], [-w * 0.4, y - 12], [-ew + 6, y - 4]]); pp(c, eave, roof, 0.2);
    for (const d of [-1, 1]) pp(c, poly([[d * ew, y + 4], [d * (ew + 6), y - 5], [d * (ew - 4), y]]), roof, 0.05);
    y -= 12;
  }
  pp(c, slab([0, y], [0, y - 56], 4), '#c8a050', 0.1); for (let k = 0; k < 7; k++) pp(c, ell(0, y - 8 - k * 6, 6 - k * 0.3, 1.8), '#c8a050', 0.03);
  c.restore();
}
function mapleLeaf(c, x, y, s, rot, col) {
  const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.45 : 1) * (i === 4 || i === 6 ? 0.8 : 1) * 8 * s; const px = x + Math.cos(a + rot) * r, py = y + Math.sin(a + rot) * r; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath();
  piece(c, p, col, { mul: 0.4, scr: 0.2 });
}
function mapleTree(c, x, by, s, seed, cols) {
  pp(c, slab([x, by], [x - 4 * s, by - 70 * s], 9 * s), '#5a3a30', 0.2);
  const r = rng(seed); for (let k = 0; k < 9; k++) { const a = r() * TAU, d = r() * 34 * s; tornPiece(c, ellipsePts(x + Math.cos(a) * d, by - 96 * s + Math.sin(a) * d * 0.7, (24 + r() * 14) * s, (20 + r() * 10) * s, 22), cols[k % cols.length], { amp: 2, seed: seed + k, rim: 0, shadow: 0.15 }); }
}
function naraLantern(c, x, by, s) {                       // a mossy stone tōrō (unlit, by day)
  c.save(); c.translate(x, by); c.scale(s, s);
  const st = '#a8a098', stD = '#8a827a';
  pp(c, rectP(-16, -8, 32, 8), stD, 0.2); pp(c, rectP(-5, -44, 10, 36), st, 0.15); pp(c, rectP(-14, -52, 28, 8), stD, 0.15);
  pp(c, rectP(-11, -74, 22, 22), st, 0.15); piece(c, rectP(-5, -68, 10, 10), '#5a524a', { mul: 0.3 });
  pp(c, poly([[-22, -74], [22, -74], [12, -86], [-12, -86]]), stD, 0.15); pp(c, circ(0, -90, 5), st, 0.1);
  piece(c, ell(-6, -79, 9, 3), '#8aa868', { mul: 0.3 });   // a little moss
  c.restore();
}
function pcNara(c, W, H) {
  skyBands(c, W, ['#a8d4ee', '#bcdcee', '#d4e6ee', '#eee6d8', '#f6e2c8'], 40, 230, 3300);
  tornPiece(c, [[-20, 270], [160, 210], [340, 240], [520, 196], [720, 232], [920, 206], [920, 300], [-20, 300]], '#a8b89a', { amp: 2, seed: 3301, rimCol: '#d0dcc0', shadow: 0.06 });   // Wakakusa hills
  const cols = ['#e2574a', '#f08a3c', '#f5b84a', '#c8443a', '#e8a04a'];
  mapleTree(c, 60, 330, 1.3, 3310, cols); mapleTree(c, 200, 316, 1.1, 3320, cols.slice(1));
  pagoda5(c, 330, 330, 1.45);
  mapleTree(c, 470, 322, 1.2, 3330, cols); mapleTree(c, 760, 330, 1.4, 3340, cols.slice(2)); mapleTree(c, 880, 320, 1.0, 3350, cols);
  strip(c, -20, W + 20, x => 330 + 4 * fbm1(x / 90, 2), H, '#7aa85a', { seed: 3302, rimCol: '#b8d898', shadow: 0.15 });   // the park lawn
  strip(c, -20, W + 20, x => 420 + 6 * fbm1(x / 120, 3), H, '#8ab865', { seed: 3303, rimCol: '#c4e0a8', shadow: 0.18 });
  sikaDeer(c, 600, 400, 0.75, true); sikaDeer(c, 140, 410, 0.7, false, { bow: true });             // two more, further off, grazing
  naraLantern(c, 800, 500, 1.1);
  const rl = rng(3304); for (let k = 0; k < 40; k++) mapleLeaf(c, rl() * W, 360 + rl() * 240, 0.8 + rl() * 0.6, rl() * TAU, cols[k % cols.length]);
}
function pcNaraFront(c, W, H, res) {
  pcNara(c, W, H);
  pcParker(c, res, BOX_BOW, 0.82, p => drawPlayBowB(p, 'happy', { pack: true, wag: 0.25 }), 300, 584);
  sikaDeer(c, 600, 584, 1.5, true, { bow: true, antler: true });
  const rl = rng(3305); for (let k = 0; k < 10; k++) mapleLeaf(c, rl() * W, 40 + rl() * 120, 1 + rl() * 0.5, rl() * TAU, ['#e2574a', '#f08a3c', '#f5b84a'][k % 3]);   // falling leaves
  vignette(c, W, H, '170,140,120', 0.45, 1.05);
}

// ---- Wat Arun, Bangkok: the Temple of Dawn across the Chao Phraya at sunset; he watches from the pier ----
function watPrang(c, cx, by, w, h, lit) {             // a Khmer-style prang: a tall tower of bulging tiers, studded with porcelain flowers
  const N = 9, pts = [];
  for (let i = 0; i <= 72; i++) { const t = i / 72, f = (t * N) % 1, hw = w / 2 * (1 - Math.pow(t, 1.35) * 0.9) * (0.86 + 0.14 * Math.sin(Math.PI * Math.min(1, f * 1.15))); pts.push([cx + hw, by - t * h]); }
  const outline = poly([...pts.map(([x, y]) => [2 * cx - x, y]).reverse(), ...pts]);
  pp(c, outline, lit ? '#f2dcc2' : '#e6d2c2', 0.22);
  clipped(c, outline, () => {
    piece(c, rectP(cx + w * 0.08, by - h, w, h), lit ? '#d6a488' : '#cbb4a4', { mul: 0.35 });          // the side away from the sun
    for (let k = 1; k < N; k++) { const y = by - k * h / N; piece(c, rectP(cx - w, y - 1, 2 * w, 3), '#a8786a', { mul: 0.35 }); piece(c, rectP(cx - w, y + 2, 2 * w, 2), '#fff0dc', { mul: 0.1 }); }
    const r = rng(Math.round(cx * 7)); for (let k = 0; k < w * h / 150; k++) { const y = by - r() * h; piece(c, circ(cx - w / 2 + r() * w, y, 1.7 + r()), ['#e2574a', '#3f7ac8', '#f5c04a', '#3fa07a', '#fbf8f2', '#e88ab0'][k % 6], { mul: 0.15 }); }
    for (let k = 0; k < N; k++) { const y = by - (k + 0.5) * h / N; for (const d of [-1, 1]) piece(c, ell(cx + d * w * 0.22 * (1 - k / N), y, 1.8, 3), '#c4907e', { mul: 0.2 }); }   // little niches
  });
  pp(c, slab([cx, by - h + 2], [cx, by - h - h * 0.14], 3.2), '#c8a050', 0.05); for (let k = 0; k < 3; k++) pp(c, ell(cx, by - h - 6 - k * 8, 3.4 - k * 0.6, 1.4), '#e8c060', 0);
}
function pcWatArun(c, W, H) {
  skyBands(c, W, ['#6a5a9a', '#b0688e', '#e8866e', '#f6a86a', '#fcd08a'], 40, 250, 3400);
  glow(c, 230, 250, 260, '255,190,120', 0.65); tornPiece(c, ellipsePts(230, 254, 38, 38, 40), '#ffd98a', { amp: 1.2, seed: 3401, shadow: 0, rimCol: '#fff3cc' });
  strip(c, -20, W + 20, x => 318 + 3 * fbm1(x / 50, 2), H, '#7a5a7a', { seed: 3402, rim: 0, shadow: 0.08, amp: 2 });          // the far bank
  const rt = rng(3403); for (let k = 0; k < 16; k++) { const x = rt() * W; if (Math.abs(x - 560) < 170) continue; tornPiece(c, ellipsePts(x, 316, 16 + rt() * 16, 14 + rt() * 12, 18), '#6a5a6a', { amp: 2, seed: 3404 + k, rim: 0, shadow: 0.05 }); }   // trees
  watPrang(c, 420, 318, 44, 120, true); watPrang(c, 700, 318, 44, 120, true);
  for (const [x, w] of [[430, 300], [460, 240], [490, 180]]) { pp(c, rectP(x - 0, 330 - (w === 300 ? 14 : w === 240 ? 28 : 42), w, 14), '#e2c8ae', 0.15); piece(c, rectP(x, 330 - (w === 300 ? 14 : w === 240 ? 28 : 42), w, 2), '#c49a82', { mul: 0.3 }); }   // the stepped terraces
  watPrang(c, 560, 292, 94, 236, true);
  strip(c, -20, W + 20, x => 332 + 1.5 * fbm1(x / 80, 3), H, '#8a5a7a', { seed: 3405, rimCol: '#f0a07a', amp: 1.5, shadow: 0.12 });   // the river
  wavyGlints(c, 230, 344, 6, 120, 3406, '#ffd98a', '#f6b06a'); wavyGlints(c, 560, 360, 4, 70, 3407, '#f8c6a0', '#e8a07a');
  c.save(); c.translate(720, 0); c.scale(-1, 1); longtail(c, 0, 424, 0.7); c.restore(); longtail(c, 150, 400, 0.5);      // (Krabi's long-tail boats)
  [[120, 150, 1], [150, 130, 0.8], [700, 120, 1], [740, 140, 0.8]].forEach(([x, y, s]) => bird(c, x, y, s, '#5a3a5a'));
  // the pier he's sitting on: weathered boards, two mooring posts
  pp(c, poly([[-20, 500], [W + 20, 486], [W + 20, H + 20], [-20, H + 20]]), '#8a6248', 0.25);
  clipped(c, poly([[-20, 500], [W + 20, 486], [W + 20, H + 20], [-20, H + 20]]), () => { for (let k = 0; k < 8; k++) piece(c, rectP(-20, 506 + k * 13 - k * 0.4, W + 40, 2), '#6a4834', { mul: 0.4 }); });
  pp(c, rectP(-20, 494, W + 40, 8), '#a8785a', 0.15);
  for (const px of [90, 820]) { pp(c, rectP(px, 444, 16, 60), '#6a4834', 0.25); pp(c, ell(px + 8, 444, 9, 4), '#8a6248', 0.1); }
}
function pcWatArunFront(c, W, H, res) {
  pcWatArun(c, W, H);
  pcParker(c, res, BOX_BACK, 0.7, p => drawBackSitB(p, { pack: true }), 470, 560);
  vignette(c, W, H, '120,60,90', 0.42, 1.0);
}

// ---- Queenstown, New Zealand: Lake Wakatipu, the jagged snowy Remarkables, the old steamship; golden poplars ----
function steamship(c, x, y, s) {                         // the TSS Earnslaw: a long white hull, a red funnel puffing smoke
  c.save(); c.translate(x, y); c.scale(s, s);
  pp(c, poly([[-110, -10], [100, -10], [120, -22], [108, 8], [-100, 8], [-116, -18]]), '#fbf8f2', 0.2);
  piece(c, rectP(-108, 0, 214, 6), '#2a2a3a', { mul: 0.3 }); piece(c, rectP(-104, -10, 206, 2), '#e2574a', { mul: 0.3 });
  pp(c, rectP(-80, -30, 150, 20), '#fbf8f2', 0.12); for (let k = 0; k < 12; k++) piece(c, rectP(-74 + k * 12, -26, 7, 8), '#4a5a7a', { mul: 0.3 });
  pp(c, rectP(-40, -42, 80, 12), '#f2ece0', 0.1);
  pp(c, rectP(-6, -76, 14, 36), '#d9383a', 0.12); pp(c, rectP(-6, -76, 14, 7), '#2a2a2a', 0.05);
  for (let k = 0; k < 4; k++) { c.save(); c.globalAlpha = 0.75 - k * 0.14; tornPiece(c, ellipsePts(-10 - k * 22, -88 - k * 10, 12 + k * 4, 9 + k * 3, 18), '#4a4a52', { amp: 1.5, seed: 3500 + k, rim: 0, shadow: 0 }); c.restore(); }
  pp(c, slab([-96, -18], [-96, -52], 2), '#4a3a32', 0.05); pp(c, poly([[-95, -52], [-80, -48], [-95, -44]]), '#2f63b8', 0.03);
  c.restore();
}
function poplar(c, x, by, h, col, seed) {
  pp(c, rectP(x - 2, by - h * 0.2, 4, h * 0.2), '#5a4434', 0.1);
  tornPiece(c, ellipsePts(x, by - h * 0.6, h * 0.14, h * 0.44, 26), col, { amp: 2, seed, rim: 0, shadow: 0.15 });
  piece(c, ell(x + h * 0.05, by - h * 0.55, h * 0.06, h * 0.34), shade(col, 0.85), { mul: 0.3 });
}
function pcQueenstown(c, W, H) {
  skyBands(c, W, ['#6aaee6', '#84bcea', '#a2ceee', '#c4e0f0', '#e2eef2'], 40, 200, 3500);
  // the Remarkables: a jagged saw of peaks, snow on the tops
  const peaks = [[-20, 300], [40, 230], [90, 250], [150, 170], [200, 210], [250, 150], [300, 196], [340, 168], [400, 220], [460, 160], [520, 200], [570, 140], [620, 190], [680, 176], [730, 226], [800, 196], [860, 236], [920, 214], [920, 320], [-20, 320]];
  const m = tornPiece(c, peaks, '#6a7a9a', { amp: 2.5, seed: 3501, rimCol: '#a8b4c8', shadow: 0.1 });
  clipped(c, m, () => {
    for (let i = 1; i < peaks.length - 3; i++) { const [px, py] = peaks[i]; if (py > 215) continue; piece(c, poly([[px - 34, py + 40], [px, py - 2], [px + 30, py + 36], [px + 12, py + 30], [px, py + 44], [px - 14, py + 30]]), '#fbfbff', { mul: 0.2, scr: 0.2 }); }
    for (let i = 1; i < peaks.length - 3; i++) { const [px, py] = peaks[i]; piece(c, poly([[px, py], [px + 40, py + 160], [px + 10, py + 160]]), '#56668a', { mul: 0.3 }); }
  });
  strip(c, -20, W + 20, x => 290 + 10 * fbm1(x / 80, 2), H, '#4a6a5a', { seed: 3502, rimCol: '#7a9a7a', shadow: 0.12 });   // the dark green shore
  const rt = rng(3503); for (let k = 0; k < 10; k++) { const x = 560 + rt() * 340; pp(c, rectP(x, 296 + rt() * 6, 14 + rt() * 10, 8), ['#fbf8f2', '#e8d8c0', '#d9483b'][k % 3], 0.05); }   // the town on the far shore
  strip(c, -20, W + 20, x => 312 + 1.5 * fbm1(x / 80, 3), H, '#2f6fa8', { seed: 3504, rimCol: '#9ad0ec', amp: 1.5, shadow: 0.12 });   // the deep blue lake
  wavyGlints(c, 420, 330, 5, 110, 3505, '#ffffff', '#cfe8f6');
  steamship(c, 560, 380, 0.95);
  // golden poplars on the near shore, left
  strip(c, -20, W + 20, x => 470 + 8 * fbm1(x / 100, 4), H, '#7aa04a', { seed: 3506, rimCol: '#b4d080', shadow: 0.18 });
  poplar(c, 40, 480, 220, '#f2b83a', 3507); poplar(c, 100, 478, 180, '#e8a030', 3508); poplar(c, 150, 482, 150, '#f6c84a', 3509);
  // the wooden jetty out into the lake
  const jetty = poly([[300, 600], [640, 600], [620, 470], [470, 470]]); pp(c, jetty, '#b88a5a', 0.25);
  clipped(c, jetty, () => { for (let k = 0; k < 14; k++) { const y = 474 + k * 9.5; piece(c, rectP(280, y, 380, 1.6), '#8a6240', { mul: 0.4 }); } });
  for (const [px, y] of [[468, 456], [612, 456]]) { pp(c, rectP(px, y, 10, 30), '#7a5236', 0.2); pp(c, ell(px + 5, y, 6, 3), '#a8784e', 0.05); }
  bird(c, 220, 140, 1.2, '#3a4a5a'); bird(c, 250, 120, 0.9, '#3a4a5a');
}
function pcQueenstownFront(c, W, H, res) {
  pcQueenstown(c, W, H);
  pcParker(c, res, BOX_STAND, 0.78, p => drawStandB(p, { ...STAND0, expr: 'happy', wag: 0.2, pack: true }), 520, 584);
  const rl = rng(3510); for (let k = 0; k < 12; k++) piece(c, ell(20 + rl() * 260, 470 + rl() * 120, 4, 2.4, rl() * 3), ['#f2b83a', '#e8a030'][k % 2], { mul: 0.3 });   // fallen poplar leaves
  vignette(c, W, H, '120,150,180', 0.45, 1.05);
}

// ---- Sun Moon Lake, Taiwan (dressed: the "big-flower" waistcoat and bamboo hat): morning mist on the lake, green hills, the Ci'en pagoda, little Lalu island ----
function cienPagoda(c, x, by, s) {                      // a slim many-tiered pagoda on a hilltop
  c.save(); c.translate(x, by); c.scale(s, s);
  let y = 0;
  for (let f = 0; f < 8; f++) { const w = 18 - f * 1.4, h = 13 - f * 0.4; pp(c, rectP(-w / 2, y - h, w, h), '#f2e6d0', 0.1); y -= h; pp(c, poly([[-w / 2 - 7, y + 2], [w / 2 + 7, y + 2], [w / 2 - 1, y - 4], [-w / 2 + 1, y - 4]]), '#c8443a', 0.1); y -= 3; }
  pp(c, slab([0, y], [0, y - 16], 2), '#c8a050', 0.05);
  c.restore();
}
function rowboat(c, x, y, s, col, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  pp(c, poly([[-42, -6], [40, -6], [50, -16], [36, 6], [-34, 6], [-50, -14]]), col, 0.2); piece(c, rectP(-40, -6, 80, 3), '#f6ead0', { mul: 0.3 });
  pp(c, slab([-10, -4], [-30, 10], 2.2), '#8a5a3a', 0.05);
  c.restore();
}
function pcSunMoonLake(c, W, H) {
  skyBands(c, W, ['#8a8ac8', '#c89ac0', '#f0aab0', '#f8c4a0', '#fbe2b4'], 40, 220, 3600);           // dawn: lilac to peach
  glow(c, 640, 200, 260, '255,214,160', 0.75); tornPiece(c, ellipsePts(640, 196, 34, 34, 40), '#ffe2a0', { amp: 1.2, seed: 3610, shadow: 0, rimCol: '#fff4d0' });   // the sun just up over the hills
  // hills, layer on layer, misty violet far off, green near
  for (const [base, amp, col, seed] of [[250, 90, '#a898b8', 3601], [270, 110, '#7a8aa0', 3602], [292, 70, '#5f8a70', 3603]]) {
    strip(c, -20, W + 20, x => ridge(x, seed, base, amp, 260), H, col, { seed, rimCol: shade(col, 1.25), shadow: 0.1 });
    if (seed === 3602) { let px = 210; for (let x = 120; x < 420; x += 4) if (ridge(x, 3602, 270, 110, 260) < ridge(px, 3602, 270, 110, 260)) px = x; cienPagoda(c, px, ridge(px, 3602, 270, 110, 260) + 6, 1.0); }   // the pagoda on the highest hilltop
  }
  // mist lying on the water
  for (const [y, a] of [[284, 0.55], [300, 0.4]]) { c.save(); c.globalAlpha = a; strip(c, -20, W + 20, x => y + 5 * Math.sin(x / 90), y + 22, '#fbe4e0', { seed: y, rim: 0, shadow: 0, amp: 3 }); c.restore(); }   // pink morning mist
  strip(c, -20, W + 20, x => 306 + 1.5 * fbm1(x / 80, 3), H, '#5a8aa8', { seed: 3604, rimCol: '#f6c8b0', amp: 1.5, shadow: 0.12 });   // the lake, still blue-grey at dawn
  wavyGlints(c, 640, 320, 7, 120, 3605, '#ffe2a0', '#f8c08a');                                    // the sun's path on the water
  tornPiece(c, ellipsePts(560, 318, 34, 9, 24), '#7aa070', { amp: 1.5, seed: 3606, rimCol: '#a8c890', shadow: 0.1 });   // Lalu island
  pp(c, slab([560, 314], [560, 290], 3), '#5a4434', 0.05); tornPiece(c, ellipsePts(560, 284, 16, 12, 18), '#4f8a5a', { amp: 1.5, seed: 3607, rim: 0, shadow: 0.1 });
  rowboat(c, 360, 380, 0.9, '#c8443a', false); rowboat(c, 760, 360, 0.7, '#3f6fa8', true);
  [[300, 150, 1], [330, 136, 0.8], [620, 120, 0.9]].forEach(([x, y, s]) => bird(c, x, y, s, '#4a5a5a'));
  // the wooden pier he's sitting on
  pp(c, poly([[-20, 470], [W + 20, 456], [W + 20, H + 20], [-20, H + 20]]), '#b88a5a', 0.25);
  clipped(c, poly([[-20, 470], [W + 20, 456], [W + 20, H + 20], [-20, H + 20]]), () => { for (let k = 0; k < 9; k++) piece(c, rectP(-20, 478 + k * 14, W + 40, 2), '#8a6240', { mul: 0.4 }); });
  pp(c, rectP(-20, 462, W + 40, 8), '#c89a6a', 0.15);
  for (const px of [120, 780]) { pp(c, rectP(px, 410, 16, 64), '#7a5236', 0.25); pp(c, ell(px + 8, 410, 9, 4), '#a8784e', 0.1); }
  c.save(); c.strokeStyle = '#d8c8a8'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(128, 418); c.quadraticCurveTo(220, 440, 300, 420); c.stroke(); c.restore();   // a mooring rope
}
function blossomBranch(c, x0, y0, x1, y1, seed, cols) {     // a branch of blossom reaching in from a corner
  pp(c, slab([x0, y0], [x1, y1], 7), '#5a3a34', 0.2); const r = rng(seed);
  for (let k = 0; k < 4; k++) { const u = 0.3 + k * 0.18, bx = lerp(x0, x1, u), by = lerp(y0, y1, u); pp(c, slab([bx, by], [bx + (r() - 0.3) * 60, by + 30 + r() * 30], 3), '#5a3a34', 0.1); }
  for (let k = 0; k < 34; k++) { const u = r(), x = lerp(x0, x1, u) + (r() - 0.5) * 70, y = lerp(y0, y1, u) + r() * 60; flower(c, x, y, 6 + r() * 4, cols[k % cols.length], seed + k, false); }
}
function pcSunMoonLakeFront(c, W, H, res) {
  pcSunMoonLake(c, W, H);
  blossomBranch(c, 940, -10, 660, 70, 3620, ['#f6a8c0', '#f9c6d6', '#f08ab0']);
  pcParker(c, res, BOX_SIT, 0.84, p => drawSitB(p, 'yawn', 0, { pack: true, outfit: 'flower', headRot: -0.26, headDy: -6 }), 440, 572);   // up early in the mist: a huge yawn
  const rp = rng(3621); for (let k = 0; k < 8; k++) piece(c, ell(560 + rp() * 340, 80 + rp() * 300, 3.5, 2, rp() * 3), '#f9c6d6', { mul: 0.3 });   // drifting petals
  vignette(c, W, H, '150,120,150', 0.45, 1.05);
}

// ---- Kamakura, Japan: the railway crossing above the sea, the little green-and-cream tram going by; he gallops after a gull ----
function enoden(c, x, by, s) {                          // the Enoden tram: green below, cream above, rounded ends
  c.save(); c.translate(x, by); c.scale(s, s);
  const body = new Path2D(); body.roundRect ? body.roundRect(-150, -92, 300, 84, 18) : body.rect(-150, -92, 300, 84);
  pp(c, body, '#f4ecd2', 0.25);
  clipped(c, body, () => { piece(c, rectP(-160, -44, 320, 40), '#2f7a4a', { mul: 0.4 }); piece(c, rectP(-160, -48, 320, 4), '#e8c060', { mul: 0.3 }); });
  for (let k = 0; k < 7; k++) { pp(c, rectP(-132 + k * 38, -80, 28, 26), '#8ab0c8', 0.05); piece(c, rectP(-130 + k * 38, -78, 8, 22), 'rgba(255,255,255,0.35)', { mul: 0 }); }
  pp(c, rectP(-150, -6, 300, 6), '#3a3a3a', 0.15); for (const wx of [-110, -70, 70, 110]) pp(c, circ(wx, 2, 9), '#2a2a2a', 0.1);
  pp(c, slab([0, -92], [0, -118], 2), '#4a4a4a', 0.05); pp(c, slab([-14, -118], [14, -118], 2), '#4a4a4a', 0.05);   // the pantograph
  c.restore();
}
function crossingSign(c, x, by, s, down) {
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-3, -110, 6, 110), '#f2ece0', 0.2); for (let k = 0; k < 5; k++) piece(c, rectP(-3, -100 + k * 20, 6, 10), '#2a2a2a', { mul: 0.3 });
  for (const r of [0.6, -0.6]) { c.save(); c.translate(0, -104); c.rotate(r); pp(c, rectP(-26, -4, 52, 8), '#f5c04a', 0.12); for (let k = 0; k < 4; k++) piece(c, poly([[-24 + k * 13, -4], [-18 + k * 13, -4], [-24 + k * 13 + 6, 4], [-30 + k * 13 + 6, 4]]), '#2a2a2a', { mul: 0.3 }); c.restore(); }
  for (const d of [-1, 1]) { pp(c, circ(d * 12, -84, 6), '#3a3a3a', 0.1); piece(c, circ(d * 12, -84, 4), d < 0 ? '#ff6a4a' : '#7a3a3a', { mul: 0.1 }); if (d < 0) glow(c, d * 12, -84, 14, '255,120,80', 0.6); }
  if (down) { pp(c, rectP(4, -40, 150, 6), '#fbf8f2', 0.15); for (let k = 0; k < 5; k++) piece(c, rectP(12 + k * 30, -40, 14, 6), '#d9383a', { mul: 0.3 }); }
  c.restore();
}
function gull(c, x, y, s, flip, up) {                    // a black-tailed gull, wings up or down
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  pp(c, poly(up ? [[-4, -4], [-30, -30], [-10, -2]] : [[-4, -2], [-28, 12], [-8, 2]]), '#c8ccd4', 0.1);
  pp(c, union(ell(0, 0, 18, 7), circ(15, -4, 6)), '#fbfaf6', 0.15); pp(c, poly([[-16, -2], [-28, -6], [-26, 4]]), '#2a2a32', 0.05);
  pp(c, poly([[20, -4], [28, -3], [20, -1]]), '#f5c04a', 0.03); c.fillStyle = '#1a1a22'; c.beginPath(); c.arc(17, -5, 1.2, 0, TAU); c.fill();
  pp(c, poly(up ? [[2, -4], [-16, -36], [10, -4]] : [[2, -2], [-12, 16], [12, 0]]), '#d8dce4', 0.1);
  c.restore();
}
function pcKamakura(c, W, H) {
  skyBands(c, W, ['#7ac0ea', '#90ccee', '#a8d8ee', '#c8e6f0', '#e8f2f0'], 40, 190, 3700);
  // the sea and Enoshima far off
  strip(c, -20, W + 20, x => 214 + 1.5 * fbm1(x / 90, 2), H, '#3f8ac0', { seed: 3701, rimCol: '#cfe8f6', amp: 1.2, shadow: 0.08 });
  tornPiece(c, [[600, 216], [640, 186], [700, 176], [760, 196], [790, 216]], '#5a8a7a', { amp: 2, seed: 3702, rimCol: '#7aa894', shadow: 0.06 });
  pp(c, slab([700, 178], [700, 150], 3), '#e8e8e8', 0.05);                                         // the lighthouse on Enoshima
  wavyGlints(c, 380, 228, 4, 120, 3703, '#ffffff', '#cfe8f6');
  // the slope down to the sea: road, houses and a hedge on the left
  strip(c, -20, W + 20, x => 250 + 4 * fbm1(x / 80, 3), H, '#d8cbb0', { seed: 3704, rimCol: '#f0e6d0', shadow: 0.1 });
  const rh = rng(3705); for (let k = 0; k < 6; k++) { const x = -10 + k * 60, w = 50, h = 40 + rh() * 26; pp(c, rectP(x, 252 - h, w, h + 10), ['#f2ece0', '#e8d8c0', '#d8e0e8'][k % 3], 0.12); pp(c, poly([[x - 4, 254 - h], [x + w + 4, 254 - h], [x + w / 2, 236 - h]]), ['#4a5a7a', '#7a4a3a', '#4a6a5a'][k % 3], 0.1); pp(c, rectP(x + 14, 262 - h, 14, 12), '#8ab0c8', 0.05); }
  for (const px of [60, 470, 860]) { pp(c, rectP(px - 3, 150, 6, 196), '#6a5a4a', 0.15); pp(c, rectP(px - 16, 162, 32, 4), '#6a5a4a', 0.05); }   // telephone poles
  c.save(); c.strokeStyle = 'rgba(50,50,60,0.6)'; c.lineWidth = 1.2; for (const dy of [0, 8]) { c.beginPath(); c.moveTo(-20, 170 + dy); c.quadraticCurveTo(260, 186 + dy, 470, 164 + dy); c.quadraticCurveTo(670, 186 + dy, 940, 168 + dy); c.stroke(); } c.restore();
  strip(c, -20, 420, x => 330 + 6 * fbm1(x / 50, 6), H, '#5f9a5a', { seed: 3706, rimCol: '#8ac07a', shadow: 0.12 });   // hedges
  const hydrangea = (x, y, r, cols, seed) => { const q = rng(seed); leaf(c, x - r * 0.6, y + r * 0.4, r * 0.9, r * 0.35, 2.6, '#4f8a4a'); leaf(c, x + r * 0.6, y + r * 0.4, r * 0.9, r * 0.35, 0.5, '#4f8a4a'); for (let k = 0; k < 26; k++) { const a = q() * TAU, d = Math.sqrt(q()) * r; const fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * 0.8, col = cols[k % cols.length]; for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2 + 0.4; piece(c, ell(fx + Math.cos(b) * 2.6, fy + Math.sin(b) * 2.6, 2.6, 1.8, b), col, { mul: 0.3, scr: 0.15 }); } } };
  hydrangea(40, 318, 30, ['#6a8ad8', '#8a9ae0', '#a88ad8'], 3708); hydrangea(110, 326, 24, ['#c88ad8', '#e8a0c8', '#a88ad8'], 3709); hydrangea(330, 320, 26, ['#6a8ad8', '#5a7ac8', '#8ab0e8'], 3710);
  // the tracks across the road, the tram going by
  pp(c, rectP(-20, 340, W + 40, 40), '#8a8478', 0.2);
  for (let x = -20; x < W + 20; x += 18) piece(c, rectP(x, 352, 8, 26), '#6a5a4a', { mul: 0.3 });
  for (const y of [352, 370]) pp(c, rectP(-20, y, W + 40, 4), '#b8b8c0', 0.08);
  enoden(c, 210, 356, 0.92);
  crossingSign(c, 520, 380, 0.9, true);
  // the road where he runs
  pp(c, rectP(-20, 380, W + 40, 240), '#a8a49a', 0.15);
  for (let k = 0; k < 5; k++) piece(c, rectP(140 + k * 140, 500, 70, 6), '#f2ece0', { mul: 0.3 });
  strip(c, -20, W + 20, x => 556 + 3 * fbm1(x / 90, 7), H, '#8a8478', { seed: 3707, rim: 0, shadow: 0.15 });
  for (const [x, y, r, cols, sd] of [[40, 548, 52, ['#6a8ad8', '#8a9ae0', '#a88ad8'], 3711], [120, 572, 40, ['#5a7ac8', '#6a8ad8', '#8ab0e8'], 3714], [850, 546, 54, ['#c88ad8', '#e8a0c8', '#f0b8d8'], 3712], [760, 574, 40, ['#a88ad8', '#c88ad8'], 3713]]) hydrangea(x, y, r, cols, sd);   // hydrangeas, for which Kamakura is famous
}
function pcKamakuraFront(c, W, H, res) {
  pcKamakura(c, W, H);
  const lines = (x, ys) => { c.save(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round'; for (const [y, l] of ys) { c.beginPath(); c.moveTo(x - l, y); c.lineTo(x, y); c.stroke(); } c.restore(); };
  const dust = (x, y, n, k) => { const r = rng(3720 + n); for (let i = 0; i < n; i++) tornPiece(c, ellipsePts(x - i * 26 * k - r() * 10, y - r() * 14 * k, (12 + r() * 10) * k, (8 + r() * 6) * k, 16), '#e8e2d6', { amp: 1.5, seed: 3730 + i + n, rimCol: '#ffffff', shadow: 0.08 }); };
  {                                                                                                // (the user picked this one: C) flying all four paws off the road, stretched long, a trail of ghosts and a cloud of dust
    c.save(); c.fillStyle = 'rgba(60,50,40,0.22)'; c.beginPath(); c.ellipse(410, 566, 70, 8, 0, 0, TAU); c.fill(); c.restore();   // his shadow left on the road below him
    dust(320, 566, 5, 1.2); lines(250, [[430, 120], [452, 170], [476, 150], [500, 110]]);
    const run = p => { p.translate(0, -62); p.scale(1.12, 0.94); p.translate(0, 62); drawStandB(p, { ...gallopPose(0, 1), pack: true }); };
    for (const [dx, a] of [[-110, 0.18], [-55, 0.32]]) { c.save(); c.globalAlpha = a; pcParker(c, res, BOX_STAND, 0.82, run, 420 + dx, 530); c.restore(); }
    pcParker(c, res, BOX_STAND, 0.82, run, 420, 530);
  }
  gull(c, 640, 440, 1.6, false, true); gull(c, 790, 180, 0.9, false, false); gull(c, 120, 120, 0.8, true, true);
  vignette(c, W, H, '120,150,180', 0.45, 1.05);
}

// ---- Erhai Lake, Dali (dressed: the tie-dye cape): Cangshan's peaks in the clouds, a white Bai house, the lone tree standing in the water; he rides in a bicycle basket ----
function baiHouse(c, x, by, w, h) {                     // white walls, grey tiles with upturned ends, a painted band under the eaves
  pp(c, rectP(x, by - h, w, h), '#f6f2ea', 0.2);
  pp(c, rectP(x, by - h, w, 12), '#7a9ac0', 0.05); for (let k = 0; k < w / 14; k++) piece(c, circ(x + 7 + k * 14, by - h + 6, 3), '#f6f2ea', { mul: 0.2 });   // the painted frieze
  const roof = poly([[x - 16, by - h + 2], [x + w + 16, by - h + 2], [x + w - 6, by - h - 22], [x + 6, by - h - 22]]); pp(c, roof, '#5a6068', 0.2);
  clipped(c, roof, () => { for (let k = 0; k < w + 32; k += 7) piece(c, rectP(x - 16 + k, by - h - 24, 2.4, 30), '#464c54', { mul: 0.4 }); });
  for (const [ex, d] of [[x - 16, -1], [x + w + 16, 1]]) pp(c, poly([[ex, by - h + 2], [ex + d * 9, by - h - 9], [ex - d * 3, by - h - 2]]), '#5a6068', 0.05);
  pp(c, rectP(x + w * 0.42, by - 40, w * 0.16, 40), '#8a5a3a', 0.1); pp(c, rectP(x + w * 0.15, by - h + 30, 22, 20), '#8ab0c8', 0.05); pp(c, rectP(x + w * 0.7, by - h + 30, 22, 20), '#8ab0c8', 0.05);
}
function bicycle(c, x, by, s) {                          // a city bike, a basket on the front (drawn in two parts: back half here, basket front later)
  c.save(); c.translate(x, by); c.scale(s, s); c.lineCap = 'round';
  const wheel = wx => { c.save(); c.strokeStyle = '#2a2a32'; c.lineWidth = 5; c.beginPath(); c.arc(wx, -30, 30, 0, TAU); c.stroke(); c.strokeStyle = '#b8b8c0'; c.lineWidth = 1; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.moveTo(wx, -30); c.lineTo(wx + Math.cos(a) * 28, -30 + Math.sin(a) * 28); c.stroke(); } c.restore(); };
  wheel(-56); wheel(56);
  c.strokeStyle = '#3f8a9a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-56, -30); c.lineTo(-10, -30); c.lineTo(36, -74); c.moveTo(-10, -30); c.lineTo(-24, -76); c.lineTo(36, -74); c.lineTo(56, -30); c.moveTo(-56, -30); c.lineTo(-24, -76); c.stroke();
  pp(c, ell(-26, -80, 13, 4), '#5a3a2a', 0.1);                                                    // the saddle
  c.strokeStyle = '#2a2a32'; c.lineWidth = 4; c.beginPath(); c.moveTo(36, -74); c.lineTo(34, -96); c.lineTo(20, -100); c.stroke();
  c.restore();
}
function bikeBasket(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  const b = poly([[34, -112], [92, -112], [86, -74], [40, -74]]); pp(c, b, '#c89a5a', 0.2);
  clipped(c, b, () => { for (let k = 0; k < 10; k++) piece(c, slab([30 + k * 7, -114], [40 + k * 7, -70], 1.6), '#a8783e', { mul: 0.3 }); for (let k = 0; k < 4; k++) piece(c, rectP(30, -108 + k * 9, 70, 2), '#a8783e', { mul: 0.3 }); });
  pp(c, rectP(32, -116, 62, 6), '#b8884a', 0.1);
  c.restore();
}
function pcErhai(c, W, H) {
  skyBands(c, W, ['#5a9ad8', '#82b4e0', '#b8cce0', '#f0d8b8', '#f8c890'], 40, 210, 3800);           // late afternoon: blue going gold
  glow(c, 820, 230, 240, '255,214,150', 0.55);
  // Cangshan: a long blue range, its tops in cloud
  strip(c, -20, W + 20, x => ridge(x, 3801, 250, 120, 300), H, '#5a7aa8', { seed: 3801, rimCol: '#8aa8c8', shadow: 0.1 });
  for (const [x, y, w] of [[120, 160, 160], [460, 140, 200], [780, 170, 150]]) tornPiece(c, ellipsePts(x, y, w / 2, 18, 30), '#fbfbff', { amp: 3, seed: 3802 + x, rimCol: '#ffffff', shadow: 0.06 });
  strip(c, -20, W + 20, x => 272 + 6 * fbm1(x / 60, 4), H, '#6a8a6a', { seed: 3803, rimCol: '#8aa88a', shadow: 0.1 });
  baiHouse(c, 600, 288, 130, 60); baiHouse(c, 760, 290, 110, 52);
  strip(c, -20, W + 20, x => 292 + 1.5 * fbm1(x / 80, 5), H, '#2f86b8', { seed: 3804, rimCol: '#f6d8a8', amp: 1.5, shadow: 0.12 });   // the lake, deep turquoise
  wavyGlints(c, 760, 312, 6, 120, 3805, '#ffe2a0', '#f8c88a');
  // the lone tree standing in the water
  pp(c, slab([330, 372], [334, 318], 5), '#5a4434', 0.15); pp(c, slab([333, 340], [318, 322], 2.4), '#5a4434', 0.05);
  for (const [dx, dy, r] of [[0, -78, 26], [-18, -66, 20], [18, -64, 22], [4, -96, 18]]) tornPiece(c, ellipsePts(334 + dx, 372 + dy, r, r * 0.8, 20), '#4f8a4a', { amp: 2, seed: 3806 + dx, rim: 0, shadow: 0.12 });
  c.save(); c.globalAlpha = 0.25; pp(c, slab([332, 374], [336, 420], 5), '#2a4a6a', 0); c.restore();
  // the lakeside road, a few flowers
  strip(c, -20, W + 20, x => 430 + 4 * fbm1(x / 100, 6), H, '#c8b896', { seed: 3807, rimCol: '#e8dcc0', shadow: 0.2 });
  strip(c, -20, W + 20, x => 540 + 3 * fbm1(x / 90, 7), H, '#7aaa5a', { seed: 3808, rimCol: '#a8cc88', shadow: 0.18 });
  const rf = rng(3809); for (let k = 0; k < 16; k++) flower(c, rf() * W, 556 + rf() * 40, 5 + rf() * 3, ['#f26a8a', '#f5c04a', '#fbf2e8', '#c86ad0'][k % 4], 3810 + k, false);
  // a low white wall on the right, spilling bougainvillea
  pp(c, rectP(640, 470, 280, 80), '#f6f2ea', 0.22); pp(c, rectP(636, 462, 288, 10), '#7a8088', 0.15);
  const rb = rng(3820); for (let k = 0; k < 70; k++) { const x = 630 + rb() * 300, y = 420 + rb() * 90 + (x > 760 ? -10 : 10); piece(c, circ(x, y, 7 + rb() * 6), ['#d8386a', '#e8508a', '#c82a5a', '#f070a0'][k % 4], { mul: 0.35, scr: 0.15 }); if (k % 5 === 0) leaf(c, x, y, 12, 4, rb() * TAU, '#4f8a4a'); }
}
function pcErhaiFront(c, W, H, res) {
  pcErhai(c, W, H);
  bicycle(c, 430, 572, 1.3);
  pcParker(c, res, BOX_SIT, 0.64, p => drawSitB(p, 'bliss', 0.15, { outfit: 'tiedye', headRot: -0.12 }), 430 + 64 * 1.3, 572 - 76 * 1.3);   // in the basket, eyes shut, loving the breeze
  bikeBasket(c, 430, 572, 1.3);
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const [x, y, l] of [[440, 400, 60], [430, 424, 80], [446, 448, 50]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - l / 2, y - 6, x - l, y + 2); c.stroke(); } c.restore();   // the breeze
  const rp = rng(3821); for (let k = 0; k < 9; k++) piece(c, ell(280 + rp() * 200, 360 + rp() * 120, 4, 2.4, rp() * 3), ['#e8508a', '#d8386a'][k % 2], { mul: 0.3 });   // petals blowing past
  vignette(c, W, H, '120,150,190', 0.45, 1.05);
}

// ---- A Suzhou garden: through a round moon gate — a pavilion, a scholar's rock, willow, a lotus pond; a koi leaps and splashes him ----
function gardenPavilion(c, x, by, s) {                         // a little garden pavilion: red pillars, swooping roof
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-60, -8, 120, 8), '#d8d0c0', 0.2);
  for (const px of [-48, 48]) pp(c, rectP(px - 4, -80, 8, 72), '#a8382e', 0.12);
  pp(c, rectP(-52, -30, 104, 4), '#a8382e', 0.08);
  const roof = new Path2D(); roof.moveTo(-90, -78); roof.quadraticCurveTo(-60, -84, -40, -110); roof.lineTo(40, -110); roof.quadraticCurveTo(60, -84, 90, -78); roof.quadraticCurveTo(70, -90, 0, -92); roof.quadraticCurveTo(-70, -90, -90, -78); roof.closePath();
  pp(c, union(roof, poly([[-40, -110], [40, -110], [20, -126], [-20, -126]])), '#4a4e56', 0.2);
  for (const d of [-1, 1]) pp(c, poly([[d * 90, -78], [d * 102, -96], [d * 84, -84]]), '#4a4e56', 0.05);
  pp(c, circ(0, -130, 5), '#c8a050', 0.05);
  c.restore();
}
function taihuRock(c, x, by, s) {                       // a scholar's rock: grey, full of holes
  c.save(); c.translate(x, by); c.scale(s, s);
  const r = poly([[-30, 0], [-36, -40], [-20, -70], [-28, -100], [-6, -130], [14, -110], [8, -80], [30, -60], [26, -20], [34, 0]]);
  pp(c, r, '#a8acb4', 0.25);
  clipped(c, r, () => { for (const [hx, hy, hr] of [[-8, -96, 8], [10, -60, 10], [-16, -40, 7], [4, -22, 6], [-2, -118, 5]]) piece(c, ell(hx, hy, hr, hr * 1.2), '#6a6e78', { mul: 0.4 }); piece(c, rectP(10, -140, 40, 140), '#8a8e98', { mul: 0.3 }); });
  c.restore();
}
function lotusLeaf(c, x, y, r, seed) { const p = ell(x, y, r, r * 0.38); pp(c, p, '#4f9a5a', 0.12); piece(c, slab([x, y], [x + r * 0.9, y - r * 0.1], 1.4), '#7ac07a', { mul: 0.2 }); piece(c, slab([x, y], [x - r * 0.7, y + r * 0.2], 1.4), '#7ac07a', { mul: 0.2 }); }
function koi(c, x, y, s, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  pp(c, poly([[-26, 0], [-38, -10], [-36, 0], [-38, 10]]), col, 0.1);
  pp(c, union(ell(0, 0, 26, 10), circ(18, 0, 8)), '#fbf6ee', 0.15);
  clipped(c, union(ell(0, 0, 26, 10), circ(18, 0, 8)), () => { piece(c, ell(4, -2, 12, 8), col, { mul: 0.3 }); piece(c, ell(20, -4, 6, 5), col, { mul: 0.3 }); });
  for (const d of [-1, 1]) pp(c, poly([[6, d * 6], [-2, d * 16], [-6, d * 6]]), '#fbf6ee', 0.05);
  c.fillStyle = '#1a1a22'; c.beginPath(); c.arc(22, -3, 1.4, 0, TAU); c.fill();
  c.restore();
}
function pcSuzhou(c, W, H) {
  // the garden beyond the gate
  skyBands(c, W, ['#6a6aa8', '#a878a8', '#e89a98', '#f6b890', '#f8d4a0'], 40, 230, 3900);           // dusk
  glow(c, 450, 240, 220, '255,200,150', 0.45);
  strip(c, -20, W + 20, x => 300 + 6 * fbm1(x / 70, 2), H, '#6a9a6a', { seed: 3901, rimCol: '#8ab88a', shadow: 0.1 });
  gardenPavilion(c, 560, 330, 1.2);
  // a weeping willow
  pp(c, slab([250, 330], [262, 200], 10), '#5a4434', 0.15);
  c.save(); c.strokeStyle = '#7ab05a'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let k = 0; k < 18; k++) { const x0 = 200 + k * 7; c.beginPath(); c.moveTo(x0, 200); c.quadraticCurveTo(x0 - 6, 250, x0 - 2 + (k % 3) * 3, 300 + (k % 4) * 8); c.stroke(); } c.restore();
  tornPiece(c, ellipsePts(262, 200, 70, 26, 26), '#8ac06a', { amp: 2, seed: 3902, rim: 0, shadow: 0.1 });
  taihuRock(c, 380, 360, 1.1);
  strip(c, -20, W + 20, x => 360 + 2 * fbm1(x / 80, 3), H, '#5a9aa0', { seed: 3903, rimCol: '#a8d8d6', amp: 1.5, shadow: 0.12 });   // the pond
  const rl = rng(3904); for (let k = 0; k < 9; k++) lotusLeaf(c, 140 + rl() * 640, 400 + rl() * 70, 22 + rl() * 12, 3905 + k);
  for (const [x, y] of [[300, 392], [680, 414]]) { pp(c, slab([x, y], [x, y - 30], 1.6), '#4f8a4a', 0.03); pp(c, union(ell(x - 5, y - 36, 5, 9, -0.3), ell(x + 5, y - 36, 5, 9, 0.3), ell(x, y - 38, 5, 10)), '#f4a8bc', 0.08); }
  koi(c, 230, 460, 0.9, 0.3, '#e8603c'); koi(c, 720, 470, 0.8, 2.8, '#f5a04a');
  strip(c, -20, W + 20, x => 500 + 2 * fbm1(x / 90, 4), H, '#d8d0c0', { seed: 3906, rimCol: '#f0eadc', shadow: 0.2 });   // the stone edge of the pond
  for (let k = 0; k < 8; k++) piece(c, rectP(k * 120 - 10, 504, 2, 100), '#b8ae9c', { mul: 0.3 });
  // the white wall with its round moon gate, and a lattice window
  const wall = new Path2D(); wall.rect(-20, -20, W + 40, H + 40); wall.moveTo(450 + 290, 300); wall.ellipse(450, 300, 290, 290, 0, 0, TAU, true);
  c.save(); castShadow(c, wall, 6, 3, 6, 0.25); piece(c, wall, '#f6f2ea', { mul: 0.3, scr: 0.2 }); c.restore();
  c.save(); c.strokeStyle = '#8a8478'; c.lineWidth = 10; c.beginPath(); c.arc(450, 300, 294, 0, TAU); c.stroke(); c.restore();
  piece(c, rectP(-20, -20, W + 40, 34), '#4a4e56', { mul: 0.3 });                                // the dark tiles along the wall top
  // lattice windows either side of the gate, warm light behind them
  for (const wx of [70, 830]) {
    glow(c, wx, 300, 70, '255,200,130', 0.55);
    const win = rectP(wx - 44, 250, 88, 100); pp(c, win, '#ffd890', 0.1);
    clipped(c, win, () => { c.save(); c.strokeStyle = '#5a4a42'; c.lineWidth = 4; for (let k = -6; k < 6; k++) { c.beginPath(); c.moveTo(wx - 60 + k * 16, 240); c.lineTo(wx + 60 + k * 16, 360); c.stroke(); c.beginPath(); c.moveTo(wx + 60 + k * 16, 240); c.lineTo(wx - 60 + k * 16, 360); c.stroke(); } c.restore(); });
    c.save(); c.strokeStyle = '#4a4e56'; c.lineWidth = 6; c.strokeRect(wx - 44, 250, 88, 100); c.restore();
  }
  blossomBranch(c, -10, 10, 200, 60, 3910, ['#fbf2f2', '#f6c8d0', '#fde8ec']);                    // plum over the wall
  // red lanterns hung over the gate, lit
  c.save(); c.strokeStyle = 'rgba(40,24,24,0.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(200, 18); c.quadraticCurveTo(450, 60, 700, 18); c.stroke(); c.restore();
  for (const [x, y] of [[290, 52], [450, 66], [610, 52]]) redLantern(c, x, y, 0.8);
}
function pcSuzhouFront(c, W, H, res) {
  pcSuzhou(c, W, H);
  pcParker(c, res, BOX_SIT, 0.78, p => drawSitB(p, 'surprised', 0, { pack: true, headRot: -0.1 }), 560, 560, true);
  koi(c, 420, 450, 1.3, -0.9, '#e8603c');                                                        // the one that leapt out
  for (const [x, y, r] of [[380, 470, 6], [400, 430, 4], [450, 440, 5], [470, 410, 3.5], [500, 430, 4], [440, 400, 3]]) { const p = new Path2D(); p.moveTo(x, y - r * 1.6); p.quadraticCurveTo(x + r, y, x, y + r); p.quadraticCurveTo(x - r, y, x, y - r * 1.6); pp(c, p, '#a8d8f0', 0.08); }   // the splash
  vignette(c, W, H, '150,150,140', 0.45, 1.05);
}

// ---- Shifen, Taiwan (dressed: the flower waistcoat): night on the old railway street, sky lanterns rising with people's wishes ----
function skyLantern(c, x, y, s, col, lit = 1) {          // a Shifen sky lantern: four paper sides, wider at the top, a flame inside
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, 6, 46, '255,190,110', 0.55 * lit);
  const p = poly([[-17, -22], [17, -22], [12, 22], [-12, 22]]); pp(c, p, col, 0.1);
  clipped(c, p, () => { piece(c, rectP(-2, -24, 4, 48), shade(col, 0.85), { mul: 0.3 }); glow(c, 0, 16, 18, '255,240,180', 0.8); });
  c.save(); c.strokeStyle = 'rgba(90,40,30,0.55)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (const [x0, y0, x1] of [[-9, -10, -3], [-8, -2, -4], [3, -12, 8], [4, -3, 9]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0 + 4); c.stroke(); } c.restore();   // brush strokes: wishes
  pp(c, rectP(-12, 21, 24, 3), '#5a3a2a', 0.05);
  c.restore();
}
function shopRow(c, x0, x1, by, side, seed) {           // shophouses along the tracks, lit up, little signs
  const r = rng(seed); let x = x0;
  while (x < x1) {
    const w = 70 + r() * 40, h = 90 + r() * 50, col = ['#8a6a5a', '#6a5a6a', '#7a6a58', '#5a5a6a'][Math.floor(r() * 4)];
    pp(c, rectP(x, by - h, w, h), col, 0.2);
    for (let k = 0; k < 2; k++) { const wy = by - h + 14 + k * 34; glow(c, x + w / 2, wy + 10, 22, '255,200,120', 0.5); pp(c, rectP(x + 10, wy, w - 20, 20), '#ffd27a', 0.05); }
    pp(c, rectP(x + w * 0.2, by - 34, w * 0.6, 34), '#ffcf7a', 0.05); glow(c, x + w / 2, by - 16, 30, '255,190,110', 0.5);
    pp(c, rectP(x + (side < 0 ? w - 12 : 4), by - h + 6, 10, 46), ['#d9383a', '#f5c04a', '#3f8a5a'][Math.floor(r() * 3)], 0.1);   // a hanging shop sign
    pp(c, rectP(x - 4, by - h - 6, w + 8, 8), '#3a3036', 0.15);
    x += w + 4;
  }
}
function pcShifen(c, W, H) {
  skyBands(c, W, ['#141a3e', '#1e2650', '#2a3462', '#3a3e70', '#4e4678'], 40, 240, 4000);
  const rs = rng(4001); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(255,246,214,${0.3 + rs() * 0.6})`; c.beginPath(); c.arc(rs() * W, rs() * 240, 0.6 + rs() * 1.2, 0, TAU); c.fill(); }
  strip(c, -20, W + 20, x => ridge(x, 4002, 300, 90, 240), H, '#2a3050', { seed: 4002, rimCol: '#3e4670', shadow: 0.1 });   // the hills round the valley
  shopRow(c, -20, 330, 420, -1, 4003); shopRow(c, 580, W + 20, 420, 1, 4004);
  // the old railway running down the middle of the street, towards us
  const bed = poly([[330, 420], [580, 420], [900, 610], [10, 610]]); pp(c, bed, '#5a5258', 0.2);
  clipped(c, bed, () => { for (let k = 0; k < 14; k++) { const u = k / 14, e = u * u, y = lerp(424, 610, e), half = lerp(80, 340, e); piece(c, rectP(455 - half, y, half * 2, 3 + e * 6), '#7a6a5a', { mul: 0.4 }); } });
  for (const d of [-1, 1]) pp(c, poly([[455 + d * 40, 420], [455 + d * 44, 420], [455 + d * 230, 612], [455 + d * 212, 612]]), '#b8b8c8', 0.08);   // the rails
  // lanterns going up into the night, small and high, big and low
  const cols = ['#e2574a', '#f5c04a', '#f08ab0', '#f6e6c8', '#e98a3c'], rl = rng(4005);
  for (let k = 0; k < 14; k++) { const x = 60 + rl() * 780, y = 40 + rl() * 220, s = 0.35 + (y / 260) * 0.45; skyLantern(c, x, y, s, cols[k % cols.length], 0.8); }
}
function pcShifenFront(c, W, H, res) {
  pcShifen(c, W, H);
  skyLantern(c, 600, 330, 1.5, '#e2574a');                                                         // theirs, just let go, rising past
  c.save(); c.strokeStyle = 'rgba(255,236,190,0.6)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(600, 380); c.quadraticCurveTo(590, 440, 620, 500); c.stroke(); c.restore();   // its rising path
  pcParker(c, res, BOX_SIT, 0.84, p => drawSitB(p, 'stars', 0.2, { pack: true, outfit: 'flower', paws: 'up', headRot: -0.3, headDy: -6 }), 420, 596);
  vignette(c, W, H, '40,30,80', 0.42, 1.0);
}

// ---- Okinawa, Japan: a red-tiled roof with a shisa on it, hibiscus, a white beach and a green-blue sea; he tried the bitter melon ----
function shisa(c, x, by, s, flip) {                     // the lion-dog guardian on the roof, sitting, facing us: a big curly mane, a wide grin
  c.save(); c.translate(x, by); c.scale(flip ? -s : s, s);
  const ter = '#d8723a', terD = '#b85a2a';
  pp(c, union(ell(0, -18, 20, 18), rectP(-18, -18, 36, 18)), ter, 0.2);                                   // body
  for (const d of [-1, 1]) pp(c, union(rectP(d * 9 - 5, -24, 10, 24), ell(d * 9, -1, 7, 4)), terD, 0.08);   // front legs
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; pp(c, circ(Math.cos(a) * 21, -46 + Math.sin(a) * 19, 7), terD, 0.05); }   // the curly mane
  pp(c, circ(0, -46, 18), ter, 0.12);
  for (const d of [-1, 1]) { pp(c, circ(d * 7, -51, 5), '#fbf2e8', 0.03); piece(c, circ(d * 7, -51, 2.6), '#2a1a14', { mul: 0.2 }); pp(c, slab([d * 3, -59], [d * 12, -61], 2.4), terD, 0.03); }   // big eyes, bushy brows
  pp(c, ell(0, -44, 5, 3.4), '#8a3a1e', 0.03);
  const m = new Path2D(); m.moveTo(-11, -38); m.quadraticCurveTo(0, -28, 11, -38); m.quadraticCurveTo(0, -33, -11, -38); m.closePath(); pp(c, m, '#7a2a1a', 0.03);
  for (let k = 0; k < 4; k++) piece(c, rectP(-8 + k * 4.4, -37, 2.6, 3), '#fbf2e8', { mul: 0.1 });         // the grin
  pp(c, union(circ(20, -26, 6), circ(24, -34, 4.5)), terD, 0.05);                                       // tail curl
  c.restore();
}
function hibiscus(c, x, y, r, seed) {
  const q = rng(seed), p = new Path2D(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + q(); p.addPath(ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.62, r * 0.48, a)); }
  pp(c, p, '#e2394a', 0.15); piece(c, circ(x, y, r * 0.25), '#a8182a', { mul: 0.3 }); pp(c, slab([x, y], [x + r * 0.8, y - r * 0.6], 1.6), '#f5c04a', 0.05);
}
function goyaPlate(c, x, y, s) {                        // goya champuru: green bitter-melon slices and egg on a plate
  c.save(); c.translate(x, y); c.scale(s, s);
  pp(c, ell(0, 0, 40, 13), '#f6f2ea', 0.2); piece(c, ell(0, -1, 32, 9), '#e6ddd0', { mul: 0.2 });
  const r = rng(4101); for (let k = 0; k < 9; k++) { const gx = -24 + r() * 48, gy = -4 + r() * 6; pp(c, ell(gx, gy, 7, 3.4, r()), '#5f9a4a', 0.05); piece(c, ell(gx, gy, 4, 1.8, r()), '#9ac87a', { mul: 0.2 }); }
  for (let k = 0; k < 5; k++) pp(c, ell(-20 + r() * 40, -5 + r() * 5, 5, 3), '#f5d04a', 0.05);
  c.restore();
}
function pcOkinawa(c, W, H) {
  skyBands(c, W, ['#2f8ae0', '#4a9ce6', '#6ab0ea', '#92c8ee', '#c8e4f2'], 40, 190, 4100);
  for (const [x, y, w] of [[160, 90, 170], [560, 60, 220], [820, 130, 140]]) { tornPiece(c, ellipsePts(x, y, w / 2, 26, 30), '#fbfbff', { amp: 3, seed: 4110 + x, rimCol: '#ffffff', shadow: 0.06 }); tornPiece(c, ellipsePts(x - w * 0.2, y - 16, w * 0.3, 22, 24), '#fbfbff', { amp: 3, seed: 4111 + x, rim: 0, shadow: 0.04 }); }
  // the sea: deep blue far out, then emerald, then turquoise over the sand
  strip(c, -20, W + 20, x => 230 + 1.2 * fbm1(x / 90, 2), H, '#1f6aa8', { seed: 4102, rimCol: '#8ac8e8', amp: 1.2, shadow: 0.06 });
  strip(c, -20, W + 20, x => 262 + 3 * Math.sin(x / 80), H, '#1fa8a0', { seed: 4103, rimCol: '#8ae0d0', amp: 2, shadow: 0.06 });
  strip(c, -20, W + 20, x => 296 + 4 * Math.sin(x / 70 + 1), H, '#5ad0c0', { seed: 4104, rimCol: '#c8f4ea', amp: 2, shadow: 0.06 });
  wavyGlints(c, 600, 250, 4, 120, 4105, '#ffffff', '#d6f6f0');
  strip(c, -20, W + 20, x => 330 + 5 * Math.sin(x / 60), H, '#f6eedc', { seed: 4106, rimCol: '#ffffff', shadow: 0.15 });   // white sand
  // an Okinawan house on the left: red tiles laid in white mortar, a shisa on the ridge
  pp(c, rectP(-20, 250, 250, 140), '#e8dcc8', 0.2); pp(c, rectP(60, 300, 60, 90), '#7a5a3a', 0.1); pp(c, rectP(150, 290, 50, 40), '#8ab0c8', 0.05);
  const roof = poly([[-40, 260], [270, 260], [230, 200], [0, 200]]); pp(c, roof, '#d8543a', 0.25);
  clipped(c, roof, () => { for (let y = 200; y < 262; y += 10) piece(c, rectP(-40, y, 320, 2.4), '#fbf2e8', { mul: 0.2 }); for (let x = -40; x < 280; x += 14) piece(c, rectP(x, 196, 2, 70), '#b8432a', { mul: 0.2 }); });
  shisa(c, 120, 204, 1.25, false);
  // hibiscus bushes on the right
  for (const [x, y, r] of [[820, 330, 70], [720, 350, 50]]) tornPiece(c, ellipsePts(x, y, r, r * 0.7, 26), '#3f8a4a', { amp: 3, seed: 4120 + x, rim: 0, shadow: 0.15 });
  const rh = rng(4121); for (let k = 0; k < 10; k++) hibiscus(c, 680 + rh() * 210, 300 + rh() * 80, 11 + rh() * 5, 4122 + k);
  // a woven mat on the sand where lunch was served
  const mat = poly([[300, 470], [760, 460], [800, 600], [250, 610]]); pp(c, mat, '#d8b878', 0.2);
  clipped(c, mat, () => { for (let k = 0; k < 20; k++) piece(c, slab([240 + k * 30, 460], [220 + k * 32, 610], 2), '#b8985a', { mul: 0.3 }); });
}
function pcOkinawaFront(c, W, H, res) {
  pcOkinawa(c, W, H);
  goyaPlate(c, 660, 520, 1.4);
  pcParker(c, res, BOX_FLAT, 0.98, p => drawFlatB(p, 0, 'yuck'), 440, 578);                       // one bite of bitter melon, and he's flat out: "bleh"
  vignette(c, W, H, '120,170,190', 0.45, 1.05);
}

// ---- Ayutthaya, Thailand (dressed: the Songkran shirt and sunglasses): old brick chedis at golden hour; an elephant showers him and he twirls ----
function chedi(c, x, by, s, col) {                      // a bell-shaped brick stupa with a spire of rings
  c.save(); c.translate(x, by); c.scale(s, s);
  pp(c, rectP(-46, -20, 92, 20), shade(col, 0.9), 0.2); pp(c, rectP(-38, -34, 76, 14), col, 0.15);
  const bell = new Path2D(); bell.moveTo(-34, -34); bell.quadraticCurveTo(-36, -96, 0, -104); bell.quadraticCurveTo(36, -96, 34, -34); bell.closePath(); pp(c, bell, col, 0.2);
  clipped(c, bell, () => { piece(c, rectP(4, -110, 40, 80), shade(col, 0.8), { mul: 0.3 }); for (let k = 0; k < 10; k++) piece(c, rectP(-40, -40 - k * 7, 80, 1.4), shade(col, 0.75), { mul: 0.3 }); });
  pp(c, rectP(-8, -116, 16, 12), col, 0.1); for (let k = 0; k < 7; k++) pp(c, ell(0, -120 - k * 7, 7 - k * 0.8, 3), col, 0.05);
  pp(c, slab([0, -168], [0, -186], 2), col, 0.03);
  c.restore();
}
function elephant(c, x, by, s, flip, spray) {
  c.save(); c.translate(x, by); c.scale(flip ? -s : s, s);
  const grey = '#9a9aa8', greyD = '#7a7a88';
  for (const lx of [-46, 30]) pp(c, rectP(lx, -50, 20, 50), greyD, 0.1);
  pp(c, union(ell(0, -74, 70, 46), circ(52, -96, 34)), grey, 0.22);
  pp(c, poly([[-30, -112], [30, -112], [36, -60], [-36, -60]]), '#c8322e', 0.1); for (let k = 0; k < 6; k++) piece(c, circ(-26 + k * 10, -64, 3), '#f5c04a', { mul: 0.2 });   // a red saddle cloth with gold edging
  for (const lx of [-34, 44]) pp(c, rectP(lx, -50, 22, 52), grey, 0.12);
  pp(c, ell(40, -96, 22, 30, 0.2), '#8a8a98', 0.1);                                              // the ear
  const tr = new Path2D(); tr.moveTo(76, -100); tr.quadraticCurveTo(110, -92, 112, -130); tr.quadraticCurveTo(116, -150, 104, -160); tr.lineTo(96, -152); tr.quadraticCurveTo(104, -140, 98, -124); tr.quadraticCurveTo(96, -104, 70, -84); tr.closePath();
  pp(c, tr, grey, 0.12);                                                                           // the trunk, raised
  c.fillStyle = '#2a2a32'; c.beginPath(); c.arc(64, -104, 3, 0, TAU); c.fill(); pp(c, slab([70, -84], [84, -76], 4), '#fbf6ea', 0.05);
  c.restore();
  if (spray) { const sx = flip ? x - 100 * s : x + 100 * s, sy = by - 158 * s, d = flip ? -1 : 1, r = rng(4201);   // the shower: an arc of water and drops
    c.save(); c.strokeStyle = 'rgba(200,236,255,0.85)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + d * 120, sy - 140, sx + d * 230, sy + 40); c.stroke(); c.restore();
    for (let k = 0; k < 26; k++) { const u = r(), px = sx + d * (60 + u * 200) + (r() - 0.5) * 50, py = sy - 60 + u * 150 + (r() - 0.5) * 60; const p = new Path2D(); p.moveTo(px, py - 6); p.quadraticCurveTo(px + 4, py, px, py + 3); p.quadraticCurveTo(px - 4, py, px, py - 6); pp(c, p, '#bfe6f8', 0.05); } }
}
function pcAyutthaya(c, W, H) {
  skyBands(c, W, ['#5a5aa0', '#c8708a', '#f2905a', '#f8b060', '#fcd890'], 40, 250, 4200);
  glow(c, 220, 240, 240, '255,190,120', 0.6); tornPiece(c, ellipsePts(220, 244, 32, 32, 36), '#ffd98a', { amp: 1.2, seed: 4202, shadow: 0, rimCol: '#fff3cc' });
  strip(c, -20, W + 20, x => 300 + 3 * fbm1(x / 60, 2), H, '#8a5a5a', { seed: 4203, rim: 0, shadow: 0.08 });
  for (const [x, s] of [[120, 0.8], [330, 1.4], [520, 1.0], [700, 1.25], [860, 0.75]]) chedi(c, x, 330, s, x === 330 ? '#b8603a' : '#a85a3a');
  const rt = rng(4204); for (let k = 0; k < 6; k++) { const x = 40 + k * 160 + rt() * 40; tornPiece(c, ellipsePts(x, 300, 40, 26, 22), '#4a6a3a', { amp: 2, seed: 4205 + k, rim: 0, shadow: 0.1 }); }
  strip(c, -20, W + 20, x => 336 + 4 * fbm1(x / 80, 3), H, '#c89a5a', { seed: 4206, rimCol: '#e8c080', shadow: 0.15 });   // the warm earth of the old city
  for (let k = 0; k < 7; k++) pp(c, rectP(60 + k * 120, 380 + (k % 2) * 30, 50, 16), '#a8603a', 0.15);   // fallen bricks, old walls
  strip(c, -20, W + 20, x => 470 + 3 * fbm1(x / 90, 4), H, '#d8b070', { seed: 4207, rimCol: '#f0d090', shadow: 0.18 });
  const rp = rng(4208); for (let k = 0; k < 18; k++) piece(c, ell(rp() * W, 500 + rp() * 90, 8 + rp() * 10, 2.4, 0), '#e8c890', { mul: 0.3 });   // puddles catching the light
}
function pcAyutthayaFront(c, W, H, res) {
  pcAyutthaya(c, W, H);
  elephant(c, 230, 560, 1.3, false, true);
  pcParker(c, res, BOX_SHAKE, 0.86, p => drawShakeB(p, 1, { pack: true, outfit: 'songkran' }), 640, 580);          // soaked by the elephant: a big shake, drops flying
  vignette(c, W, H, '150,80,80', 0.42, 1.0);
}

// ---- West Lake, Hangzhou, in snow: the Broken Bridge, Leifeng Pagoda across the water, a plum tree in flower; he looks out from the bridge ----
function leifeng(c, x, by, s) {                          // an octagonal pagoda of five storeys, golden-brown roofs
  c.save(); c.translate(x, by); c.scale(s, s);
  let y = 0;
  for (let f = 0; f < 5; f++) { const w = 44 - f * 5, h = 22; pp(c, rectP(-w / 2, y - h, w, h), '#c87a3a', 0.12); piece(c, rectP(-w / 2 + 6, y - h + 5, w - 12, 10), '#e8a050', { mul: 0.2 }); y -= h; pp(c, poly([[-w / 2 - 12, y + 3], [w / 2 + 12, y + 3], [w / 2 + 2, y - 7], [-w / 2 - 2, y - 7]]), '#7a4a2a', 0.12); piece(c, poly([[-w / 2 - 12, y + 1], [w / 2 + 12, y + 1], [w / 2 + 6, y - 3], [-w / 2 - 6, y - 3]]), '#fbfbff', { mul: 0.1 }); y -= 7; }
  pp(c, slab([0, y], [0, y - 22], 3), '#c8a050', 0.05);
  c.restore();
}
function pcWestLake(c, W, H) {
  skyBands(c, W, ['#a8b4c8', '#b8c2d2', '#c8d0dc', '#d8dee6', '#e6e8ec'], 40, 230, 4300);
  // far hills under snow
  strip(c, -20, W + 20, x => ridge(x, 4301, 250, 80, 260), H, '#9aa4b4', { seed: 4301, rimCol: '#f4f6fa', shadow: 0.06 });
  strip(c, -20, W + 20, x => ridge(x, 4302, 270, 50, 200), H, '#8a96a6', { seed: 4302, rimCol: '#fbfbff', shadow: 0.08 });
  leifeng(c, 700, 262, 1.15);
  strip(c, -20, W + 20, x => 276 + 1.5 * fbm1(x / 80, 3), H, '#8aa0a4', { seed: 4303, rimCol: '#e6eef0', amp: 1.2, shadow: 0.1 });   // the lake, still and grey-green
  c.save(); c.globalAlpha = 0.5; strip(c, -20, W + 20, x => 282 + 4 * Math.sin(x / 90), 300, '#f4f6f8', { seed: 4304, rim: 0, shadow: 0, amp: 3 }); c.restore();   // mist on the water
  // the long causeway and the arched Broken Bridge, white with snow
  pp(c, rectP(-20, 330, 420, 14), '#8a8a8a', 0.12); piece(c, rectP(-20, 326, 420, 6), '#fbfbff', { mul: 0.1 });
  const br = new Path2D(); br.moveTo(380, 344); br.quadraticCurveTo(520, 260, 660, 344); br.lineTo(660, 352); br.lineTo(380, 352); br.closePath();
  const arch = new Path2D(); arch.moveTo(470, 352); arch.quadraticCurveTo(520, 300, 570, 352); arch.closePath();
  c.save(); castShadow(c, br, 3, 1, 3, 0.15); piece(c, br, '#a8a8a4', { mul: 0.3 }); c.globalCompositeOperation = 'destination-out'; c.fill(arch); c.restore();
  piece(c, (() => { const p = new Path2D(); p.moveTo(380, 344); p.quadraticCurveTo(520, 260, 660, 344); p.lineTo(660, 338); p.quadraticCurveTo(520, 254, 380, 338); p.closePath(); return p; })(), '#fbfbff', { mul: 0.1 });   // snow along it
  // bare willows
  for (const x of [80, 230]) { pp(c, slab([x, 330], [x + 4, 250], 6), '#5a4a44', 0.12); c.save(); c.strokeStyle = 'rgba(90,74,68,0.8)'; c.lineWidth = 1.4; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(x + 4, 256); c.quadraticCurveTo(x - 30 + k * 6, 260, x - 34 + k * 7, 300 + (k % 3) * 8); c.stroke(); } c.restore(); }
}
function pcWestLakeFront(c, W, H, res) {
  pcWestLake(c, W, H);
  // the stone railing of the bridge he's standing on, snow along its top
  pp(c, rectP(-20, 446, W + 40, 60), '#b8b4ac', 0.25); for (let k = 0; k < 9; k++) pp(c, rectP(-10 + k * 110, 436, 20, 74), '#a8a49c', 0.15);
  piece(c, rectP(-20, 440, W + 40, 8), '#fbfbff', { mul: 0.1 }); for (let k = 0; k < 9; k++) piece(c, ell(k * 110, 436, 13, 5), '#fbfbff', { mul: 0.1 });
  pp(c, rectP(-20, 506, W + 40, 120), '#d8d6d0', 0.15); piece(c, rectP(-20, 506, W + 40, 10), '#fbfbff', { mul: 0.1 });
  const rp = rng(4310); for (let k = 0; k < 8; k++) pp(c, ell(150 + k * 22, 560 + (k % 2) * 10, 5, 2.4), '#b8c0cc', 0);   // paw prints in the snow
  pcParker(c, res, BOX_SILL, 0.62, p => drawSillB(p, 236, 0.15, -0.4), 500, 600);              // up on his hind legs, front paws on the railing, looking across at the pagoda
  // a plum tree in flower, and snow falling
  pp(c, slab([-10, 300], [140, 180], 10), '#4a3a36', 0.2); pp(c, slab([60, 240], [150, 260], 5), '#4a3a36', 0.1); pp(c, slab([100, 210], [190, 160], 4), '#4a3a36', 0.1);
  const rb = rng(4311); for (let k = 0; k < 36; k++) flower(c, rb() * 200, 150 + rb() * 140, 5 + rb() * 3, ['#e8506a', '#f07890', '#d83a5a'][k % 3], 4312 + k, false);
  const rf = rng(4313); for (let k = 0; k < 70; k++) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(rf() * W, rf() * H, 1.4 + rf() * 2.2, 0, TAU); c.fill(); }
  vignette(c, W, H, '140,150,170', 0.45, 1.05);
}

// ---- Lijiang Old Town (dressed: the tie-dye cape): morning, Jade Dragon Snow Mountain over the grey-tiled roofs, a big waterwheel, a stone lane; a long stretch in the sun ----
function naxiRoofs(c, x0, x1, by, seed) {               // rows of grey tiled roofs with upturned corners, stepping up the hill
  const r = rng(seed);
  for (let row = 0; row < 3; row++) { let x = x0 - row * 30; const y = by - row * 34;
    while (x < x1) { const w = 90 + r() * 50, wall = ['#f2e6d0', '#e8d8bc', '#ead2b0'][Math.floor(r() * 3)];
      pp(c, rectP(x, y - 30, w, 30), wall, 0.12); pp(c, rectP(x + w * 0.4, y - 22, 14, 18), '#8a5a3a', 0.05);
      const roof = poly([[x - 12, y - 28], [x + w + 12, y - 28], [x + w - 4, y - 46], [x + 4, y - 46]]); pp(c, roof, '#5a5e68', 0.15);
      clipped(c, roof, () => { for (let k = 0; k < w + 24; k += 6) piece(c, rectP(x - 12 + k, y - 48, 2, 22), '#464a54', { mul: 0.4 }); });
      for (const [ex, d] of [[x - 12, -1], [x + w + 12, 1]]) pp(c, poly([[ex, y - 28], [ex + d * 8, y - 38], [ex - d * 2, y - 32]]), '#5a5e68', 0.05);
      x += w + 18; } }
}
function waterwheel(c, x, y, r, t) {
  c.save(); c.translate(x, y);
  pp(c, circ(0, 0, r), '#8a6a4a', 0.25); piece(c, circ(0, 0, r - 10), '#a8885e', { mul: 0.3 });
  c.save(); c.rotate(t); for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); pp(c, rectP(-3, -r, 6, r), '#6a4a32', 0.05); pp(c, rectP(-10, -r - 6, 20, 10), '#7a5a3a', 0.08); } c.restore();
  pp(c, circ(0, 0, 10), '#5a3a2a', 0.1);
  c.restore();
}
function pcLijiang(c, W, H) {
  skyBands(c, W, ['#5aa0e0', '#78b2e6', '#98c6ec', '#bcdaee', '#e0ecee'], 40, 200, 4400);
  // Jade Dragon Snow Mountain: a long jagged white range
  const pk = [[-20, 230], [60, 170], [120, 196], [200, 120], [250, 150], [320, 96], [380, 140], [440, 110], [520, 160], [600, 130], [680, 176], [760, 150], [840, 190], [920, 170], [920, 260], [-20, 260]];
  const m = tornPiece(c, pk, '#8a9ab8', { amp: 2.5, seed: 4401, rimCol: '#b8c4d8', shadow: 0.08 });
  clipped(c, m, () => { for (let i = 1; i < pk.length - 2; i++) { const [px, py] = pk[i]; piece(c, poly([[px - 40, py + 50], [px, py - 2], [px + 36, py + 46], [px + 12, py + 36], [px, py + 54], [px - 14, py + 38]]), '#fbfbff', { mul: 0.2, scr: 0.2 }); } });
  strip(c, -20, W + 20, x => 250 + 8 * fbm1(x / 80, 2), H, '#5f8a5a', { seed: 4402, rimCol: '#8ab080', shadow: 0.1 });
  naxiRoofs(c, -20, W + 20, 360, 4403);
  // a stone channel of clear water running across, the waterwheel turning on the left, a little stone bridge
  pp(c, rectP(-20, 370, W + 40, 40), '#4aa0b8', 0.12); wavyGlints(c, 600, 380, 3, 120, 4404, '#ffffff', '#d6f0f6');
  pp(c, rectP(-20, 364, W + 40, 8), '#b8ae9e', 0.1); pp(c, rectP(-20, 408, W + 40, 8), '#a89e8e', 0.1);
  waterwheel(c, 110, 340, 70, 0.3);
  const br = new Path2D(); br.moveTo(520, 372); br.quadraticCurveTo(600, 336, 680, 372); br.lineTo(680, 380); br.quadraticCurveTo(600, 356, 520, 380); br.closePath(); pp(c, br, '#c8beae', 0.15);
  for (const [x, y] of [[300, 300], [380, 300], [760, 290]]) redLantern(c, x, y, 0.55);
  // the stone-paved lane in the sun
  strip(c, -20, W + 20, x => 416 + 2 * fbm1(x / 80, 5), H, '#c8b89e', { seed: 4405, rimCol: '#e8dcc4', shadow: 0.15 });
  const rc = rng(4406); for (let row = 0; row < 8; row++) for (let k = 0; k < 14; k++) { const x = -30 + k * 70 + (row % 2) * 35 + rc() * 10, y = 430 + row * 22 + row * row * 0.8; piece(c, ell(x, y, 30 + row * 2, 8 + row), ['#d4c4a8', '#c4b498', '#dccdb0'][(k + row) % 3], { mul: 0.4, scr: 0.15 }); }
  glow(c, 700, 120, 260, '255,240,200', 0.35);
}
function pcLijiangFront(c, W, H, res) {
  pcLijiang(c, W, H);
  pcParker(c, res, BOX_STAND, 0.86, p => drawStandB(p, { ...STAND0, tilt: -0.08, legK: 1.15, legs: { fn: { a: 0.35, lift: 0 }, ff: { a: 0.25, lift: 0 }, hn: { a: -1.1, lift: 12 }, hf: { a: -0.3, lift: 0 } }, head: { view: 'side', dx: 4, dy: -10, rot: -0.32 }, expr: 'sleepy', wag: -0.2, pack: true, outfit: 'tiedye' }), 440, 572);   // a long morning stretch, one hind leg pushed out behind
  for (const [x, y] of [[520, 380], [540, 360], [508, 360]]) { c.save(); c.strokeStyle = 'rgba(255,236,170,0.9)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10, y - 10); c.stroke(); c.restore(); }   // a little "mmm" of effort
  vignette(c, W, H, '140,150,170', 0.45, 1.05);
}

// ---- Wuzhen water town (dressed: the blue-print jacket and felt hat): blue hour, white walls and stepped gables on the canal, lanterns, a stone arch; he's seasick in the boat ----
function wuzhenHouse(c, x, by, w, h) {
  pp(c, rectP(x, by - h, w, h), '#eae6de', 0.2);
  const g = poly([[x, by - h], [x, by - h - 16], [x + w * 0.25, by - h - 16], [x + w * 0.25, by - h - 30], [x + w * 0.75, by - h - 30], [x + w * 0.75, by - h - 16], [x + w, by - h - 16], [x + w, by - h]]);
  pp(c, g, '#eae6de', 0.15); for (const [a, b, y] of [[0, 0.25, -16], [0.25, 0.75, -30], [0.75, 1, -16]]) pp(c, rectP(x + w * a - 4, by - h + y - 5, w * (b - a) + 8, 6), '#3a3a42', 0.08);   // stepped "horse-head" gables
  for (let k = 0; k < 2; k++) { const wx = x + w * (0.2 + k * 0.45); glow(c, wx + 12, by - h * 0.55, 24, '255,200,120', 0.6); pp(c, rectP(wx, by - h * 0.65, 24, 22), '#ffd27a', 0.05); }
  pp(c, rectP(x, by - 18, w, 18), '#5a4a42', 0.1); for (let k = 0; k < w / 16; k++) piece(c, rectP(x + 4 + k * 16, by - 16, 2, 16), '#3a2e2a', { mul: 0.3 });   // the wooden waterside storey
}
function wupengBoat(c, x, y, s) {                       // a little black-awning boat
  c.save(); c.translate(x, y); c.scale(s, s);
  pp(c, poly([[-120, -10], [110, -10], [140, -30], [120, 6], [-104, 8], [-136, -26]]), '#6a4a32', 0.25); piece(c, rectP(-120, -10, 230, 4), '#8a6a4a', { mul: 0.3 });
  const aw = new Path2D(); aw.moveTo(-70, -10); aw.quadraticCurveTo(-60, -62, 0, -64); aw.quadraticCurveTo(60, -62, 70, -10); aw.closePath(); pp(c, aw, '#2a2a30', 0.2);
  clipped(c, aw, () => { for (let k = -70; k < 70; k += 10) piece(c, rectP(k, -70, 2, 70), '#3a3a42', { mul: 0.4 }); });
  pp(c, slab([-130, -24], [-180, 40], 3), '#7a5a3a', 0.05);                                        // the scull
  c.restore();
}
function pcWuzhen(c, W, H) {
  skyBands(c, W, ['#1e2a5a', '#2e3a72', '#4a4a86', '#6a5a92', '#9a7aa0'], 40, 220, 4500);
  glow(c, 760, 80, 70, '255,240,200', 0.4); tornPiece(c, ellipsePts(760, 80, 18, 18, 26), '#fff2c4', { amp: 1, seed: 4501, shadow: 0, rimCol: '#fffbe8' });
  let x = -20; const r = rng(4502); while (x < W) { const w = 110 + r() * 60, h = 120 + r() * 40; wuzhenHouse(c, x, 320, w, h); x += w + 6; }
  const br = new Path2D(); br.moveTo(330, 330); br.quadraticCurveTo(450, 230, 570, 330); br.lineTo(570, 344); br.lineTo(330, 344); br.closePath();
  const arch = new Path2D(); arch.moveTo(390, 344); arch.quadraticCurveTo(450, 270, 510, 344); arch.closePath();
  c.save(); castShadow(c, br, 3, 1, 3, 0.2); piece(c, br, '#8a8a92', { mul: 0.3 }); c.globalCompositeOperation = 'destination-out'; c.fill(arch); c.restore();
  for (let k = 0; k < 6; k++) redLantern(c, 120 + k * 140, 220 + (k % 2) * 14, 0.6);
  strip(c, -20, W + 20, x => 330 + 1.5 * fbm1(x / 80, 3), H, '#24305e', { seed: 4503, rimCol: '#5a6aa0', amp: 1.2, shadow: 0.12 });   // the canal
  for (let k = 0; k < 6; k++) { const lx = 120 + k * 140; c.save(); c.globalAlpha = 0.5; glow(c, lx, 380 + (k % 2) * 10, 30, '255,160,110', 0.7); piece(c, rectP(lx - 6, 360, 12, 40), '#e2574a', { mul: 0.2 }); c.restore(); }   // lantern reflections
  wavyGlints(c, 450, 360, 4, 120, 4504, '#ffd98a', '#f6b06a');
}
function pcWuzhenFront(c, W, H, res) {
  pcWuzhen(c, W, H);
  pcParker(c, res, BOX_SIT, 0.7, p => drawSitB(p, 'dizzy', 0, { outfit: 'bluecloth', headRot: 0.18 }), 520, 500);   // rocked by the boat: seasick, spinning eyes
  wupengBoat(c, 440, 530, 1.5);
  c.save(); c.strokeStyle = 'rgba(200,210,255,0.7)'; c.lineWidth = 2.4; for (const k of [0, 1]) { c.beginPath(); c.ellipse(440, 550 + k * 12, 260 - k * 40, 10, 0, 0.1, Math.PI - 0.1); c.stroke(); } c.restore();   // the rocking
  vignette(c, W, H, '40,40,90', 0.42, 1.0);
}

// ---- Milford Sound (dressed: the little yellow raincoat): rain, sheer green cliffs, Mitre Peak, waterfalls, a seal; he stands frozen in the downpour, "-_-" ----
function pcMilford(c, W, H) {
  skyBands(c, W, ['#7a8a96', '#8a98a2', '#9aa6ae', '#aab4ba', '#bcc4c6'], 40, 220, 4600);
  for (const [x, y, w] of [[200, 110, 300], [640, 80, 340]]) tornPiece(c, ellipsePts(x, y, w / 2, 30, 30), '#c8ced2', { amp: 3, seed: 4601 + x, rim: 0, shadow: 0.04 });
  // Mitre Peak and the fjord walls
  tornPiece(c, [[380, 330], [470, 150], [520, 70], [540, 60], [580, 170], [640, 330]], '#3f5a4a', { amp: 2, seed: 4602, rimCol: '#5a7a66', shadow: 0.1 });
  tornPiece(c, [[-20, 330], [-20, 100], [60, 120], [140, 180], [240, 230], [300, 330]], '#2f4a3a', { amp: 3, seed: 4603, rimCol: '#4a6a56', shadow: 0.12 });
  tornPiece(c, [[620, 330], [700, 210], [790, 140], [860, 110], [920, 120], [920, 330]], '#2f4a3a', { amp: 3, seed: 4604, rimCol: '#4a6a56', shadow: 0.12 });
  for (const [x, y0, y1, w] of [[100, 150, 322, 10], [790, 150, 322, 14], [850, 200, 322, 8]]) {      // waterfalls: a ribbon widening as it falls, streaks, spray at the bottom
    const f = poly([[x - w * 0.4, y0], [x + w * 0.4, y0], [x + w * 1.4, y1], [x - w * 1.4, y1]]); pp(c, f, '#e6eef2', 0.05);
    clipped(c, f, () => { for (let k = -2; k <= 2; k++) piece(c, slab([x + k * w * 0.2, y0], [x + k * w * 0.7, y1], 1.4), '#ffffff', { mul: 0 }); });
    c.save(); c.globalAlpha = 0.7; for (let k = 0; k < 3; k++) tornPiece(c, ellipsePts(x + (k - 1) * w, y1 - 2 - k * 3, w * 1.4, 7, 16), '#ffffff', { amp: 2, seed: x + k, rim: 0, shadow: 0 }); c.restore();
  }
  strip(c, -20, W + 20, x => 330 + 1.5 * fbm1(x / 80, 3), H, '#3a5a62', { seed: 4605, rimCol: '#8aa4aa', amp: 1.2, shadow: 0.1 });   // dark water
  tornPiece(c, [[620, 420], [660, 396], [760, 392], [800, 420]], '#5a5a5e', { amp: 2, seed: 4606, rimCol: '#7a7a80', shadow: 0.15 });   // a rock out in the water
  c.save(); c.translate(700, 400); pp(c, union(ell(0, -10, 36, 14), circ(30, -20, 11)), '#6a6058', 0.15); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(34, -22, 1.8, 0, TAU); c.fill(); pp(c, poly([[-34, -8], [-50, -18], [-48, -2]]), '#5a5048', 0.05); c.restore();   // a fur seal, quite happy in the rain
  strip(c, -20, W + 20, x => 470 + 6 * fbm1(x / 60, 4), H, '#5a5c5a', { seed: 4607, rimCol: '#7a7c7a', shadow: 0.2 });   // the wet rocky shore
  const rp = rng(4608); for (let k = 0; k < 8; k++) piece(c, ell(rp() * W, 500 + rp() * 90, 30 + rp() * 30, 5, 0), '#7a8a92', { mul: 0.3 });   // puddles
  c.save(); c.strokeStyle = 'rgba(220,230,240,0.55)'; c.lineWidth = 1.6; const rr = rng(4609); for (let k = 0; k < 120; k++) { const x = rr() * W, y = rr() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 18); c.stroke(); } c.restore();   // rain
}
function pcMilfordFront(c, W, H, res) {
  pcMilford(c, W, H);
  pcParker(c, res, BOX_STAND, 0.86, p => drawStandB(p, { ...STAND0, bob: 4, legs: { fn: { a: 0.24, lift: 0 }, ff: { a: 0.14, lift: 0 }, hn: { a: -0.24, lift: 0 }, hf: { a: -0.14, lift: 0 } }, head: { view: 'q', dx: -8, dy: 8, rot: 0 }, expr: 'flat', outfit: 'raincoat' }), 400, 566);   // frozen stiff in the downpour
  for (const [x, y] of [[332, 468], [470, 470], [350, 500], [460, 506]]) { const p = new Path2D(); p.moveTo(x, y - 7); p.quadraticCurveTo(x + 5, y, x, y + 4); p.quadraticCurveTo(x - 5, y, x, y - 7); pp(c, p, '#bfe0f4', 0.05); }   // drips off his hat
  c.save(); c.strokeStyle = 'rgba(220,230,240,0.7)'; c.lineWidth = 1.8; const rr = rng(4610); for (let k = 0; k < 30; k++) { const x = rr() * W, y = rr() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 22); c.stroke(); } c.restore();   // rain in front of him too
  vignette(c, W, H, '90,110,120', 0.45, 1.05);
}

// ---- Wat Rong Khun, the White Temple, Chiang Rai: dazzling white and glinting glass; a white dog in front of it — "where did he go?" ----
function whiteTemple(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  const wh = '#f6f8fa', sh = '#d8e0ea', glint = (gx, gy) => piece(c, poly([[gx, gy - 4], [gx + 2, gy], [gx, gy + 4], [gx - 2, gy]]), '#c8dcf0', { mul: 0.1 });
  pp(c, rectP(-150, -60, 300, 60), wh, 0.2); for (let k = 0; k < 7; k++) pp(c, rectP(-140 + k * 46, -54, 22, 44), sh, 0.03);   // the hall
  for (let t = 0; t < 3; t++) {                                                                       // three tiers of roofs, with spiky finials
    const w = 170 - t * 40, y = -60 - t * 46;
    const roof = poly([[-w, y], [w, y], [w * 0.55, y - 50], [-w * 0.55, y - 50]]); pp(c, roof, wh, 0.2);
    clipped(c, roof, () => { piece(c, rectP(0, y - 60, w + 10, 70), sh, { mul: 0.3 }); for (let k = -w; k < w; k += 14) glint(k, y - 20); });
    for (const d of [-1, 1]) { pp(c, slab([d * w, y], [d * (w + 22), y - 26], 4), wh, 0.05); pp(c, slab([d * w * 0.55, y - 50], [d * (w * 0.55 + 8), y - 74], 3), wh, 0.05); }
  }
  pp(c, slab([0, -248], [0, -300], 4), wh, 0.05); for (let k = 0; k < 6; k++) pp(c, ell(0, -256 - k * 8, 8 - k, 2.4), wh, 0.03);
  c.restore();
}
function pcWhiteTemple(c, W, H) {
  skyBands(c, W, ['#3a8ae8', '#5aa0ec', '#7ab6f0', '#a8d0f4', '#d4e8f8'], 40, 220, 4700);
  glow(c, 450, 160, 300, '255,255,255', 0.4);
  strip(c, -20, W + 20, x => 330 + 4 * fbm1(x / 90, 2), H, '#5f9a5a', { seed: 4701, rimCol: '#8ac07a', shadow: 0.1 });
  for (const x of [60, 840]) { pp(c, rectP(x - 3, 250, 6, 80), '#5a4a3a', 0.1); tornPiece(c, ellipsePts(x, 240, 50, 40, 24), '#4f8a4a', { amp: 2, seed: x, rim: 0, shadow: 0.12 }); }
  pp(c, rectP(760, 280, 70, 56), '#e8b830', 0.15); pp(c, poly([[750, 282], [840, 282], [795, 240]]), '#f5c84a', 0.12);   // the golden building to one side
  whiteTemple(c, 450, 360, 1.15);
  strip(c, -20, W + 20, x => 362 + 2 * fbm1(x / 80, 3), H, '#a8d8ec', { seed: 4702, rimCol: '#e8f6fc', amp: 1.5, shadow: 0.12 });   // the pond, mirror-still
  c.save(); c.globalAlpha = 0.35; c.translate(0, 724); c.scale(1, -1); whiteTemple(c, 450, 360, 1.15); c.restore();   // its reflection
  // the white bridge path towards it
  pp(c, poly([[330, 610], [570, 610], [500, 420], [400, 420]]), '#f2f4f6', 0.2);
  for (const d of [-1, 1]) for (let k = 0; k < 6; k++) { const u = k / 6, x = lerp(d < 0 ? 400 : 500, d < 0 ? 330 : 570, u), y = lerp(420, 610, u); pp(c, rectP(x - 5, y - 24 - u * 14, 10, 24 + u * 14), '#e6eaee', 0.05); }
  const rg = rng(4703); for (let k = 0; k < 30; k++) { const x = 300 + rg() * 300, y = 120 + rg() * 260; c.save(); c.globalAlpha = 0.8; piece(c, poly([[x, y - 5], [x + 1.6, y], [x, y + 5], [x - 1.6, y]]), '#ffffff', { mul: 0 }); c.restore(); }   // glints
}
function pcWhiteTempleFront(c, W, H, res) {
  pcWhiteTemple(c, W, H);
  pcParker(c, res, BOX_STAND, 0.82, p => drawStandB(p, { ...STAND0, head: { view: 'q', dx: -6, dy: 6, rot: 0.05 }, expr: 'sweat', wag: 0.1, pack: true }), 470, 590);   // a white dog in front of a white temple: "can you even see me?"
  vignette(c, W, H, '120,150,190', 0.45, 1.05);
}

// ---- Hobbiton, New Zealand: his own hobbit hole — a grassy hill with a chimney on top, a round green door in a stone frame,
// round windows with flower boxes, a picket fence and gate, a garden; neighbours' doors on the hills behind, the big tree ----
function hobbitHole(c, cx, cy, r, door, seed) {          // a neighbour's: a round door in its stone frame, a little fence before it
  pp(c, circ(cx, cy, r + 7), '#b8ae9c', 0.2); pp(c, circ(cx, cy, r), door, 0.12); pp(c, circ(cx, cy, r * 0.14), '#e8c060', 0.03);
  pp(c, circ(cx + r * 2, cy - 2, r * 0.45), '#f6f0e2', 0.08); pp(c, circ(cx + r * 2, cy - 2, r * 0.32), '#ffe2a0', 0.03);
  for (let k = -3; k <= 3; k++) pp(c, rectP(cx + k * r * 0.7 - 1.5, cy + r + 2, 3, r * 0.7), '#e8dcc4', 0.03); pp(c, rectP(cx - r * 2.2, cy + r + 6, r * 4.4, 2.4), '#e8dcc4', 0.03);
}
function picketFence(c, x0, x1, by, h, gap) {
  for (let x = x0; x < x1; x += 16) { if (gap && x > gap[0] && x < gap[1]) continue; pp(c, poly([[x, by], [x, by - h], [x + 5, by - h - 7], [x + 10, by - h], [x + 10, by]]), '#f2ead8', 0.12); }
  for (const y of [by - h * 0.3, by - h * 0.75]) { if (gap) { pp(c, rectP(x0, y, gap[0] - x0, 5), '#e2d6be', 0.05); pp(c, rectP(gap[1], y, x1 - gap[1], 5), '#e2d6be', 0.05); } else pp(c, rectP(x0, y, x1 - x0, 5), '#e2d6be', 0.05); }
}
function pcHobbiton(c, W, H) {
  skyBands(c, W, ['#78b8e8', '#90c6ec', '#acd6ee', '#cce6ee', '#eaf2e6'], 40, 170, 4800);
  for (const [x, y, w] of [[160, 80, 200], [620, 60, 240]]) tornPiece(c, ellipsePts(x, y, w / 2, 22, 30), '#fbfbff', { amp: 3, seed: 4800 + x, rimCol: '#ffffff', shadow: 0.05 });
  // far hills with the neighbours' doors and hedges, the big party tree
  strip(c, -20, W + 20, x => 220 - 50 * Math.exp(-(((x - 160) / 170) ** 2)) - 30 * Math.exp(-(((x - 820) / 150) ** 2)) + 4 * fbm1(x / 60, 2), H, '#94c46e', { seed: 4801, rimCol: '#c0e09a', shadow: 0.1 });
  pp(c, slab([170, 172], [174, 120], 10), '#6a4a3a', 0.1); for (const [dx, dy, r] of [[0, -20, 46], [-30, 0, 32], [30, 2, 34], [6, -50, 30]]) tornPiece(c, ellipsePts(174 + dx, 120 + dy, r, r * 0.8, 22), '#5f9a4a', { amp: 2, seed: 4802 + dx, rim: 0, shadow: 0.12 });
  for (const [x, y, col] of [[90, 222, '#e8c040'], [300, 236, '#c8443a'], [760, 214, '#5a7ac8']]) hobbitHole(c, x, y, 11, col, x);
  for (const [x, y] of [[250, 190], [720, 180]]) { pp(c, rectP(x, y - 16, 10, 18), '#9a8a7a', 0.08); }   // their chimneys in the grass
  strip(c, -20, W + 20, x => 262 + 6 * Math.sin(x / 90) + 3 * fbm1(x / 50, 3), H, '#7ab05a', { seed: 4803, rimCol: '#a8d080', shadow: 0.12 });
  for (let k = 0; k < 7; k++) tornPiece(c, ellipsePts(40 + k * 140, 266, 34, 12, 18), '#5f9a4a', { amp: 2, seed: 4804 + k, rim: 0, shadow: 0.1 });   // hedges
  // his hill: a big round grassy mound, a stone chimney on top with a curl of smoke
  const hill = x => 520 - 330 * Math.sqrt(Math.max(0, 1 - ((x - 470) / 380) ** 2)) + 4 * fbm1(x / 40, 5);
  strip(c, -20, W + 20, hill, H, '#6aa84a', { seed: 4806, rimCol: '#98cc70', shadow: 0.2 });
  const rg = rng(4807); for (let k = 0; k < 30; k++) { const x = 150 + rg() * 640; tuft(c, x, hill(x) + 10 + rg() * 20, 10 + rg() * 8, '#5f9a3f', 4808 + k); }
  pp(c, rectP(600, 160, 24, 40), '#a89a88', 0.15); pp(c, rectP(596, 156, 32, 8), '#8a7c6c', 0.1);
  for (let k = 0; k < 4; k++) { c.save(); c.globalAlpha = 0.6 - k * 0.12; tornPiece(c, ellipsePts(616 + k * 16, 140 - k * 22, 10 + k * 4, 8 + k * 3, 16), '#f4f4f6', { amp: 1.5, seed: 4809 + k, rim: 0, shadow: 0 }); c.restore(); }
}
function pcHobbitonFront(c, W, H, res) {
  pcHobbiton(c, W, H);
  const dx = 470, dy = 380, r = 70;
  // the stone frame round his door, a little timber lintel
  for (let k = 0; k < 16; k++) { const a = Math.PI * 0.95 + k / 15 * Math.PI * 1.1; pp(c, ell(dx + Math.cos(a) * (r + 12), dy + Math.sin(a) * (r + 12), 13, 9, a), ['#b8ae9c', '#a89e8c', '#c4baa8'][k % 3], 0.1); }
  pp(c, circ(dx, dy, r), '#3a2a22', 0.1); glow(c, dx, dy + 10, 70, '255,210,140', 0.5);   // the hall inside, warm
  clipped(c, circ(dx, dy, r - 2), () => pcParker(c, res, BOX_PEEK, 0.66, p => drawPeekB(p, 'happy'), dx, dy + r * 0.86));   // at home, leaning out — kept inside the doorway
  pp(c, rectP(dx - r - 14, dy + r - 4, r * 2 + 28, 14), '#8a7a6a', 0.15);                           // the doorstep
  const door = new Path2D(); door.ellipse(dx + r + 18, dy + 2, 16, r * 0.98, 0, 0, TAU); pp(c, door, '#3f8a4a', 0.2);   // the green door, swung open
  clipped(c, door, () => { for (let k = -3; k <= 3; k++) piece(c, rectP(dx + r + 18 + k * 4.4, dy - r, 1.4, r * 2), '#2f6a3a', { mul: 0.3 }); }); pp(c, circ(dx + r + 14, dy + 2, 4), '#e8c060', 0.05);
  // round windows with white frames and flower boxes, either side
  for (const wx of [dx - 175, dx + 190]) {
    pp(c, circ(wx, dy - 6, 32), '#f6f0e2', 0.15); pp(c, circ(wx, dy - 6, 24), '#ffe2a0', 0.03); glow(c, wx, dy - 6, 30, '255,220,150', 0.5);
    for (const a of [0, Math.PI / 2]) piece(c, slab([wx - Math.cos(a) * 24, dy - 6 - Math.sin(a) * 24], [wx + Math.cos(a) * 24, dy - 6 + Math.sin(a) * 24], 3), '#f6f0e2', { mul: 0.1 });
    pp(c, rectP(wx - 34, dy + 26, 68, 12), '#8a5a3a', 0.12); const rf = rng(Math.round(wx)); for (let k = 0; k < 7; k++) flower(c, wx - 28 + k * 9, dy + 24, 5, ['#e2574a', '#f5c04a', '#f6a8c0'][k % 3], Math.round(wx) + k, false);
  }
  // the path, the picket fence with its gate open, the garden
  pp(c, poly([[390, 610], [560, 610], [520, dy + r + 8], [430, dy + r + 8]]), '#d8c8a8', 0.15);
  picketFence(c, -10, W + 10, 540, 40, [388, 562]);
  const gate = poly([[562, 540], [612, 556], [612, 520], [562, 500]]); pp(c, gate, '#f2ead8', 0.15); clipped(c, gate, () => { for (let k = 0; k < 4; k++) piece(c, rectP(566 + k * 12, 496, 4, 64), '#e2d6be', { mul: 0.3 }); });
  pp(c, rectP(574, 470, 70, 30), '#c89a5a', 0.15); pawPrint(c, 590, 484, 0.6, '#6a4a32'); c.fillStyle = '#5a3a2a'; c.font = `600 12px ${FONT}`; c.textAlign = 'left'; c.fillText('Parker', 600, 490);   // his name on the gate
  const rb = rng(4820); for (let k = 0; k < 26; k++) { const x = k < 13 ? 20 + rb() * 340 : 590 + rb() * 300, y = 560 + rb() * 34; flower(c, x, y, 5 + rb() * 4, ['#e2574a', '#f5c04a', '#f6a8c0', '#c86ad0', '#fbf2e8'][k % 5], 4821 + k, false); }
  for (const [x, y] of [[90, 590], [140, 596]]) { pp(c, ell(x, y, 16, 11), '#e8903a', 0.15); for (const d of [-8, 0, 8]) piece(c, ell(x + d, y, 3, 10), '#d07a2a', { mul: 0.3 }); pp(c, slab([x, y - 10], [x + 3, y - 16], 2.4), '#5a7a3a', 0.03); }   // pumpkins
  // the washing line in the garden: his clothes drying
  c.save(); c.strokeStyle = '#7a6a5a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(700, 430); c.quadraticCurveTo(790, 452, 880, 426); c.stroke(); c.restore();
  for (const x of [700, 880]) pp(c, slab([x, 430], [x, 540], 4), '#7a5a3a', 0.15);
  for (const [x, id, k] of [[735, 'happi', 0], [790, 'breton', 1], [845, 'raincoat', 2]]) {
    const y = 442 + (k === 1 ? 5 : 0), top = poly([[x - 18, y], [x + 18, y], [x + 25, y + 10], [x + 17, y + 13], [x + 15, y + 36], [x - 15, y + 36], [x - 17, y + 13], [x - 25, y + 10]]);
    c.save(); castShadow(c, top, 2, 1, 3, 0.2); clipped(c, top, () => OUTFITS[id].torso(c, { hem: y + 24, band: y + 15, collar: [[x, y], [x, y + 36]], back: null }, top, 'body')); c.restore();
    for (const px of [x - 10, x + 10]) pp(c, rectP(px - 2, y - 5, 4, 8), '#c8a060', 0.05);
  }
  vignette(c, W, H, '120,150,120', 0.45, 1.05);
}

// ---- ★ Alishan, Taiwan: sunrise over a sea of clouds, the little red forest train, giant cypress trees; a close-up of him, moved to tears ----
function alishanTrain(c, x, by, s) {
  c.save(); c.translate(x, by); c.scale(s, s);
  for (const cx of [-150, -20]) { const car = new Path2D(); car.roundRect ? car.roundRect(cx, -48, 120, 42, 8) : car.rect(cx, -48, 120, 42); pp(c, car, '#c8322e', 0.2); piece(c, rectP(cx, -24, 120, 4), '#f5c04a', { mul: 0.3 }); for (let k = 0; k < 4; k++) pp(c, rectP(cx + 10 + k * 27, -42, 18, 14), '#fbe6c0', 0.05); for (const w of [cx + 24, cx + 96]) pp(c, circ(w, -4, 7), '#2a2a2a', 0.1); }
  c.restore();
}
function pcAlishan(c, W, H) {
  skyBands(c, W, ['#3a3a7a', '#7a5a9a', '#e08a8a', '#f6b07a', '#fcd88a'], 40, 230, 4900);
  glow(c, 300, 214, 280, '255,214,150', 0.8); tornPiece(c, ellipsePts(300, 212, 38, 38, 40), '#ffe2a0', { amp: 1.2, seed: 4901, shadow: 0, rimCol: '#fff4d0' });   // the sun just clear of the clouds
  tornPiece(c, [[380, 250], [470, 180], [530, 200], [620, 140], [700, 190], [800, 170], [920, 220], [920, 260], [380, 260]], '#5a4a7a', { amp: 2, seed: 4902, rimCol: '#8a6a9a', shadow: 0.06 });   // Yushan, far off
  for (const [y, col, a] of [[250, '#f8d8c8', 0.95], [276, '#f6e6dc', 0.95], [300, '#fbf2ec', 1]]) { c.save(); c.globalAlpha = a; strip(c, -20, W + 20, x => y + 10 * Math.sin(x / 70 + y) + 6 * fbm1(x / 50, y), H, col, { seed: y, rimCol: '#ffffff', shadow: 0.08, amp: 5 }); c.restore(); }   // the sea of clouds
  // giant cypresses on the left, the forest railway on a ridge
  strip(c, -20, W + 20, x => 400 + 10 * fbm1(x / 70, 3), H, '#2f4a3a', { seed: 4903, rimCol: '#4a6a56', shadow: 0.15 });
  for (const [x, h] of [[40, 300], [110, 260], [190, 230]]) { pp(c, slab([x, 420], [x + 4, 420 - h], 14), '#5a4434', 0.15); for (let k = 0; k < 5; k++) tornPiece(c, ellipsePts(x + 4, 420 - h + 30 + k * 40, 50 - k * 4, 18, 20), '#2a5a3a', { amp: 2, seed: x + k, rim: 0, shadow: 0.12 }); }
  pp(c, rectP(-20, 404, W + 40, 6), '#6a5a4a', 0.1); for (let x = -20; x < W + 20; x += 14) piece(c, rectP(x, 404, 6, 6), '#4a3a2a', { mul: 0.3 });
  alishanTrain(c, 320, 404, 0.8);
  strip(c, -20, W + 20, x => 470 + 6 * fbm1(x / 90, 4), H, '#3a5a46', { seed: 4904, rimCol: '#5a7a66', shadow: 0.15 });
}
function pcAlishanFront(c, W, H, res) {
  pcAlishan(c, W, H);
  // a selfie: his face up close in the corner, eyes brimming, the sunrise glowing on it
  pcParker(c, res, BOX_SIT, 1.45, p => drawSitB(p, 'teary', 0.1, { pack: true, headRot: 0.08 }), 690, 680);   // a selfie, half-length: head, chest and harness in the corner, eyes brimming
  glow(c, 600, 380, 240, '255,200,140', 0.25);
  vignette(c, W, H, '120,80,110', 0.42, 1.0);
}

// ---- ★ Shirakawa-go, Japan, on a snowy night (dressed: the winter hanten): steep thatched gassho houses glowing in the snow; he bounds through drifts up to his chest ----
function gasshoHouse(c, x, by, w, h, seed) {           // a steep A-frame thatched roof, deep in snow, warm windows below
  pp(c, rectP(x - w * 0.42, by - h * 0.3, w * 0.84, h * 0.3), '#6a4a34', 0.2);
  for (let k = 0; k < 3; k++) { const wx = x - w * 0.3 + k * w * 0.22; glow(c, wx + 9, by - h * 0.16, 26, '255,190,110', 0.65); pp(c, rectP(wx, by - h * 0.24, 18, 16), '#ffcf7a', 0.05); }
  const roof = poly([[x - w / 2, by - h * 0.28], [x, by - h], [x + w / 2, by - h * 0.28]]); pp(c, roof, '#8a6a4a', 0.22);
  clipped(c, roof, () => { for (let k = 0; k < 30; k++) piece(c, slab([x, by - h], [x - w / 2 + k * w / 29, by - h * 0.28], 1.2), '#6a5038', { mul: 0.3 }); piece(c, poly([[x - w / 2 - 10, by - h * 0.3], [x - 14, by - h - 4], [x + 6, by - h], [x - w * 0.18, by - h * 0.28]]), '#f4f6fa', { mul: 0.1 }); });   // thatch, and snow on the near slope
  piece(c, poly([[x - w * 0.16, by - h * 0.6], [x - w * 0.08, by - h * 0.6], [x - w * 0.08, by - h * 0.5], [x - w * 0.16, by - h * 0.5]]), '#ffcf7a', { mul: 0.1 });   // a lit attic window
  pp(c, poly([[x - w / 2 - 6, by - h * 0.28], [x + w / 2 + 6, by - h * 0.28], [x + w / 2, by - h * 0.24], [x - w / 2, by - h * 0.24]]), '#f4f6fa', 0.05);
}
function pcShirakawa(c, W, H) {
  skyBands(c, W, ['#141a3a', '#1e2650', '#2a3460', '#3a4270', '#4a4e7a'], 40, 220, 5000);
  strip(c, -20, W + 20, x => ridge(x, 5001, 260, 90, 240), H, '#2a3048', { seed: 5001, rimCol: '#e8eef6', shadow: 0.1 });   // snowy hills in the dark
  for (const [x, by, w, h] of [[120, 360, 190, 200], [380, 350, 220, 230], [650, 360, 180, 190], [860, 356, 160, 170]]) gasshoHouse(c, x, by, w, h, x);
  strip(c, -20, W + 20, x => 362 + 6 * fbm1(x / 80, 2), H, '#e8eef8', { seed: 5002, rimCol: '#ffffff', shadow: 0.15 });   // deep snow
  const rl = rng(5003); for (let k = 0; k < 8; k++) { const x = 40 + k * 120 + rl() * 30; glow(c, x, 390, 30, '255,200,120', 0.5); pp(c, rectP(x - 6, 370, 12, 24), '#c8b8a0', 0.1); pp(c, rectP(x - 8, 364, 16, 8), '#f4f6fa', 0.05); }   // little snow lanterns along the lane
}
function pcShirakawaFront(c, W, H, res) {
  pcShirakawa(c, W, H);
  pcParker(c, res, BOX_STAND, 0.86, p => drawStandB(p, { ...gallopPose(1, 1), expr: 'happy', outfit: 'hanten' }), 460, 560);   // bounding through the drifts
  strip(c, -20, W + 20, x => 520 + 12 * Math.sin(x / 50) + 5 * fbm1(x / 30, 6), H, '#f4f6fc', { seed: 5004, rimCol: '#ffffff', shadow: 0.2, amp: 3 });   // the drift he's in, up to his chest
  const rp = rng(5005); for (let k = 0; k < 7; k++) tornPiece(c, ellipsePts(380 + rp() * 200, 500 + rp() * 30, 10 + rp() * 10, 7, 14), '#ffffff', { amp: 1.5, seed: 5006 + k, rim: 0, shadow: 0.08 });   // snow flying up
  const rf = rng(5007); for (let k = 0; k < 80; k++) { c.fillStyle = `rgba(255,255,255,${0.6 + rf() * 0.4})`; c.beginPath(); c.arc(rf() * W, rf() * H, 1.2 + rf() * 2.4, 0, TAU); c.fill(); }   // falling snow
  vignette(c, W, H, '40,50,90', 0.42, 1.0);
}

// ---- ★ Waitomo glowworm caves, New Zealand: a boat gliding in the dark under a ceiling of tiny blue lights; "shh!" ----
function pcWaitomo(c, W, H) {
  piece(c, rectP(0, 0, W, H), '#0a1420', { mul: 0, scr: 0.1 });
  tornPiece(c, [[-20, -20], [W + 20, -20], [W + 20, 120], [760, 160], [600, 130], [420, 170], [240, 140], [80, 170], [-20, 150]], '#141e2e', { amp: 4, seed: 5101, rimCol: '#22304a', shadow: 0.2 });   // the cave roof
  const rg = rng(5102); for (let k = 0; k < 220; k++) { const x = rg() * W, y = rg() * 300 * (0.4 + rg() * 0.6), r = 0.8 + rg() * 2; glow(c, x, y, r * 6, '120,220,255', 0.5); c.fillStyle = '#c8f4ff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (rg() < 0.3) { c.save(); c.strokeStyle = 'rgba(160,230,255,0.25)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 8 + rg() * 14); c.stroke(); c.restore(); } }   // glowworms and their threads
  tornPiece(c, [[-20, 300], [80, 260], [160, 300], [-20, 360]], '#141e2e', { amp: 3, seed: 5103, rim: 0, shadow: 0.2 }); tornPiece(c, [[W + 20, 290], [800, 250], [720, 300], [W + 20, 370]], '#141e2e', { amp: 3, seed: 5104, rim: 0, shadow: 0.2 });   // rock walls
  strip(c, -20, W + 20, x => 380 + 1.2 * fbm1(x / 80, 2), H, '#0e1a2a', { seed: 5105, rimCol: '#2a4a6a', amp: 1, shadow: 0.1 });   // still black water
  const rw = rng(5106); for (let k = 0; k < 120; k++) { const x = rw() * W, y = 390 + rw() * 200; c.fillStyle = `rgba(140,220,255,${0.2 + rw() * 0.4})`; c.beginPath(); c.arc(x, y, 0.8 + rw(), 0, TAU); c.fill(); }   // their reflections
}
function pcWaitomoFront(c, W, H, res) {
  pcWaitomo(c, W, H);
  c.save(); c.translate(440, 540); c.scale(1.4, 1.4); pp(c, poly([[-140, -10], [130, -10], [150, -24], [128, 8], [-120, 10], [-156, -22]]), '#3a3a44', 0.2); piece(c, rectP(-138, -10, 266, 3), '#5a5a68', { mul: 0.3 }); c.restore();   // the boat (its back half)
  pcParker(c, res, BOX_SIT, 0.82, p => drawSitB(p, 'surprised', 0, { pack: true, paws: 'mouth', headRot: -0.12 }), 470, 530);   // eyes wide, a paw over his mouth: not a sound
  c.save(); c.translate(440, 540); c.scale(1.4, 1.4); pp(c, poly([[-130, -2], [120, -2], [126, 8], [-120, 10]]), '#2a2a32', 0.15); c.restore();   // the boat's near side
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 470, 420, 160, '90,170,230', 0.35); c.restore();   // the blue light on him
  vignette(c, W, H, '10,20,40', 0.35, 0.95);
}

// ---- ★ Yuanyang rice terraces, Yunnan: water-filled terraces curving down the hills at sunrise, mirroring the sky; he slipped and sat right down in the mud ----
function terraceHill(c, cx, by, w, h, n, seed, skyCols) {   // a round hill terraced from foot to top, seen from the front: ledge on ledge, each a flat sheet of water
  // (stacked from the bottom: each higher, smaller ledge covers the back of the one below, so what shows is its front crescent)
  const r = rng(seed), rxAt = u => w * Math.sqrt(Math.max(0.02, 1 - u * 0.97));
  for (let k = 0; k <= n; k++) {
    const u = k / n, rx = rxAt(u), ry = rx * 0.24, cy = by - h * u, wob = x => 2.2 * Math.sin(x / 19 + k * 1.7 + seed) + 1.4 * Math.sin(x / 7 + k);
    const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, x = cx + Math.cos(a) * rx; pts.push([x, cy + Math.sin(a) * ry + wob(x)]); }
    const ledge = poly(pts);
    pp(c, ledge, '#6a7a4a', 0.1);                                                                      // the earth bank (its front shows below the water)
    const water = poly(pts.map(([x, y]) => [x, y - 4]));
    piece(c, water, skyCols[Math.floor(r() * skyCols.length)], { mul: 0.25, scr: 0.25 });             // the water, holding the sky
    clipped(c, water, () => piece(c, ell(cx - rx * 0.3 + r() * rx * 0.6, cy + ry * 0.5, rx * 0.22, 2.2), '#ffffff', { mul: 0, scr: 0.45 }));   // a glint
    c.save(); c.strokeStyle = 'rgba(150,185,100,0.9)'; c.lineWidth = 1.3; c.beginPath(); pts.slice(0, 33).forEach(([x, y], i) => i ? c.lineTo(x, y - 4) : c.moveTo(x, y - 4)); c.stroke(); c.restore();   // grass on the lip
  }
  tornPiece(c, ellipsePts(cx, by - h - 4, w * 0.12, 9, 16), '#4f7a3a', { amp: 2, seed: seed + 9, rim: 0, shadow: 0.1 });   // trees on the top
}
function pcYuanyang(c, W, H) {
  skyBands(c, W, ['#5a6aa8', '#a87aa8', '#f0a090', '#f8c098', '#fbe0b0'], 40, 170, 5200);
  glow(c, 260, 150, 200, '255,220,170', 0.6);
  tornPiece(c, [[-20, 190], [100, 140], [240, 170], [380, 120], [520, 160], [700, 110], [920, 150], [920, 220], [-20, 220]], '#7a6a9a', { amp: 2, seed: 5201, rimCol: '#a88ab0', shadow: 0.06 });
  const sky = ['#f8c8a8', '#f0b8b0', '#e8c0c8', '#f6d0b0', '#d0c8e4', '#fbe0c0', '#c8d4ec'];
  // the valley floor: terraces too, long and nearly level, one below another
  const rv = rng(5205);
  for (let k = 0; k < 16; k++) { const y = 210 + k * 26, f = x => y + 6 * Math.sin(x / 130 + k * 0.9) + 3 * Math.sin(x / 47 + k);
    strip(c, -20, W + 20, f, H, '#7a8a5a', { seed: 5250 + k, rim: 0, shadow: 0.05, amp: 1 });
    strip(c, -20, W + 20, x => f(x) + 4, H, sky[Math.floor(rv() * sky.length)], { seed: 5270 + k, rimCol: '#a8b880', shadow: 0, amp: 1, scr: 0.25 }); }
  // hills terraced all over, far ones first, overlapping so the whole valley is steps of water
  for (const [cx, by, w, h, n, sd] of [[120, 300, 230, 96, 8, 5210], [440, 290, 240, 110, 9, 5211], [780, 300, 240, 100, 8, 5212]]) terraceHill(c, cx, by, w, h, n, sd, sky);
  for (const [x, y] of [[420, 186], [460, 182], [780, 205]]) { pp(c, rectP(x, y - 18, 24, 16), '#c8a888', 0.12); pp(c, poly([[x - 6, y - 16], [x + 30, y - 16], [x + 12, y - 36]]), '#8a6a4a', 0.12); }   // mushroom-roofed Hani houses on the tops
  for (const [cx, by, w, h, n, sd] of [[-20, 420, 340, 150, 11, 5220], [880, 430, 330, 150, 11, 5221]]) terraceHill(c, cx, by, w, h, n, sd, sky);
  c.save(); c.globalAlpha = 0.55; strip(c, -20, W + 20, x => 330 + 8 * Math.sin(x / 70), 372, '#fbeee8', { seed: 5230, rim: 0, shadow: 0, amp: 3 }); c.restore();   // morning mist in the valley
  terraceHill(c, 450, 690, 600, 300, 13, 5240, sky);                                                 // the near hill, terraced right down to him
}
function pcYuanyangFront(c, W, H, res) {
  pcYuanyang(c, W, H);
  pcParker(c, res, BOX_SIT, 0.86, p => drawSitB(p, 'pout', 0, { pack: true, headRot: 0.06 }), 460, 640);   // sat down in the paddy: only his head and shoulders above the muddy water
  const mud = strip(c, -20, W + 20, x => 556 + 6 * Math.sin(x / 40) + 3 * fbm1(x / 30, 9), H, '#8a6a4a', { seed: 5240, rimCol: '#b8946a', shadow: 0.2, amp: 2 });
  c.save(); c.strokeStyle = 'rgba(200,170,130,0.8)'; c.lineWidth = 2.4; for (const k of [0, 1]) { c.beginPath(); c.ellipse(460, 560, 90 + k * 40, 10 + k * 4, 0, 0, TAU); c.stroke(); } c.restore();   // rings in the mud
  const rm = rng(5241); for (let k = 0; k < 14; k++) { const x = 400 + rm() * 120, y = 380 + rm() * 150; piece(c, ell(x, y, 3 + rm() * 4, 2 + rm() * 3, rm() * 3), '#8a6a4a', { mul: 0.3 }); }   // mud splashes on him
  for (const [x, y] of [[340, 520], [600, 500], [560, 470], [380, 480]]) piece(c, ell(x, y, 6, 4), '#8a6a4a', { mul: 0.3 });
  vignette(c, W, H, '140,110,140', 0.42, 1.0);
}

const POSTCARDS = [
  { id: 'chiangmai', rare: false, front: pcChiangMaiFront, scene: pcChiangMai, stamp: '#c4533f', ink: '#6c4a6e' },
  { id: 'pai', front: pcPaiFront, scene: pcPai, ink: '#7a4a6e' },
  { id: 'krabi', front: pcKrabiFront, scene: pcKrabi, ink: '#2f6f86' },
  { id: 'floatingmarket', front: pcMarketFront, scene: pcMarket, ink: '#7a4a32' },
  { id: 'inthanon', front: pcInthanonFront, scene: pcInthanon, ink: '#4f4a7a' },
  { id: 'fuji', front: pcFujiFront, scene: pcFuji, ink: '#4a5a8a' },
  { id: 'fushimi', front: pcFushimiFront, scene: pcFushimi, ink: '#8a3a2e' },
  { id: 'guilin', front: pcGuilinFront, scene: pcGuilin, ink: '#3f6a5a' },
  { id: 'swiss', front: pcSwissFront, scene: pcSwiss, ink: '#a8322e' },
  { id: 'furano', rare: true, front: pcFuranoFront, scene: pcFurano, ink: '#6a4a9a' },
  { id: 'dunhuang', rare: true, front: pcDunhuangFront, scene: pcDunhuang, ink: '#9a5a2a' },
  { id: 'tekapo', rare: true, front: pcTekapoFront, scene: pcTekapo, ink: '#2a3a6a' },
  { id: 'istanbul', front: pcIstanbulFront, scene: (c, W, H) => pcIstanbul(c, W, H, false), ink: '#2f4a6a' },
  { id: 'egypt', front: pcEgyptFront, scene: pcEgypt, ink: '#8a5a2a' },
  { id: 'hoian', front: pcHoiAnFront, scene: pcHoiAn, ink: '#3a3a7a' },
  { id: 'bali', front: pcBaliFront, scene: pcBali, ink: '#3f6a3a' },
  { id: 'venice', front: pcVeniceFront, scene: pcVenice, ink: '#2f6a7a' },
  { id: 'santorini', front: pcSantoriniFront, scene: pcSantorini, ink: '#2f4a8a' },
  { id: 'holland', front: pcHollandFront, scene: pcHolland, ink: '#a8322e' },
  { id: 'paris', front: pcParisFront, scene: pcParis, ink: '#5a3a6a' },
  { id: 'kenya', rare: true, front: pcKenyaFront, scene: pcKenya, ink: '#8a4a2a' },
  { id: 'antarctica', rare: true, front: pcAntarcticaFront, scene: pcAntarctica, ink: '#2a5a8a' },
  { id: 'jiufen', front: pcJiufenFront, scene: pcJiufen, ink: '#8a2e2e' },
  { id: 'nara', front: pcNaraFront, scene: pcNara, ink: '#8a4a2a' },
  { id: 'watarun', front: pcWatArunFront, scene: pcWatArun, ink: '#7a3a5a' },
  { id: 'queenstown', front: pcQueenstownFront, scene: pcQueenstown, ink: '#2a5a8a' },
  { id: 'sunmoonlake', front: pcSunMoonLakeFront, scene: pcSunMoonLake, ink: '#2f6a6a', outfit: 'flower' },
  { id: 'kamakura', front: pcKamakuraFront, scene: pcKamakura, ink: '#2f6a4a' },
  { id: 'erhai', front: pcErhaiFront, scene: pcErhai, ink: '#2a4a8a', outfit: 'tiedye' },
  { id: 'suzhou', front: pcSuzhouFront, scene: pcSuzhou, ink: '#4a4e56' },
  { id: 'shifen', front: pcShifenFront, scene: pcShifen, ink: '#8a2e3a', outfit: 'flower' },
  { id: 'okinawa', front: pcOkinawaFront, scene: pcOkinawa, ink: '#1f6aa8' },
  { id: 'ayutthaya', front: pcAyutthayaFront, scene: pcAyutthaya, ink: '#8a4a2a', outfit: 'songkran' },
  { id: 'westlake', front: pcWestLakeFront, scene: pcWestLake, ink: '#5a6478' },
  { id: 'lijiang', front: pcLijiangFront, scene: pcLijiang, ink: '#5a5e68', outfit: 'tiedye' },
  { id: 'wuzhen', front: pcWuzhenFront, scene: pcWuzhen, ink: '#2e3a72', outfit: 'bluecloth' },
  { id: 'milford', front: pcMilfordFront, scene: pcMilford, ink: '#3f5a4a', outfit: 'raincoat' },
  { id: 'whitetemple', front: pcWhiteTempleFront, scene: pcWhiteTemple, ink: '#3a6ab0' },
  { id: 'hobbiton', front: pcHobbitonFront, scene: pcHobbiton, ink: '#3f6a3a' },
  { id: 'alishan', rare: true, front: pcAlishanFront, scene: pcAlishan, ink: '#7a4a6a' },
  { id: 'shirakawa', rare: true, front: pcShirakawaFront, scene: pcShirakawa, ink: '#2a3460', outfit: 'hanten' },
  { id: 'waitomo', rare: true, front: pcWaitomoFront, scene: pcWaitomo, ink: '#1f4a6a' },
  { id: 'yuanyang', rare: true, front: pcYuanyangFront, scene: pcYuanyang, ink: '#8a5a4a' },
  { id: 'meet-cat', meet: 'cat', front: pcMeetCatFront, scene: (c, W, H) => pcIstanbul(c, W, H, true), ink: '#6a3a5a' },
  { id: 'meet-peafowl', meet: 'peafowl', front: pcMeetPeafowlFront, scene: pcMeetPeafowl, ink: '#2f6a5a' },
  { id: 'meet-kinako', meet: 'kinako', front: pcMeetKinakoFront, scene: pcFushimi, ink: '#8a3a2e' },
  { id: 'meet-fennec', meet: 'fennec', front: pcMeetFennecFront, scene: pcMeetFennec, ink: '#3a3a6a' },
  { id: 'fest-loykrathong', fest: 'loykrathong', front: pcLoyKrathongFront, scene: pcLoyKrathong, ink: '#3a3a7a' },
  { id: 'fest-christmas', fest: 'christmas', front: pcXmasFront, scene: pcXmas, ink: '#2a4a3a' },
  { id: 'fest-newyear', fest: 'newyear', front: pcNewYearFront, scene: pcNewYear, ink: '#7a3a4a' },
  { id: 'fest-cny', fest: 'cny', front: pcCNYFront, scene: pcCNY, ink: '#a8282a' },
  { id: 'fest-songkran', fest: 'songkran', front: pcSongkranFront, scene: pcSongkran, ink: '#2a6a8a' },
  { id: 'fest-bday-parker', fest: 'bday-parker', front: pcBdayParkerFront, scene: pcBdayParker, ink: '#a8423a' },
  { id: 'fest-bday-sister', fest: 'bday-sister', front: pcBdaySisterFront, scene: pcBdaySister, ink: '#9a4a7a' },
  { id: 'fest-bday-mom', fest: 'bday-mom', front: pcBdayMomFront, scene: pcBdayMom, ink: '#8a4a3a' },
];

// ---- back: place name + a short line in both languages, stamp, postmark ----
function wrapText(c, text, x, y, maxW, lh) {
  const tokens = /[　-鿿＀-￯]/.test(text) ? [...text] : text.split(/(\s+)/);
  let line = '', yy = y;
  for (const t of tokens) { const test = line + t; if (c.measureText(test).width > maxW && line.trim() && !/^[，。！？、；：）」』”’…,.!?;:)]$/.test(t)) {   /* closing punctuation never starts a line: it stays at the end of this one */ c.fillText(line.trim(), x, yy); line = t.trimStart(); yy += lh; } else line = test; }
  if (line.trim()) c.fillText(line.trim(), x, yy);
  return yy + lh;
}
function pawPrint(c, x, y, s, col) {
  c.save(); c.fillStyle = col; c.globalAlpha = 0.8;
  c.beginPath(); c.ellipse(x, y + 4 * s, 7 * s, 6 * s, 0, 0, TAU); c.fill();
  for (const [dx, dy] of [[-8, -4], [-3, -9], [3, -9], [8, -4]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, 2.6 * s, 3.2 * s, 0, 0, TAU); c.fill(); }
  c.restore();
}
// a postcard's stamp: perforated paper with a tiny scene of the place, 124 × 150 (also used in "Parker Sees the World")
function pcStamp(pc, res) {
  const id = pc.id, sw = 124, sh = 150;
  const stamp = mk(sw * res, sh * res), sc = stamp.getContext('2d'); sc.scale(res, res);
  piece(sc, rectP(0, 0, sw, sh), '#fffaf0', { mul: 0.4 });
  piece(sc, rectP(10, 10, sw - 20, sh - 34), '#efc9a8', { mul: 0.5 });
  sc.save(); sc.beginPath(); sc.rect(10, 10, sw - 20, sh - 34); sc.clip(); sc.translate(10, 10); sc.scale((sw - 20) / PC_W * 1.6, (sh - 34) / PC_H * 1.1); sc.translate(-180, -150); (pc.scene || pc.front).call(pc, sc, PC_W, PC_H, res); sc.restore();
  sc.fillStyle = '#6b4a3f'; sc.font = `600 13px ${FONT}`; sc.textAlign = 'center'; sc.fillText(T(`pc.${id}.country`, 'en').split(', ').pop().toUpperCase(), sw / 2, sh - 10);
  sc.globalCompositeOperation = 'destination-out';
  for (let x = 0; x <= sw; x += 10) { sc.beginPath(); sc.arc(x, 0, 3.4, 0, TAU); sc.arc(x, sh, 3.4, 0, TAU); sc.fill(); }
  for (let yy = 0; yy <= sh; yy += 10) { sc.beginPath(); sc.arc(0, yy, 3.4, 0, TAU); sc.arc(sw, yy, 3.4, 0, TAU); sc.fill(); }
  return stamp;
}
function pcBack(c, W, H, pc, res, year, friend) {
  piece(c, rectP(0, 0, W, H), '#f8f0e1', { scr: 0.3 });
  tornPiece(c, [[W * 0.56 - 2, 60], [W * 0.56 + 2, 60], [W * 0.56 + 2, H - 60], [W * 0.56 - 2, H - 60]], '#dcc6a6', { amp: 0.8, seed: 5, rim: 0, shadow: 0.08 });
  const id = pc.id, L = 60, MW = W * 0.56 - 100;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#5b3f37'; c.font = `600 40px ${FONT}`; c.fillText(T(`pc.${id}.name`, 'zh') + (year ? '  ' + year : ''), L, 120);
  c.fillStyle = '#8a6a5c'; c.font = `20px ${FONT}`; c.fillText(`${T(`pc.${id}.name`, 'en')}${year ? ' ' + year : ''} · ${T(`pc.${id}.country`, 'en')}`, L, 154);
  const hasMsg = STRINGS.zh[`pc.${id}.msg`] !== undefined;
  c.fillStyle = '#5b3f37'; c.font = `24px ${FONT}`; let y = wrapText(c, hasMsg ? T(`pc.${id}.msg`, 'zh') : T('pc.placeholder', 'zh'), L, 216, MW, 38);
  c.fillStyle = '#7d6155'; c.font = `italic 19px ${FONT}`; y = wrapText(c, hasMsg ? T(`pc.${id}.msg`, 'en') : T('pc.placeholder', 'en'), L, y + 14, MW, 30);
  if (friend) { c.fillStyle = '#5b3f37'; c.font = `20px ${FONT}`; c.fillText(T('pc.withFriend', 'zh', { name: T('fr.' + friend, 'zh') }), L, y + 10); c.fillStyle = '#7d6155'; c.font = `italic 17px ${FONT}`; c.fillText(T('pc.withFriend', 'en', { name: T('fr.' + friend, 'en') }), L, y + 38); }
  c.fillStyle = '#5b3f37'; c.font = `22px ${FONT}`; c.textAlign = 'right'; c.fillText(T('pc.from', 'zh'), W * 0.56 - 70, H - 90);
  pawPrint(c, W * 0.56 - 48, H - 100, 1.1, '#9a6b5c');
  // stamp: perforated paper with a tiny scene of this place
  const sx = W - 180, sy = 56, sw = 124, sh = 150;
  const stamp = pcStamp(pc, res);
  c.save(); c.translate(sx + sw / 2, sy + sh / 2); c.rotate(0.04);
  castShadow(c, x => x.drawImage(stamp, -sw / 2, -sh / 2, sw, sh), 3, 1, 3, 0.25); c.drawImage(stamp, -sw / 2, -sh / 2, sw, sh); c.restore();
  // postmark (ink)
  c.save(); c.strokeStyle = pc.ink; c.fillStyle = pc.ink; c.globalAlpha = 0.55; c.lineWidth = 2;
  const px = sx - 20, py = sy + 120;
  c.beginPath(); c.arc(px, py, 46, 0, TAU); c.stroke(); c.beginPath(); c.arc(px, py, 38, 0, TAU); c.stroke();
  const pm = T(`pc.${id}.name`, 'en').split(' ').slice(0, 2).join(' ').toUpperCase(); c.textAlign = 'center';
  c.font = `600 10px ${FONT}`; const fw = c.measureText(pm).width; if (fw > 66) c.font = `600 ${Math.max(7, 10 * 66 / fw).toFixed(1)}px ${FONT}`;   // shrink long names to fit the ring
  c.fillText(pm, px, py - 4); c.font = `600 10px ${FONT}`; c.fillText(`· ${year || 2026} ·`, px, py + 14);
  for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 0; x <= 120; x += 4) { const yy = py - 22 + i * 13 + Math.sin(x / 9) * 3; x ? c.lineTo(px + 50 + x, yy) : c.moveTo(px + 50, yy); } c.stroke(); }
  c.restore();
  // address lines
  c.fillStyle = '#5b3f37'; c.font = `21px ${FONT}`; c.textAlign = 'left';
  c.fillText(T('pc.to', 'zh'), W * 0.6, 380); c.fillStyle = '#8a6a5c'; c.font = `17px ${FONT}`; c.fillText(T('pc.to', 'en'), W * 0.6, 410);
  for (let i = 0; i < 3; i++) tornPiece(c, [[W * 0.6, 446 + i * 40], [W - 60, 446 + i * 40], [W - 60, 449 + i * 40], [W * 0.6, 449 + i * 40]], '#dcc6a6', { amp: 0.5, seed: 9 + i, rim: 0, shadow: 0 });
}

// a place whose card isn't drawn yet (stage 3 fills these in, 4 at a time)
function pcPlaceholderFront(c, W, H) {
  piece(c, rectP(0, 0, W, H), '#efe3cf', { scr: 0.3 });
  strip(c, -20, W + 20, x => H * 0.62 + 10 * Math.sin(x / 120), H, '#d9c8ab', { seed: 3, shadow: 0.15 });
  c.fillStyle = '#7d6155'; c.textAlign = 'center'; c.font = `600 44px ${FONT}`; c.fillText(T(`pc.${this.id}.name`), W / 2, H * 0.42);
  c.font = `22px ${FONT}`; c.fillText(T('pc.placeholder'), W / 2, H * 0.42 + 46);
}
function pcEntry(id) { return POSTCARDS.find(p => p.id === id) || { id, ink: '#6c4a6e', front: pcPlaceholderFront }; }
const _pcCache = new Map();
function postcardCanvas(id, side, res, year, friend) {
  const key = `${id}:${side}:${res}:${LANG}:${year || ''}:${friend || ''}`; if (_pcCache.has(key)) return _pcCache.get(key);
  const pc = pcEntry(id), cv = mk(PC_W * res, PC_H * res), c = cv.getContext('2d'); c.scale(res, res);
  if (side === 'front') pc.front.call(pc, c, PC_W, PC_H, res); else pcBack(c, PC_W, PC_H, pc, res, year, friend);
  if (side === 'front' && friend && FRIEND_SPOT[id]) { const f = FRIEND_SPOT[id]; fr(c, res, friend, f.pose, f.x, f.y, f.k, f.flip); }
  _pcCache.set(key, cv); return cv;
}

// ================= ART LIST: postcards =================
// one entry per card, 900 × 600; ART.card(id, side, res, year, friend) gives the finished picture (kept once made)
for (const pc of POSTCARDS) ART.def('card.' + pc.id, { kind: 'card', group: 'card', box: { w: PC_W, h: PC_H, ox: 0, oy: 0 }, draw: (c, W, H, res) => pc.front.call(pc, c, W, H, res), note: 'front; the back is drawn from the texts' });
ART.card = (id, side, res, year, friend) => postcardCanvas(id, side, res, year, friend);
ART.def('card.stamp', { kind: 'paint', group: 'card', box: { w: 124, h: 150, ox: 0, oy: 0 }, note: 'a place\'s stamp: ART.paint(\'card.stamp\', null, place id, res) → canvas', draw: (c, id, res) => pcStamp(pcEntry(id), res) });
