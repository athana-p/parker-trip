// ================= PROPS: shop items, souvenirs, the bird, Parker's backpack (all cut paper) =================
// item / souvenir drawings are centred on (0,0) in a ~60-unit box, scaled by s

// his little backpack, seen from the side, sitting on his back
function backpack(c, x, y, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const body = new Path2D(); body.roundRect ? body.roundRect(-26, -16, 52, 34, 11) : body.rect(-26, -16, 52, 34);
  fp(c, body, '#e2574a', { sh: 0.25, mul: 0.6 });
  clipped(c, body, () => piece(c, rectP(-26, 8, 52, 10), '#c7453a', { mul: 0.5 }));
  const flap = new Path2D(); flap.moveTo(-24, -12); flap.quadraticCurveTo(-24, -18, -16, -18); flap.lineTo(16, -18); flap.quadraticCurveTo(24, -18, 24, -12); flap.lineTo(24, 0); flap.quadraticCurveTo(0, 8, -24, 0); flap.closePath();
  fp(c, flap, '#fff1dc', { sh: 0.18, mul: 0.5 });
  pp(c, circ(0, 2, 3), ARCH.gold, 0.12);
  pawPrint(c, 13, -8, 0.42, '#e2574a');
  c.restore();
}

function drawItem(c, id, s = 1) {
  c.save(); c.scale(s, s);
  const P = (p, col, sh = 0.2) => fp(c, p, col, { sh, mul: 0.5 });
  switch (id) {
    case 'onigiri': {
      const p = new Path2D(); p.moveTo(0, -22); p.quadraticCurveTo(6, -22, 22, 10); p.quadraticCurveTo(26, 18, 16, 18); p.lineTo(-16, 18); p.quadraticCurveTo(-26, 18, -22, 10); p.quadraticCurveTo(-6, -22, 0, -22); p.closePath();
      P(p, '#fffaf0'); clipped(c, p, () => piece(c, rectP(-12, 2, 24, 18), '#2f3d3a', { mul: 0.6 }));
      for (const [x, y] of [[-6, -6], [4, -10], [8, -2]]) piece(c, ell(x, y, 1.6, 0.9, 0.5), '#e9dcc0', { mul: 0.3 });
      break;
    }
    case 'jerky':
      P(union(limb([-18, -12], [16, 6], 13, 11)), '#9a5a3a'); P(limb([-14, 8], [20, -6], 12, 10), '#b06a44');
      c.save(); c.strokeStyle = 'rgba(80,40,25,0.5)'; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-10 + i * 6, 6 - i * 3); c.lineTo(-4 + i * 6, 0 - i * 3); c.stroke(); } c.restore();
      break;
    case 'bento':
      P(rectP(-24, -14, 48, 32), '#d9573f'); P(rectP(-21, -11, 42, 26), '#fff6e6', 0.08);
      P(rectP(-21, -11, 20, 26), '#fffaf0', 0); piece(c, circ(-11, 2, 3), '#e2574a', { mul: 0.4 });
      P(rectP(1, -11, 20, 12), '#f7d36a', 0.08); P(circ(7, 8, 5), '#5fae5a', 0.1); P(circ(15, 9, 4.5), '#6dbb63', 0.1);
      break;
    case 'clover': {
      c.save(); c.strokeStyle = '#c94b3b'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -22, 6, 0, TAU); c.stroke(); c.restore();
      const leafP = a => { const p = new Path2D(), d = 9; p.moveTo(0, 0); p.bezierCurveTo(Math.cos(a - 0.9) * 18, Math.sin(a - 0.9) * 18, Math.cos(a) * 22 + Math.cos(a + 1.57) * 2, Math.sin(a) * 22 + Math.sin(a + 1.57) * 2, Math.cos(a) * d, Math.sin(a) * d); p.bezierCurveTo(Math.cos(a) * 22 - Math.cos(a + 1.57) * 2, Math.sin(a) * 22 - Math.sin(a + 1.57) * 2, Math.cos(a + 0.9) * 18, Math.sin(a + 0.9) * 18, 0, 0); return p; };
      c.save(); c.translate(0, -2); P(union(...[0, 1, 2, 3].map(i => leafP(-Math.PI / 4 + i * Math.PI / 2))), '#5fae5a'); P(circ(0, 0, 3), '#4f9a4c', 0); c.restore();
      P(limb([0, 2], [6, 22], 3, 2.5), '#4f9a4c', 0.1);
      break;
    }
    case 'omamori': {
      c.save(); c.strokeStyle = ARCH.gold; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -20); c.quadraticCurveTo(0, -30, 5, -20); c.stroke(); c.restore();
      const b = new Path2D(); b.moveTo(-14, -16); b.lineTo(14, -16); b.lineTo(14, 16); b.quadraticCurveTo(0, 22, -14, 16); b.closePath();
      P(b, '#d9483b'); clipped(c, b, () => { piece(c, rectP(-14, -4, 28, 7), ARCH.gold, { mul: 0.4 }); });
      P(rectP(-6, -10, 12, 4), '#fff1dc', 0.05); P(circ(0, -18, 3.5), ARCH.gold, 0.12);
      P(circ(12, 22, 5), ARCH.gold); piece(c, rectP(10.5, 23, 3, 3), '#8a6a2a', { mul: 0.5 });
      break;
    }
    case 'ball': {        // his real ball: blue rubber with white patches and little nubs
      const B = circ(0, 0, 20); P(B, '#3f6fc4', 0.25);
      clipped(c, B, () => {
        const pent = (x, y, r, a) => poly([0, 1, 2, 3, 4].map(i => [x + Math.cos(a + i * TAU / 5) * r, y + Math.sin(a + i * TAU / 5) * r]));
        for (const [x, y, r, a] of [[-6, -8, 7, 0.3], [11, 5, 6.5, 1], [-9, 12, 6, 0.6], [15, -14, 6, 0.2]]) piece(c, pent(x, y, r, a), '#fbfaf5', { mul: 0.3 });
        c.fillStyle = 'rgba(30,50,110,0.35)'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 4 + (i * 7) % 16; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.9, 0, TAU); c.fill(); }
        piece(c, ell(-7, -10, 6, 3, -0.6), '#8fb2ec', { mul: 0.2 });
      });
      break;
    }
    case 'duck':
      P(ell(2, 6, 18, 13), '#f7d04a'); P(circ(-10, -10, 10), '#f7d04a');
      P(ell(-21, -8, 6, 3.5, 0.15), '#f0883c', 0.1); P(ell(6, 4, 10, 6, -0.3), '#efbe36', 0.1);
      c.fillStyle = PK.eye; c.beginPath(); c.arc(-12, -13, 1.7, 0, TAU); c.fill();
      blush(c, [[-6, -7]], 2.6, 0.6);
      break;
    case 'simit': {                        // an Istanbul sesame ring
      const r = new Path2D(); r.addPath(circ(0, 0, 20)); const h = new Path2D(); h.arc(0, 0, 9, 0, TAU, true);
      pp(c, union(r, h), '#c9853a', 0.2); c.save(); c.clip(union(r, h), 'evenodd'); piece(c, circ(-4, -4, 18), '#e0a050', { mul: 0.3 }); c.restore();
      c.save(); c.fillStyle = '#fbf0d8'; const rr = rng(77); for (let i = 0; i < 30; i++) { const a = rr() * TAU, d = 11 + rr() * 8; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, 1.4, 0.8, a, 0, TAU); c.fill(); } c.restore();
      break;
    }
    case 'teaglass': teaGlass(c, 0, 20, 1.2); break;
    case 'gift': {                         // a small wrapped present
      pp(c, rectP(-18, -14, 36, 28), '#d9433a', 0.22); pp(c, rectP(-4, -14, 8, 28), ARCH.gold, 0); pp(c, rectP(-18, -4, 36, 7), ARCH.gold, 0);
      pp(c, union(ell(-8, -18, 9, 5, 0.4), ell(8, -18, 9, 5, -0.4)), ARCH.gold, 0.12); pp(c, circ(0, -17, 3.5), '#e2a93d', 0);
      break;
    }
    case 'card': {
      c.rotate(-0.12);
      pp(c, rectP(-24, -16, 48, 32), '#fffaf0', 0.22); pp(c, rectP(-21, -13, 27, 26), '#24366c', 0);
      glow(c, -8, -2, 10, '255,214,140', 0.6); piece(c, circ(-6, -4, 4), '#ffd98a', { mul: 0.3 }); piece(c, ell(-8, 8, 8, 2.5), '#7fae5a', { mul: 0.3 });
      pp(c, rectP(10, -12, 9, 10), '#e2574a', 0); for (let k = 0; k < 3; k++) piece(c, rectP(9, 2 + k * 4, 11, 1.4), '#c9b49a', { mul: 0.3 });
      break;
    }
    case 'bubbles': {                      // a little bubble machine: mint box, a dotted fan grille, a wand ring on top
      P(rectP(-20, -6, 40, 22), '#7cc8b4'); piece(c, rectP(-20, -6, 40, 4), '#a6dccb', { mul: 0.3 });
      P(circ(-6, 5, 7.5), '#f6fbf8', 0.08); c.fillStyle = 'rgba(70,120,110,0.55)'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; c.beginPath(); c.arc(-6 + Math.cos(a) * 4, 5 + Math.sin(a) * 4, 1, 0, TAU); c.fill(); }
      P(rectP(8, 0, 8, 6), '#f5c04a', 0.06); P(circ(12, 12, 2.4), '#e2574a', 0.05);
      P(limb([4, -6], [6, -16], 2.4, 2), '#e98a8a', 0.08);
      c.save(); c.strokeStyle = '#e98a8a'; c.lineWidth = 2.6; c.beginPath(); c.arc(7, -23, 7, 0, TAU); c.stroke(); c.restore();
      c.save(); c.globalAlpha = 0.45; piece(c, circ(7, -23, 5.6), '#dff3ff', { mul: 0.2 }); c.restore();
      break;
    }
    case 'kite': drawKite(c, true); break;
    case 'lantern': silkLantern(c, 0, -2, 0.95, '#e2574a', false); break;          // a little silk lantern to carry
    case 'croissant': {                    // a buttery croissant
      for (let i = -2; i <= 2; i++) { const a = i * 0.42, r = 14 - Math.abs(i) * 2.6; P(ell(Math.sin(a) * 14, -Math.cos(a) * 6 + 6, r * 0.62, r, a), i % 2 ? '#d99a4a' : '#e8b05a', 0.12); }
      for (let i = -2; i <= 2; i++) piece(c, ell(Math.sin(i * 0.42) * 14 - 2, -Math.cos(i * 0.42) * 6 + 2, 3, 1.4, i * 0.42), '#f6d890', { mul: 0.3 });
      break;
    }
    case 'bouquet': {                      // a little bunch of flowers wrapped in pink paper (for Mommy)
      for (const [x, y, col] of [[-8, -18, '#e2574a'], [6, -22, '#f5c04a'], [-1, -28, '#fff7ee'], [12, -12, '#f2a0c0'], [-14, -8, '#c8a6df']]) { leaf(c, x, y + 8, 10, 3, -1.4 + x * 0.05, '#5f9a52'); fp(c, circ(x, y, 7), col, { sh: 0.12, mul: 0.4 }); piece(c, circ(x, y, 2.4), '#f6c453', { mul: 0.3 }); }
      fp(c, poly([[-20, -8], [20, -8], [4, 26], [-4, 26]]), '#f6c3d2', { sh: 0.18, mul: 0.4 }); piece(c, poly([[-20, -8], [0, -8], [0, 26], [-4, 26]]), '#fbd8e2', { mul: 0.3 });
      fp(c, union(ell(-6, 6, 7, 4, 0.4), ell(6, 6, 7, 4, -0.4)), '#e2574a', { sh: 0.1, mul: 0.4 });
      break;
    }
    case 'sprinkler': {                    // a little garden sprinkler: green base, yellow spinning arm, a curl of hose
      c.save(); c.strokeStyle = '#4f9e58'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 10); c.bezierCurveTo(-30, 14, -30, 0, -20, -2); c.stroke(); c.restore();
      P(ell(0, 8, 18, 7), '#4f9e58'); P(rectP(-5, -10, 10, 18), '#6fbf72', 0.12); piece(c, rectP(-5, -10, 3, 18), '#94d49a', { mul: 0.3 });
      P(circ(0, -12, 4.5), '#f5c04a', 0.1); P(slab([-16, -14], [16, -10], 4), '#f5c04a', 0.12);
      for (const x of [-16, 16]) P(circ(x, x < 0 ? -14 : -10, 2.6), '#e2a93d', 0.05);
      break;
    }
    case 'twig': P(union(limb([-20, 4], [20, -4], 3, 2.2), limb([4, 0], [12, -10], 2, 1.4), limb([-8, 2], [-14, -6], 1.8, 1.2)), '#7a5236', 0.15); break;
    case 'rope': {                         // a tug rope: twisted blue-and-cream cotton with a fat knot at each end
      const path = [[-22, 2], [-8, -3], [8, 3], [22, -2]];
      for (let i = 0; i < path.length - 1; i++) P(slab(path[i], path[i + 1], 7), i % 2 ? '#f6efe2' : '#5b8ed1', 0.15);
      c.save(); c.strokeStyle = 'rgba(40,60,100,0.35)'; c.lineWidth = 1; for (let x = -18; x < 20; x += 5) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x + 3, 3); c.stroke(); } c.restore();
      for (const [x, y] of [[-24, 2], [24, -2]]) { P(circ(x, y, 6.5), '#5b8ed1'); piece(c, ell(x, y, 6, 2.2, 0.6), '#f6efe2', { mul: 0.3 }); for (let k = -1; k <= 1; k++) P(limb([x + Math.sign(x) * 5, y + k * 2], [x + Math.sign(x) * 11, y + k * 3.5], 1.6, 1.2), '#f6efe2', 0.05); }
      break;
    }
    case 'yarn': {                         // a ball of red yarn from Simit, with a loose end
      const B = circ(0, 0, 17); P(B, '#d9564a', 0.25);
      clipped(c, B, () => { c.strokeStyle = 'rgba(150,40,40,0.55)'; c.lineWidth = 1.3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, 0, 18, 6 + Math.abs(i) * 2, 0.5 + i * 0.32, 0, TAU); c.stroke(); } piece(c, ell(-6, -7, 6, 3, -0.6), '#f08a7e', { mul: 0.2 }); });
      c.save(); c.strokeStyle = '#d9564a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 8); c.quadraticCurveTo(24, 14, 20, 20); c.stroke(); c.restore();
      break;
    }
    case 'temari': {                       // a temari ball from Kinako: navy cloth wound with bright threads in a star pattern
      const B = circ(0, 0, 18); P(B, '#2f3f78', 0.25);
      clipped(c, B, () => {
        const cols = ['#e2574a', '#f5c04a', '#f7f0e0', '#6fb6a6'];
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; c.save(); c.rotate(a); piece(c, ell(0, 0, 18, 4.2), cols[i % 4], { mul: 0.3 }); c.restore(); }
        piece(c, rectP(-18, -2, 36, 4), '#f5c04a', { mul: 0.3 });
        P(circ(0, 0, 5), '#e2574a', 0.05); piece(c, circ(0, 0, 2.2), '#f7f0e0', { mul: 0.3 });
        piece(c, ell(-7, -9, 6, 3, -0.6), 'rgba(255,255,255,0.35)', { mul: 0 });
      });
      break;
    }
    case 'bone':
      P(union(limb([-14, 0], [14, 0], 9, 9), circ(-16, -5, 6), circ(-16, 5, 6), circ(16, -5, 6), circ(16, 5, 6)), '#fbf4e6');
      break;
  }
  c.restore();
}

// a paper kite: four coloured quarters on a cross of sticks (tail = a string of little paper bows, drawn live when it flies)
function drawKite(c, tail) {
  const T = [0, -26], R = [17, -4], B = [0, 26], L = [-17, -4], M = [0, -4];
  if (tail) { c.save(); c.strokeStyle = 'rgba(90,70,60,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(10, 36, 4, 46); c.stroke(); c.restore(); for (const [x, y, col] of [[6, 33, '#f5c04a'], [8, 40, '#5b8ed1'], [4, 46, '#e2574a']]) kiteBow(c, x, y, col); }
  fp(c, poly([T, R, B, L]), '#e2574a', { sh: 0.22, mul: 0.5 });
  piece(c, poly([T, R, M]), '#f5c04a', { mul: 0.4 }); piece(c, poly([B, L, M]), '#f5c04a', { mul: 0.4 });
  piece(c, poly([L, T, M]), '#fff3dc', { mul: 0.3 });
  c.save(); c.strokeStyle = '#8a5a34'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(...T); c.lineTo(...B); c.moveTo(...L); c.lineTo(...R); c.stroke(); c.restore();
  pawPrint(c, 6, 8, 0.32, '#fff3dc');
}
function kiteBow(c, x, y, col, a = 0) { c.save(); c.translate(x, y); c.rotate(a); fp(c, union(poly([[0, 0], [-5, -3], [-5, 3]]), poly([[0, 0], [5, -3], [5, 3]])), col, { sh: 0.12, mul: 0.4 }); c.restore(); }

// the snowman: stage 0 = a little pile of snow, 1 = the rolled base, 2 = + head and face, 3 = + twig arms. melt 0..1 slumps it
function drawSnowman(c, stage, melt = 0) {
  const W = '#fbfdff', Sh = '#dfe8f2', sq = 1 - melt * 0.8, wx = 1 - melt * 0.35;
  if (stage === 0 || melt > 0.92) {                     // a pile (or what's left of one)
    const r = stage === 0 ? 1 : 1 - (melt - 0.92) * 8;
    if (r > 0.05) { tornPiece(c, ellipsePts(0, -5 * r, 26 * r, 9 * r, 24), W, { amp: 1.2, seed: 61, rimCol: '#ffffff', shadow: 0.16, mul: 0.2 }); piece(c, ell(4, -2 * r, 18 * r, 3.5 * r), Sh, { mul: 0.2 }); }
    if (stage === 3) { c.save(); c.translate(10, -1); c.rotate(0.15); drawItem(c, 'twig', 0.85); c.restore(); }
    return;
  }
  c.save(); c.scale(wx, sq);
  const base = ellipsePts(0, -20, 22, 20, 30);
  tornPiece(c, base, W, { amp: 1, seed: 62, rimCol: '#ffffff', shadow: 0.2, mul: 0.2 }); piece(c, ell(5, -8, 15, 7), Sh, { mul: 0.2 });
  if (stage >= 2) {
    if (stage === 3) for (const d of [-1, 1]) { c.save(); c.translate(d * 18, -48); c.rotate(d > 0 ? -0.5 : Math.PI + 0.5); drawItem(c, 'twig', 0.75); c.restore(); }
    tornPiece(c, ellipsePts(0, -52, 15, 14, 26), W, { amp: 0.8, seed: 63, rimCol: '#ffffff', shadow: 0.18, mul: 0.2 }); piece(c, ell(4, -45, 10, 4.5), Sh, { mul: 0.2 });
    pp(c, slab([-15, -40], [15, -40], 6), '#e2574a', 0.12); pp(c, slab([8, -40], [12, -26], 5), '#c7453a', 0.1);      // a little red scarf
    c.fillStyle = '#3a302c'; for (const [x, y] of [[-5, -56], [5, -56]]) { c.beginPath(); c.arc(x, y, 1.9, 0, TAU); c.fill(); }
    for (const [x, y] of [[-5, -46], [-1.7, -44.5], [1.7, -44.5], [5, -46]]) { c.beginPath(); c.arc(x, y, 0.9, 0, TAU); c.fill(); }
    pp(c, poly([[0, -52], [12, -50], [0, -48.5]]), '#f08a3c', 0.08);                                              // carrot nose
    blush(c, [[-9, -50], [9, -50]], 2.4, 0.4);
    c.fillStyle = '#3a302c'; for (const y of [-30, -20]) { c.beginPath(); c.arc(0, y, 1.6, 0, TAU); c.fill(); }    // buttons
  }
  c.restore();
}

// a small paper rainbow: five strips in an arc
function drawRainbow(c, r) {
  ['#e98a8a', '#f2b56a', '#f5dc7a', '#9fd49a', '#8fbde8'].forEach((col, i) => { const R = r - i * 4, p = new Path2D(); p.arc(0, 0, R, Math.PI, TAU); p.arc(0, 0, R - 4, TAU, Math.PI, true); p.closePath(); piece(c, p, col, { mul: 0.25 }); });
}

// souvenirs on the shelf: base of the object at y = 0
function drawSouvenir(c, id, s = 1) {
  c.save(); c.scale(s, s);
  const P = (p, col, sh = 0.2) => fp(c, p, col, { sh, mul: 0.5 });
  switch (id) {
    case 'chiangmai': {   // Bo Sang paper umbrella
      P(limb([0, -40], [2, 0], 3, 3), '#8a5a3a');
      const can = new Path2D(); can.moveTo(-26, -34); can.quadraticCurveTo(0, -66, 26, -34); can.closePath(); P(can, '#e8604c');
      clipped(c, can, () => { for (let i = -3; i <= 3; i += 2) piece(c, poly([[0, -56], [i * 8 - 4, -30], [i * 8 + 4, -30]]), '#f39a6a', { mul: 0.4 }); });
      P(circ(0, -55, 2.5), ARCH.gold, 0.1); break;
    }
    case 'pai':           // little wooden elephant
      for (const x of [-12, -4, 6, 13]) P(rectP(x - 3, -14, 6, 14), '#9a6a44', 0.1);
      P(ell(0, -20, 18, 12), '#b07a50'); P(circ(15, -26, 9), '#b07a50'); P(limb([20, -24], [24, -6], 5, 3), '#b07a50', 0.1);
      P(ell(10, -26, 6, 8), '#9a6a44', 0.1); c.fillStyle = PK.eye; c.beginPath(); c.arc(17, -28, 1.3, 0, TAU); c.fill(); break;
    case 'krabi': {       // seashell
      const sh = new Path2D(); sh.moveTo(0, 0); sh.lineTo(-20, -18); sh.quadraticCurveTo(0, -42, 20, -18); sh.closePath(); P(sh, '#f6c9b8');
      c.save(); c.strokeStyle = 'rgba(200,120,110,0.6)'; c.lineWidth = 1.2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, -2); c.lineTo(i * 8, -30 + Math.abs(i) * 4); c.stroke(); } c.restore();
      P(rectP(-5, -4, 10, 5), '#efb4a2', 0.08); break;
    }
    case 'floatingmarket':   // green coconut with a straw
      P(limb([4, -36], [12, -54], 3, 3), '#f3a3b6', 0.1);
      P(circ(0, -18, 18), '#7fb25a'); P(ell(0, -32, 12, 4), '#f6efd2', 0.08); P(ell(-6, -12, 5, 8, 0.3), '#95c46c', 0); break;
    case 'inthanon':         // a sack of hill-grown coffee
      P(poly([[-16, 0], [-18, -26], [-10, -32], [10, -32], [18, -26], [16, 0]]), '#c9a26e'); P(rectP(-11, -36, 22, 6), '#b08a58', 0.1);
      for (const [x, y] of [[-6, -14], [4, -18], [8, -8], [-2, -6]]) P(ell(x, y, 3, 2, 0.5), '#6b4430', 0.05); break;
    case 'fuji':             // mini Mount Fuji figurine
      P(rectP(-22, -6, 44, 6), '#b07a50', 0.15);
      { const m = poly([[-22, -6], [-6, -36], [6, -36], [22, -6]]); P(m, '#5d86c4'); clipped(c, m, () => piece(c, poly([[-12, -24], [-6, -38], [6, -38], [12, -24], [6, -27], [2, -22], [-3, -27]]), '#fffaf0', { mul: 0.3 })); }
      break;
    case 'fushimi':          // tiny torii gate
      P(rectP(-14, -30, 5, 30), '#e2574a'); P(rectP(9, -30, 5, 30), '#e2574a');
      P(rectP(-20, -38, 40, 5), '#2f2a2e'); P(rectP(-16, -30, 32, 4), '#e2574a'); P(rectP(-2, -34, 4, 6), '#e2574a', 0.05); break;
    case 'guilin':           // bamboo raft
      for (let i = 0; i < 5; i++) P(limb([-24, -4 - i * 4], [24, -4 - i * 4], 5, 5), i % 2 ? '#a8b86a' : '#94a85c', 0.1);
      P(limb([10, -22], [18, -48], 2.5, 2), '#8a6a44', 0.1); break;
    case 'swiss': {          // cowbell on a red strap
      P(limb([-14, -42], [14, -42], 6, 6), '#d9483b', 0.1);
      const b = new Path2D(); b.moveTo(-8, -38); b.lineTo(8, -38); b.lineTo(16, -4); b.lineTo(-16, -4); b.closePath(); P(b, '#c9a24a');
      P(ell(0, -4, 16, 3), '#a8862f', 0.05); P(circ(0, -1, 3), '#6b5a3a', 0.1); piece(c, poly([[-2, -42], [2, -42], [2, -46], [-2, -46]]), '#fff', { mul: 0.2 }); break;
    }
    case 'furano':           // a bundle of lavender
      for (let i = -3; i <= 3; i++) { P(limb([i * 2, 0], [i * 6, -40], 1.6, 1.2), '#6d9a5a', 0); for (let k = 0; k < 4; k++) P(ell(i * 6 * (1 - k * 0.06), -40 + k * 5, 2.6, 3.4), '#9a7ad0', 0.05); }
      P(limb([-7, -12], [7, -12], 5, 5), '#f3a3b6', 0.1); break;
    case 'dunhuang': {       // bottle of layered sand
      const b = new Path2D(); b.moveTo(-6, -36); b.lineTo(6, -36); b.lineTo(6, -28); b.quadraticCurveTo(16, -24, 16, -12); b.lineTo(16, 0); b.lineTo(-16, 0); b.lineTo(-16, -12); b.quadraticCurveTo(-16, -24, -6, -28); b.closePath();
      P(b, '#e8f2f0'); clipped(c, b, () => [['#e8a34a', -4], ['#f3cf6a', -9], ['#d9663f', -13], ['#f2b46a', -18]].forEach(([col, y]) => piece(c, rectP(-20, y - 5, 40, 6), col, { mul: 0.4 })));
      P(rectP(-5, -42, 10, 7), '#b07a50', 0.1); break;
    }
    case 'hoian':            // a red silk lantern on a little wooden stand
      P(rectP(-14, -4, 28, 4), '#7a4a2a'); P(rectP(-1.5, -50, 3, 46), '#7a4a2a', 0.1); P(slab([0, -50], [12, -50], 2.4), '#7a4a2a', 0.05);
      silkLantern(c, 12, -32, 0.85, '#e2574a', false); break;
    case 'bali': canangSari(c, 0, -4, 1.3); break;       // a little palm-leaf offering tray with flowers
    case 'venice': {         // a carnival mask: white and gold, with a feather
      P(slab([10, -2], [12, -14], 2), '#7a5a3a', 0.05);
      const m = new Path2D(); m.moveTo(-20, -24); m.quadraticCurveTo(0, -30, 20, -24); m.quadraticCurveTo(22, -10, 10, -10); m.quadraticCurveTo(0, -16, -10, -10); m.quadraticCurveTo(-22, -10, -20, -24); m.closePath();
      P(m, '#fbf8f2'); clipped(c, m, () => { piece(c, rectP(-22, -26, 44, 4), ARCH.gold, { mul: 0.3 }); piece(c, ell(-14, -16, 6, 3), ARCH.gold, { mul: 0.3 }); });
      for (const ex of [-8, 8]) P(ell(ex, -19, 4.6, 2.6), '#2a2a36', 0);
      leaf(c, 16, -26, 26, 5, -1.1, '#5b8ed1'); leaf(c, 14, -26, 22, 4, -1.4, '#c86ad0');
      break;
    }
    case 'santorini': {      // a tiny white house with a blue dome
      P(rectP(-16, -26, 32, 26), '#fbf8f2'); piece(c, rectP(6, -26, 10, 26), '#e8e4ec', { mul: 0.3 });
      P(rectP(-6, -16, 8, 16), '#3a6ab0', 0.05); P(rectP(8, -20, 5, 6), '#3a6ab0', 0.05);
      const d = new Path2D(); d.moveTo(-14, -26); d.arc(0, -26, 14, Math.PI, 0); d.closePath(); P(d, '#2f63b8'); P(slab([0, -40], [0, -48], 1.6), '#fbf8f2', 0); P(slab([-3, -45], [3, -45], 1.4), '#fbf8f2', 0);
      break;
    }
    case 'holland': {        // a wooden clog with a red tulip in it
      P(limb([0, -16], [0, -38], 2, 1.6), '#5f9a4a', 0.05); leaf(c, 0, -20, 14, 4, -2.2, '#6fae5a');
      P(poly([[-6, -38], [-5, -48], [0, -42], [5, -48], [6, -38], [0, -34]]), '#e2574a', 0.1);
      const k = new Path2D(); k.moveTo(-22, -2); k.quadraticCurveTo(-24, -16, -12, -18); k.lineTo(10, -18); k.quadraticCurveTo(24, -16, 26, -4); k.quadraticCurveTo(20, 0, -18, 0); k.closePath();
      P(k, '#f2c46a'); piece(c, ell(-8, -16, 12, 3), '#8a5a2a', { mul: 0.4 }); piece(c, slab([0, -10], [16, -10], 2), '#e2574a', { mul: 0.3 });
      break;
    }
    case 'paris': eiffel(c, 0, 0, 0.15); break;       // a little Eiffel Tower
    case 'kenya': {          // a carved wooden giraffe
      giraffe(c, -4, 0, 0.36, '#c8843e', false);
      c.save(); c.translate(-4, 0); c.scale(0.36, 0.36); c.fillStyle = '#7a4a22'; for (const [x, y] of [[-6, -44], [6, -50], [20, -82], [18, -104], [-10, -32]]) { c.beginPath(); c.ellipse(x, y, 5, 4, 0.4, 0, TAU); c.fill(); } c.restore();
      break;
    }
    case 'antarctica': {     // a snow globe with a penguin inside
      P(rectP(-18, -10, 36, 10), '#5b8ed1'); piece(c, rectP(-18, -10, 36, 3), '#8fb6e8', { mul: 0.3 });
      penguin(c, 0, -12, 0.42, false, 0);
      c.save(); c.globalAlpha = 0.35; piece(c, circ(0, -30, 20), '#e8f4fc', { mul: 0.1 }); c.restore();
      c.save(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -30, 20, 0, TAU); c.stroke(); c.restore();
      c.fillStyle = '#fff'; for (const [x, y] of [[-8, -40], [6, -44], [10, -30], [-12, -26]]) { c.beginPath(); c.arc(x, y, 1.3, 0, TAU); c.fill(); }
      piece(c, ell(-8, -40, 5, 2.4, -0.6), '#ffffff', { mul: 0.1 });
      break;
    }
    case 'egypt': {          // a little golden pyramid on a blue base
      P(rectP(-20, -6, 40, 6), '#3f6fb0'); piece(c, rectP(-20, -6, 40, 2), '#7ab6e8', { mul: 0.3 });
      P(poly([[-17, -6], [0, -40], [17, -6]]), '#e8b44a'); piece(c, poly([[0, -40], [17, -6], [3, -6]]), '#f5d27a', { mul: 0.3 });
      for (let k = 1; k < 5; k++) piece(c, rectP(-20, -6 - k * 7, 40, 1), '#c8902e', { mul: 0.3 });
      P(poly([[-4, -32], [0, -40], [4, -32]]), '#7ab6e8', 0.05);
      break;
    }
    case 'istanbul':         // a tulip-shaped glass of Turkish tea
      teaGlass(c, 0, 0, 1.3); break;
    case 'jiufen': {         // a little clay teapot and its cup
      c.save(); c.strokeStyle = '#7a3e30'; c.lineWidth = 3.4; c.beginPath(); c.arc(-15, -15, 7, Math.PI * 0.55, Math.PI * 1.45); c.stroke(); c.restore();
      P(limb([12, -16], [23, -27], 4.4, 2.6), '#8a4a3a', 0.05);
      P(ell(0, -14, 15, 13), '#8a4a3a'); piece(c, ell(-5, -20, 5, 3, -0.3), '#b0705a', { mul: 0.2 }); P(rectP(-7, -29, 14, 4), '#7a3e30', 0.05); P(circ(0, -32, 3), '#7a3e30', 0.05);
      P(poly([[19, -12], [33, -12], [31, 0], [21, 0]]), '#8a4a3a'); piece(c, ell(26, -12, 7, 1.6), '#c9a27a', { mul: 0.2 });
      break;
    }
    case 'nara': {           // a stack of deer crackers in a paper band
      for (let k = 0; k < 5; k++) P(ell(0, -5 - k * 6, 18, 5.5), k % 2 ? '#d8a860' : '#e3b86c', 0.1);
      piece(c, ell(0, -29, 13, 3.4), '#c89450', { mul: 0.3 });
      P(rectP(-5, -34, 10, 33), '#fbf8f2', 0.05); piece(c, rectP(-1.2, -34, 2.4, 33), '#d9383a', { mul: 0.2 });
      break;
    }
    case 'watarun': {        // a little tuk-tuk: open sides, a striped canopy, a bench seat in the back
      P(rectP(-26, -24, 32, 16), '#2f63b8'); piece(c, rectP(-26, -24, 32, 3), '#f5c04a', { mul: 0.2 });          // the back tub
      P(rectP(-23, -38, 5, 14), '#8a4a32', 0.05); P(rectP(-20, -27, 18, 4), '#c86a4a', 0.05);                         // the bench seat
      P(poly([[6, -8], [6, -36], [13, -36], [28, -17], [28, -8]]), '#2f63b8'); piece(c, poly([[9, -34], [13, -34], [22, -23], [9, -23]]), '#cfe4f2', { mul: 0.2 });   // the driver's front, a little windscreen
      for (const px of [-25, 8]) P(slab([px, -46], [px, -24], 2), '#2a2a32', 0.05);
      P(rectP(-30, -50, 46, 7), '#e2574a'); for (let k = 0; k < 5; k++) piece(c, rectP(-28 + k * 9, -50, 4, 7), '#f6d06a', { mul: 0.2 });   // the striped canopy
      for (const wx of [-15, 20]) { P(circ(wx, -6, 6), '#2a2a32', 0.1); piece(c, circ(wx, -6, 2.2), '#c8c8c8', { mul: 0.2 }); }
      piece(c, circ(27, -14, 2.2), '#fff3c0', { mul: 0.1 });
      break;
    }
    case 'queenstown': {     // a greenstone koru, standing on a little wooden base, its cord looped behind
      P(rectP(-16, -6, 32, 6), '#8a5a3a'); piece(c, rectP(-16, -6, 32, 2), '#b07a50', { mul: 0.2 });
      c.save(); c.strokeStyle = '#6a4a32'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, -40); c.quadraticCurveTo(-20, -52, -4, -54); c.quadraticCurveTo(12, -54, 2, -40); c.stroke(); c.restore();
      P(circ(0, -24, 17), '#3f8a5a'); piece(c, circ(3, -25, 10), '#56a06e', { mul: 0.2 }); piece(c, circ(5, -26, 5), '#3f8a5a', { mul: 0.2 }); piece(c, circ(6, -27, 2), '#2f6a44', { mul: 0.3 });   // the curl
      piece(c, ell(-8, -32, 4, 2, -0.6), '#c8ecd4', { mul: 0.1 });
      break;
    }
    case 'sunmoonlake': {    // a tin of black tea with a lake-and-mountain label
      P(rectP(-14, -40, 28, 40), '#c8443a'); P(rectP(-15, -46, 30, 7), '#a8322e', 0.1);
      piece(c, rectP(-11, -32, 22, 20), '#f6ead0', { mul: 0.2 }); piece(c, poly([[-11, -16], [-4, -26], [2, -20], [8, -28], [11, -16]]), '#5f9a70', { mul: 0.2 }); piece(c, rectP(-11, -16, 22, 4), '#5aa8b8', { mul: 0.2 });
      break;
    }
    case 'kamakura': {       // a little Enoden tram
      const b = new Path2D(); b.roundRect ? b.roundRect(-28, -30, 56, 24, 6) : b.rect(-28, -30, 56, 24); P(b, '#f4ecd2');
      clipped(c, b, () => { piece(c, rectP(-30, -16, 60, 12), '#2f7a4a', { mul: 0.3 }); piece(c, rectP(-30, -17, 60, 1.6), '#e8c060', { mul: 0.2 }); });
      for (let k = 0; k < 4; k++) piece(c, rectP(-23 + k * 12, -26, 8, 7), '#8ab0c8', { mul: 0.2 });
      for (const wx of [-16, 16]) P(circ(wx, -4, 4), '#2a2a2a', 0.05); P(slab([0, -30], [0, -38], 1.4), '#4a4a4a', 0); P(slab([-6, -38], [6, -38], 1.4), '#4a4a4a', 0);
      break;
    }
    case 'erhai': {          // a folded tie-dye hanky
      P(poly([[-22, -4], [22, -4], [18, -20], [-18, -20]]), '#2f4f8a'); P(poly([[-18, -20], [18, -20], [14, -32], [-14, -32]]), '#36579a', 0.1);
      for (const [x, y] of [[-8, -12], [10, -11], [0, -26]]) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; piece(c, ell(x + Math.cos(a) * 4, y + Math.sin(a) * 3, 1.4, 1, a), '#e8eef8', { mul: 0.1 }); }
      break;
    }
    case 'suzhou': {         // a round silk fan with a plum branch, on a little stand
      P(rectP(-12, -4, 24, 4), '#7a4a2a'); P(slab([0, -4], [0, -16], 3), '#7a4a2a', 0.05);
      P(circ(0, -36, 20), '#f6f0e2'); c.save(); c.strokeStyle = '#a8784a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -36, 20, 0, TAU); c.stroke(); c.restore();
      piece(c, slab([-12, -26], [10, -46], 1.4), '#6a4a3a', { mul: 0.3 }); for (const [x, y] of [[-6, -32], [2, -40], [8, -44], [-2, -36]]) piece(c, circ(x, y, 2.4), '#e2576a', { mul: 0.2 });
      break;
    }
    case 'shifen': {         // a little sky lantern on a stand, a wish brushed on it
      P(rectP(-12, -4, 24, 4), '#7a4a2a'); P(slab([0, -4], [0, -12], 2.4), '#7a4a2a', 0.05);
      P(poly([[-15, -48], [15, -48], [11, -12], [-11, -12]]), '#e2574a'); piece(c, rectP(-1.5, -48, 3, 36), '#c8443a', { mul: 0.3 });
      c.save(); c.strokeStyle = 'rgba(90,30,20,0.7)'; c.lineWidth = 1.4; c.lineCap = 'round'; for (const [x, y] of [[-8, -38], [-7, -30], [4, -40], [5, -31]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y + 4); c.stroke(); } c.restore();
      glow(c, 0, -20, 14, '255,220,150', 0.6); P(rectP(-11, -13, 22, 2.4), '#5a3a2a', 0.03);
      break;
    }
    case 'okinawa': shisa(c, -4, 0, 0.8, false); break;     // a little shisa
    case 'ayutthaya': elephant(c, -8, 0, 0.26, false, false); break;   // a little elephant in its red saddle cloth
    case 'westlake': {       // a little bamboo basket of Longjing tea leaves
      P(poly([[-18, -26], [18, -26], [14, 0], [-14, 0]]), '#c8a060');
      for (let k = 0; k < 6; k++) piece(c, rectP(-18, -24 + k * 4, 36, 1.4), '#a8803e', { mul: 0.3 });
      for (let k = 0; k < 9; k++) P(ell(-12 + (k % 5) * 6, -28 - Math.floor(k / 5) * 4, 4, 1.8, (k % 3) - 1), '#6a9a4a', 0.03);
      P(slab([-16, -26], [16, -26], 3), '#a8803e', 0.05);
      break;
    }
    case 'lijiang': {        // a little notebook of rough Dongba paper, tied with string, a pictograph on the cover
      P(rectP(-18, -40, 34, 40), '#e8d8b0'); piece(c, rectP(-18, -40, 5, 40), '#c8b48a', { mul: 0.3 }); for (let k = 0; k < 3; k++) piece(c, circ(-15.5, -32 + k * 12, 1.4), '#7a5a3a', { mul: 0.2 });
      c.save(); c.strokeStyle = '#5a3a2a'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.arc(2, -24, 6, 0, TAU); c.moveTo(-6, -12); c.lineTo(10, -12); c.moveTo(2, -18); c.lineTo(2, -12); c.stroke(); c.restore();   // a little sun pictograph
      break;
    }
    case 'wuzhen': {         // a blue print cloth pouch, drawstring at the top
      const b = new Path2D(); b.moveTo(-16, -30); b.quadraticCurveTo(-22, -4, -14, 0); b.lineTo(14, 0); b.quadraticCurveTo(22, -4, 16, -30); b.closePath(); P(b, '#24407a');
      clipped(c, b, () => { for (let y = -28; y < 0; y += 9) for (let x = -16 + (y % 2 ? 4 : 0); x < 18; x += 9) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; piece(c, ell(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.6, 1, a), '#eef2f8', { mul: 0.1 }); } });
      P(ell(0, -31, 17, 4), '#1e3668', 0.05); P(slab([-4, -32], [-10, -42], 1.6), '#eef2f8', 0.03); P(slab([4, -32], [10, -42], 1.6), '#eef2f8', 0.03);
      break;
    }
    case 'milford': {        // a kiwi plush
      P(ell(0, -16, 18, 15), '#8a6a4a'); for (let k = 0; k < 10; k++) piece(c, slab([-12 + k * 2.6, -26], [-14 + k * 2.6, -8], 1), '#6a4e34', { mul: 0.2 });
      P(slab([12, -20], [34, -10], 2.4), '#d8b878', 0.05); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(11, -22, 1.8, 0, TAU); c.fill();
      for (const x of [-6, 6]) P(slab([x, -3], [x, 2], 2.6), '#d8b878', 0.03);
      break;
    }
    case 'whitetemple': {    // a little white wind chime with a glinting tip
      P(rectP(-14, -52, 28, 5), '#f6f8fa'); c.save(); c.strokeStyle = '#a8b0b8'; c.lineWidth = 1; for (const x of [-10, -3, 4, 11]) { c.beginPath(); c.moveTo(x, -47); c.lineTo(x, -36 + (x % 2 ? 4 : 0)); c.stroke(); } c.restore();
      for (const x of [-10, -3, 4, 11]) P(rectP(x - 2, -36 + (x % 2 ? 4 : 0), 4, 14), '#eef2f6', 0.05);
      P(poly([[-8, -14], [8, -14], [0, 0]]), '#f6f8fa'); piece(c, poly([[0, -12], [2, -7], [0, -2], [-2, -7]]), '#c8dcf0', { mul: 0.1 });
      break;
    }
    case 'hobbiton': {       // a little round green door in a mound of grass
      P(union(ell(0, -18, 26, 20), rectP(-26, -18, 52, 18)), '#7ab05a'); P(circ(0, -14, 13), '#a8a090', 0.1); P(circ(0, -14, 10), '#3f8a4a', 0.05);
      piece(c, circ(0, -14, 1.8), '#e8c060', { mul: 0.1 }); P(rectP(-14, -3, 28, 3), '#8a7a6a', 0.03);
      break;
    }
    case 'alishan': {        // a slice of cypress on a little stand, its rings showing
      P(rectP(-14, -4, 28, 4), '#7a5a3a'); P(ell(0, -26, 20, 22), '#c89a5a');
      c.save(); c.strokeStyle = '#a8784a'; c.lineWidth = 1; for (let k = 1; k < 5; k++) { c.beginPath(); c.ellipse(1, -25, k * 4, k * 4.4, 0, 0, TAU); c.stroke(); } c.restore();
      break;
    }
    case 'shirakawa': {      // a little gassho house with snow on its roof
      P(rectP(-16, -16, 32, 16), '#6a4a34'); piece(c, rectP(-10, -12, 8, 6), '#ffcf7a', { mul: 0.1 }); piece(c, rectP(3, -12, 8, 6), '#ffcf7a', { mul: 0.1 });
      P(poly([[-24, -14], [0, -50], [24, -14]]), '#8a6a4a'); P(poly([[-26, -14], [-4, -50], [0, -50], [-14, -14]]), '#f4f6fa', 0.05);
      break;
    }
    case 'waitomo': {        // a dark pebble with tiny blue lights on it
      P(ell(0, -12, 20, 13), '#2a3448'); for (const [x, y] of [[-8, -16], [2, -10], [9, -15], [-2, -19], [6, -6]]) { glow(c, x, y, 6, '120,220,255', 0.7); piece(c, circ(x, y, 1.3), '#c8f4ff', { mul: 0 }); }
      break;
    }
    case 'yuanyang': {       // a little bundle of golden rice ears tied with red string
      for (let i = -3; i <= 3; i++) { P(slab([i * 1.5, 0], [i * 5, -34], 1.4), '#c8a050', 0); for (let k = 0; k < 4; k++) P(ell(i * 5 + (i > 0 ? 2 : -2) * k * 0.4, -34 - k * 4, 2, 3.2, i * 0.2), '#e8c060', 0.03); }
      P(slab([-6, -12], [6, -12], 3), '#c8322e', 0.05);
      break;
    }
    case 'tekapo': {         // a jar of stars
      const j = new Path2D(); j.roundRect ? j.roundRect(-16, -38, 32, 38, 7) : j.rect(-16, -38, 32, 38);
      P(j, '#2c3561'); P(rectP(-13, -44, 26, 7), '#c9a26e', 0.1);
      for (const [x, y, r] of [[-6, -24, 4], [6, -14, 3], [3, -30, 2.5], [-7, -9, 2.5]]) { glow(c, x, y, r * 3, '255,240,180', 0.6); piece(c, poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [x + Math.cos(i * Math.PI / 5 - Math.PI / 2) * (i % 2 ? r * 0.45 : r), y + Math.sin(i * Math.PI / 5 - Math.PI / 2) * (i % 2 ? r * 0.45 : r)])), '#fff1b0', { mul: 0.2 }); }
      piece(c, rectP(-12, -34, 4, 26), 'rgba(255,255,255,0.25)', { mul: 0, scr: 0 }); break;
    }
  }
  c.restore();
}

// the sparrow that visits (mostly while he's away): a tree sparrow — chestnut cap, white cheek with a black spot,
// little black bib, streaky brown back. k: 0 stand, 1 peck, 2/3 wings
function drawBird(c, k = 0) {
  c.save(); if (k === 1) { c.translate(0, -8); c.rotate(0.5); c.translate(0, 8); }
  if (k < 2) { c.save(); c.strokeStyle = '#c99a7a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-2, -6); c.lineTo(-3, 0); c.moveTo(3, -6); c.lineTo(3, 0); c.stroke(); c.restore(); }
  fp(c, poly([[-12, -14], [-24, -17], [-22, -10]]), '#6e4a32', { sh: 0.1 });                          // tail
  const body = ell(0, -14, 13, 10); fp(c, body, '#b4875e', { sh: 0.2 });
  clipped(c, body, () => { piece(c, ell(3, -9, 9, 6), '#efe2cc', { mul: 0.3 }); for (const x of [-9, -4]) piece(c, slab([x, -22], [x - 3, -14], 1.8), '#5e3e28', { mul: 0.4 }); });
  fp(c, circ(9, -22, 7), '#a5603c', { sh: 0.1 });                                                       // chestnut cap
  clipped(c, circ(9, -22, 7), () => { piece(c, ell(10, -18, 7.5, 4.2), '#fbf6ee', { mul: 0.2 }); piece(c, circ(8, -18.5, 1.6), '#2f2622', { mul: 0.3 }); });   // white cheek + black spot
  piece(c, ell(14, -15, 2.6, 2.2), '#2f2622', { mul: 0.3 });                                           // bib
  piece(c, poly([[15, -23], [20.5, -21.5], [15, -19.5]]), '#4a3a32', { mul: 0.4 });
  c.fillStyle = PK.eye; c.beginPath(); c.arc(11, -24, 1.4, 0, TAU); c.fill();
  const wing = k === 2 ? poly([[-6, -16], [-14, -38], [4, -20]]) : k === 3 ? poly([[-6, -14], [-12, 2], [4, -12]]) : ell(-3, -15, 8, 5, 0.3);
  fp(c, wing, '#8a5e3c', { sh: 0.12 });
  if (k < 2) { piece(c, slab([-9, -13], [2, -16], 1.4), '#f6efe4', { mul: 0.3 }); piece(c, slab([-8, -17], [-1, -19], 1.6), '#4e3424', { mul: 0.4 }); }
  c.restore();
}

// ================= ART LIST: things =================
// what he carries, plays with and eats: one entry each, drawn in a 44 × 44 box round its centre; the key's argument is the size
// it is drawn at ('item.ball|0.6' on the grass, 'item.ball|0.42' in his mouth)
const ITEM_ART = ['onigiri', 'jerky', 'bento', 'clover', 'omamori', 'ball', 'duck', 'bone', 'bubbles', 'rope', 'kite', 'sprinkler', 'yarn', 'temari', 'simit', 'teaglass', 'gift', 'card', 'lantern', 'croissant', 'bouquet', 'twig'];
// a few toys reach outside the 44 box when they lie on the grass: their boxes fit the whole drawing (measured at size 1)
const ITEM_BOX = { rope: { w: 78, h: 26, ox: 39, oy: 12 }, kite: { w: 43, h: 82, ox: 21, oy: 29 }, bubbles: { w: 49, h: 58, ox: 24, oy: 35 }, sprinkler: { w: 55, h: 41, ox: 32, oy: 20 } };
for (const id of ITEM_ART) ART.def('item.' + id, { group: typeof ITEM !== 'undefined' && ITEM[id] ? ITEM[id].cat : 'held', box: ITEM_BOX[id] || { w: 44, h: 44, ox: 22, oy: 22 }, stick: false, draw: (c, a) => drawItem(c, id, +(a[0] === undefined ? 1 : a[0])), note: 'size' });
ART.def('prop.backpack', { kind: 'paint', group: 'prop', box: { w: 56, h: 40, ox: 28, oy: 20 }, draw: (c, x = 0, y = 0, rot = 0) => backpack(c, x, y, rot), note: 'his red pack' });
ART.def('prop.kite', { group: 'prop', box: { w: 50, h: 70, ox: 25, oy: 35 }, stick: false, draw: c => drawKite(c, false), note: 'the kite in the air (no tail)' });
ART.def('prop.kitebow', { group: 'prop', box: { w: 16, h: 12, ox: 8, oy: 6 }, stick: false, draw: (c, a) => kiteBow(c, 0, 0, a[0]), note: 'one bow of the kite\'s tail: colour' });
ART.def('prop.snowman', { group: 'prop', box: { w: 90, h: 100, ox: 45, oy: 84 }, k: 1.4, stick: false, draw: (c, a) => drawSnowman(c, +a[0], +a[1] / 10), note: 'stage 0–2 | melt 0–10' });
ART.def('fx.rainbow', { kind: 'kept', group: 'fx', box: { w: 90, h: 50, ox: 45, oy: 46 }, draw: res => { const cv = mk(90 * res, 50 * res), c = cv.getContext('2d'); c.scale(res, res); c.translate(45, 46); drawRainbow(c, 40); return cv; }, note: 'the little rainbow over the sprinkler' });
ART.def('visitor.sparrow', { group: 'visitor', box: { w: 60, h: 60, ox: 30, oy: 48 }, stick: false, draw: (c, a) => drawBird(c, +(a[0] || 0)), note: 'frame' });

// souvenirs: one small paper object per place, origin at the middle of its base. The boxes are measured from the drawings.
const SOUVENIR_BOX = {
  chiangmai: { w: 58, h: 68, ox: 29, oy: 61 },
  pai: { w: 51, h: 43, ox: 22, oy: 38 },
  krabi: { w: 47, h: 40, ox: 23, oy: 33 },
  floatingmarket: { w: 45, h: 66, ox: 22, oy: 59 },
  inthanon: { w: 45, h: 46, ox: 22, oy: 39 },
  fuji: { w: 53, h: 45, ox: 26, oy: 39 },
  fushimi: { w: 49, h: 47, ox: 24, oy: 41 },
  guilin: { w: 60, h: 56, ox: 30, oy: 52 },
  swiss: { w: 41, h: 56, ox: 20, oy: 49 },
  istanbul: { w: 45, h: 56, ox: 22, oy: 45 },
  egypt: { w: 49, h: 50, ox: 24, oy: 43 },
  hoian: { w: 44, h: 62, ox: 18, oy: 55 },
  bali: { w: 56, h: 86, ox: 27, oy: 73 },
  venice: { w: 58, h: 56, ox: 25, oy: 53 },
  santorini: { w: 41, h: 58, ox: 20, oy: 51 },
  holland: { w: 58, h: 58, ox: 27, oy: 51 },
  paris: { w: 27, h: 60, ox: 14, oy: 57 },
  furano: { w: 48, h: 51, ox: 24, oy: 47 },
  dunhuang: { w: 42, h: 52, ox: 20, oy: 45 },
  tekapo: { w: 43, h: 54, ox: 21, oy: 47 },
  kenya: { w: 28, h: 58, ox: 15, oy: 55 },
  antarctica: { w: 48, h: 61, ox: 24, oy: 54 },
  jiufen: { w: 65, h: 45, ox: 27, oy: 38 },
  nara: { w: 43, h: 44, ox: 21, oy: 38 },
  watarun: { w: 68, h: 58, ox: 34, oy: 53 },
  queenstown: { w: 44, h: 65, ox: 21, oy: 58 },
  sunmoonlake: { w: 38, h: 56, ox: 18, oy: 49 },
  kamakura: { w: 66, h: 45, ox: 32, oy: 42 },
  erhai: { w: 52, h: 38, ox: 25, oy: 35 },
  suzhou: { w: 50, h: 67, ox: 24, oy: 60 },
  shifen: { w: 39, h: 58, ox: 19, oy: 51 },
  okinawa: { w: 52, h: 69, ox: 30, oy: 61 },
  ayutthaya: { w: 55, h: 50, ox: 30, oy: 45 },
  westlake: { w: 45, h: 46, ox: 22, oy: 39 },
  lijiang: { w: 44, h: 50, ox: 22, oy: 43 },
  wuzhen: { w: 47, h: 53, ox: 23, oy: 46 },
  milford: { w: 60, h: 40, ox: 22, oy: 34 },
  whitetemple: { w: 37, h: 60, ox: 18, oy: 55 },
  hobbiton: { w: 62, h: 50, ox: 30, oy: 41 },
  alishan: { w: 50, h: 58, ox: 24, oy: 51 },
  shirakawa: { w: 57, h: 60, ox: 29, oy: 53 },
  waitomo: { w: 50, h: 36, ox: 24, oy: 28 },
  yuanyang: { w: 46, h: 57, ox: 23, oy: 53 },
};
for (const id in SOUVENIR_BOX) ART.def('souvenir.' + id, { group: 'souvenir', box: SOUVENIR_BOX[id], stick: false, draw: (c, a) => drawSouvenir(c, id, +((a && a[0]) === undefined ? 1 : a[0])), note: 'size' });
