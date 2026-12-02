// ================= HIS CLOTHES (dress-up): twelve outfits, each from a place he has been =================
// An outfit is drawn in layers inside his poses (js/parker.js asks for them by pose):
//   torso   the garment itself, clipped to his body and to the part of it a garment covers (OUTFIT_GEO[pose].region);
//           its edges get a trim band by stroking that region inside the clip
//   sleeve  a short sleeve over the top of his near front leg
//   neck    something round his neck (a garland, a neckerchief), drawn just before his head
//   head    something on his head, in head space ('q' = the 3/4 head, 'side' = the side head)
// His harness stays on top of the clothes, as on a real dog.

// where a garment sits in each pose (pose units)
const OUTFIT_GEO = {
  sit: { region: () => poly([[-50, -162], [112, -162], [112, -18], [26, -10], [-24, -50], [-56, -104]]), sleeve: () => [[36, -94], [39, -60], 27, 25], neck: [34, -108], back: [-14, -96], hem: -46, band: -112, collar: [[58, -138], [70, -52]] },
  stand: { region: () => poly([[-40, -140], [112, -140], [112, -8], [-18, -8], [-34, -52]]), sleeve: a => [[46, -62], [46 + Math.sin(a) * 16, -40], 26, 24], neck: [68, -100], back: [-2, -84], hem: -34, band: -98, collar: [[64, -110], [72, -50]] },
  lie: { region: () => poly([[-24, -96], [132, -96], [132, 6], [-24, 6]]), sleeve: () => [[34, -32], [60, -21], 24, 21], neck: [70, -50], back: [-2, -58], hem: -12, band: -66, collar: [[66, -76], [62, -12]] },
  // dress-up step 2: the other poses at home
  belly: { region: () => poly([[-22, -72], [86, -72], [86, 6], [-22, 6]]), sleeve: a => [[34, -46], [34 + Math.sin(a) * 18, -46 - Math.cos(a) * 18], 24, 22], neck: [78, -36], back: null, hem: 30, band: -30, collar: [[70, -64], [72, -4]] },
  flat: { region: () => poly([[-22, -64], [132, -64], [132, 6], [-22, 6]]), sleeve: () => [[36, -20], [60, -11], 21, 19], neck: [74, -32], back: [-2, -40], hem: -6, band: -40, collar: [[64, -50], [60, -4]] },
  bow: { region: () => poly([[-16, -124], [104, -124], [104, 6], [-16, 6]]), sleeve: () => [[42, -30], [64, -19], 22, 20], neck: [70, -64], back: [-2, -82], hem: -16, band: -62, collar: [[62, -86], [58, -18]] },
  shake: { region: () => poly([[-70, -120], [70, -120], [70, -26], [-70, -26]]), sleeve: () => [[[-16, -54], [-17, -34], 21, 19], [[16, -54], [17, -34], 21, 19]], neck: [0, -98], back: null, hem: -40, band: -78, collar: [[0, -100], [0, -30]] },
  back: { region: () => poly([[-62, -132], [62, -132], [62, -22], [-62, -22]]), sleeve: null, neck: null, back: [0, -84], hem: -34, band: -96, collar: null },
};
// paws on the window sill (seen from behind): it depends on how high the sill is
function sillGeo(reach) {
  const hip = -56, sh = -reach + 70;
  return { region: () => poly([[-60, sh - 30], [60, sh - 30], [60, hip + 10], [-60, hip + 10]]), sleeve: () => [-1, 1].map(d => [[d * 34, sh + 6], [d * 39, sh - 22], 23, 21]), neck: null, back: [0, sh + 34], hem: hip, band: sh + 20, collar: null };
}

// ---- the designs (torso painters get (c, geometry, region, part): part is 'body' or 'chest') ----
// 1. Kyoto festival: an indigo happi coat, white collar band, white waves at the hem, a crest on the back; a fox mask worn on the side of the head
function happiTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#2f4a8a', { mul: 0.5, scr: 0.15 });
  const r = rng(11); for (let k = 0; k < 40; k++) piece(c, circ(-120 + r() * 260, -170 + r() * 180, 1.4), '#4a68aa', { mul: 0.2 });   // a little indigo speckle
  for (let x = -140; x < 160; x += 14) for (const dy of [0, 6]) { c.save(); c.strokeStyle = '#f6f0e4'; c.lineWidth = 1.6; c.beginPath(); c.arc(x + (dy ? 7 : 0), g.hem + 10 + dy, 7, Math.PI, 0); c.stroke(); c.restore(); }   // waves at the hem
  piece(c, rectP(-200, g.hem + 22, 400, 60), '#f6f0e4', { mul: 0.3 });
  if (g.collar) { fp(c, slab(...g.collar, 14), '#f6f0e4', { sh: 0.1 }); piece(c, slab(...g.collar, 4), '#d9383a', { mul: 0.3 }); }   // the collar band down the front
  if (g.back) { const [bx, by] = g.back; fp(c, circ(bx, by, 12), '#f6f0e4', { sh: 0.08 }); piece(c, circ(bx, by, 8), '#d9383a', { mul: 0.3 }); piece(c, circ(bx, by, 3.4), '#f6f0e4', { mul: 0.1 }); }   // the crest
  edge(c, region, 7, '#1f3468');
}
function foxMask(c, view) {                       // a white kitsune mask, tipped on the side of his head
  c.save(); if (view === 'side') { c.translate(-30, -30); c.rotate(-0.5); c.scale(0.9, 0.9); } else { c.translate(-46, -28); c.rotate(-0.55); }
  const face = new Path2D(); face.moveTo(-16, -8); face.lineTo(-18, -30); face.lineTo(-6, -14); face.lineTo(6, -14); face.lineTo(18, -30); face.lineTo(16, -8); face.quadraticCurveTo(20, 8, 0, 22); face.quadraticCurveTo(-20, 8, -16, -8); face.closePath();
  fp(c, face, '#fbf8f2', { sh: 0.2 });
  for (const d of [-1, 1]) { piece(c, poly([[d * 15, -12], [d * 16, -25], [d * 9, -14]]), '#d9383a', { mul: 0.3 }); piece(c, poly([[d * 4, -2], [d * 12, -6], [d * 11, -1]]), '#d9383a', { mul: 0.3 }); piece(c, slab([d * 3, -3], [d * 11, -5], 1.2), '#2a2228', { mul: 0.3 }); }
  piece(c, ell(0, 15, 3, 2.2), '#2a2228', { mul: 0.3 }); piece(c, ell(0, -9, 2.4, 4), '#d9383a', { mul: 0.3 });
  c.strokeStyle = '#d9383a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(16, -4); c.quadraticCurveTo(30, -2, 38, 8); c.stroke();   // its red cord
  c.restore();
}
// 2. Thailand: a golden silk waistcoat with a deep-red border and a diamond weave; a jasmine garland; a frangipani by his ear
function thaiTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#e8b84a', { mul: 0.45, scr: 0.25 });
  c.save(); c.strokeStyle = 'rgba(184,128,40,0.55)'; c.lineWidth = 1.1;
  for (let k = -30; k < 30; k++) { c.beginPath(); c.moveTo(k * 14 - 200, -300); c.lineTo(k * 14 + 200, 100); c.stroke(); c.beginPath(); c.moveTo(k * 14 + 200, -300); c.lineTo(k * 14 - 200, 100); c.stroke(); }
  c.restore();
  const r = rng(12); for (let k = 0; k < 18; k++) piece(c, circ(-120 + r() * 260, -170 + r() * 180, 1.6), '#fff2c0', { mul: 0.1 });   // a few silk glints
  piece(c, rectP(-200, g.hem + 4, 400, 60), '#b8282a', { mul: 0.4 }); piece(c, rectP(-200, g.hem + 4, 400, 3), '#f5c04a', { mul: 0.2 });
  edge(c, region, 10, '#f5c04a'); edge(c, region, 8, '#b8282a');          // a thin gold line inside the red border
}
function jasmine(c, g, pose) {                    // a garland of jasmine buds, a rose and marigolds hanging at his chest, ribbon tails
  const [nx, ny] = g.neck, w = pose === 'sit' ? 40 : pose === 'stand' ? 20 : 24, dip = pose === 'sit' ? 16 : 22;
  for (let i = 0; i <= 14; i++) { const u = i / 14, x = nx - w + 2 * w * u, y = ny - 8 + dip * 4 * u * (1 - u); fp(c, ell(x, y, 4.2, 3.6), '#fbf8f2', { sh: 0.12 }); if (i % 3 === 1) piece(c, circ(x, y, 1.4), '#8ac07a', { mul: 0.2 }); }
  const px = nx + (pose === 'sit' ? 4 : 2), py = ny - 8 + dip + 6;
  fp(c, circ(px, py, 7), '#f08a3c', { sh: 0.15 }); piece(c, circ(px, py, 3.4), '#f6b84a', { mul: 0.2 });
  fp(c, circ(px, py + 11, 5), '#d9383a', { sh: 0.15 }); c.save(); c.strokeStyle = '#a82a2c'; c.lineWidth = 1; c.beginPath(); c.arc(px, py + 11, 2.6, 0, 5); c.stroke(); c.restore();
  for (const [dx, col] of [[-4, '#5fae5a'], [0, '#f5c04a'], [4, '#d9383a']]) fp(c, slab([px + dx * 0.5, py + 15], [px + dx * 2, py + 30], 2.4), col, { sh: 0.08 });
}
function plumeriaEar(c, view) { if (view === 'side') plumeria(c, -14, -52, 10, 91); else plumeria(c, -44, -40, 11, 91); }
// 3. Paris: a navy-and-white striped Breton top, a red neckerchief, the red beret
function bretonTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#fbf8f2', { mul: 0.35, scr: 0.2 });
  for (let y = -300; y < 100; y += 13) piece(c, rectP(-200, y, 400, 6), '#2f3f78', { mul: 0.4 });
  edge(c, region, 5, '#2f3f78');
}
function neckerchief(c, g, pose) {
  const [nx, ny] = g.neck, w = pose === 'sit' ? 38 : 20;
  const band = new Path2D(); band.moveTo(nx - w, ny - 12); band.quadraticCurveTo(nx, ny + 6, nx + w, ny - 12); band.lineTo(nx + w, ny - 3); band.quadraticCurveTo(nx, ny + 15, nx - w, ny - 3); band.closePath();
  fp(c, band, '#d9383a', { sh: 0.15 });
  const kx = nx + (pose === 'sit' ? 6 : 2), ky = ny + 4;
  fp(c, poly([[kx - 12, ky - 2], [kx + 12, ky - 2], [kx + 2, ky + 24]]), '#c8322e', { sh: 0.15 });   // the point hanging down
  fp(c, circ(kx, ky - 1, 4.5), '#e05a50', { sh: 0.1 });                                              // the knot
  for (let k = 0; k < 3; k++) piece(c, circ(kx - 6 + k * 6, ky + 6 + (k % 2) * 4, 1.4), '#fbf8f2', { mul: 0.1 });   // little white dots
}
function beretAny(c, view) { if (view === 'side') { c.save(); c.translate(-4, 6); c.scale(0.95, 0.95); beretOn(c); c.restore(); } else beretOn(c); }

// 4. Switzerland: a red knitted jumper with a white Nordic band of little snowflakes; a red bobble hat
const knitRows = (c, col) => { for (let y = -300; y < 100; y += 7) for (let x = -200; x < 200; x += 8) piece(c, poly([[x, y], [x + 4, y + 4], [x + 8, y], [x + 8, y + 2.4], [x + 4, y + 6.4], [x, y + 2.4]]), col, { mul: 0.2 }); };
function sweaterTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#c8322e', { mul: 0.45, scr: 0.15 }); knitRows(c, '#b02a26');
  piece(c, rectP(-200, g.band - 9, 400, 18), '#fbf6ec', { mul: 0.3 });
  for (let x = -196; x < 200; x += 16) { const y = g.band; piece(c, poly([[x, y], [x + 4, y - 5], [x + 8, y], [x + 4, y + 5]]), '#c8322e', { mul: 0.2 }); piece(c, circ(x + 12, y, 1.5), '#c8322e', { mul: 0.2 }); }
  edge(c, region, 6, '#fbf6ec');
}
function bobbleHat(c, view) {
  c.save(); if (view === 'side') { c.translate(-10, -50); c.rotate(-0.22); } else c.translate(2, -54);
  const dome = union(ell(0, -4, 44, 26), rectP(-44, -4, 88, 10)); fp(c, dome, '#c8322e', { sh: 0.2 }); clipped(c, dome, () => knitRows(c, '#b02a26'));
  fp(c, rectP(-47, 2, 94, 13), '#fbf6ec', { sh: 0.12 }); for (let x = -44; x < 46; x += 5) piece(c, rectP(x, 3, 2, 11), '#e8dccb', { mul: 0.2 });   // the turned-up rib
  fp(c, circ(0, -32, 11), '#fbf6ec', { sh: 0.15 }); const r = rng(5); for (let k = 0; k < 8; k++) piece(c, circ(r() * 14 - 7, -32 + r() * 14 - 7, 2.2), '#e8dccb', { mul: 0.2 });   // the bobble
  c.restore();
}
// 5. Egypt: a broad collar of gold and turquoise beads, a gold-and-blue striped nemes headcloth with a little cobra
function usekh(c, g, pose) {
  const [nx, ny] = g.neck, w = pose === 'sit' ? 44 : 24, d = pose === 'sit' ? 30 : 22;
  [['#f5c04a', 0], ['#3fa8a0', 7], ['#d9383a', 13], ['#2f5aa8', 19], ['#f5c04a', 25]].forEach(([col, k]) => {
    const p = new Path2D(); p.moveTo(nx - w - k * 0.4, ny - 12); p.quadraticCurveTo(nx, ny - 12 + (d + k) * 1.3, nx + w + k * 0.4, ny - 12); p.lineTo(nx + w + k * 0.4 + 2, ny - 6); p.quadraticCurveTo(nx, ny - 6 + (d + k + 6) * 1.3, nx - w - k * 0.4 - 2, ny - 6); p.closePath();
    fp(c, p, col, { sh: k ? 0.06 : 0.14 });
  });
}
function nemes(c, view) {
  const stripes = p => clipped(c, p, () => { for (let x = -120; x < 120; x += 9) piece(c, rectP(x, -140, 4.5, 260), '#2f5aa8', { mul: 0.3 }); });
  if (view === 'side') {
    const cloth = new Path2D(); cloth.moveTo(-44, -30); cloth.quadraticCurveTo(-20, -66, 22, -50); cloth.lineTo(18, -32); cloth.quadraticCurveTo(-10, -40, -26, -20); cloth.lineTo(-30, 40); cloth.lineTo(-52, 34); cloth.closePath();
    fp(c, cloth, '#f5c04a', { sh: 0.2 }); stripes(cloth);
  } else {
    const cloth = new Path2D(); cloth.moveTo(-60, -10); cloth.quadraticCurveTo(-46, -66, 4, -64); cloth.quadraticCurveTo(54, -66, 66, -12); cloth.lineTo(74, 44); cloth.lineTo(54, 50); cloth.lineTo(52, -6); cloth.quadraticCurveTo(6, -30, -44, -4); cloth.lineTo(-46, 50); cloth.lineTo(-66, 44); cloth.closePath();
    fp(c, cloth, '#f5c04a', { sh: 0.2 }); stripes(cloth);
    fp(c, slab([-44, -6], [52, -8], 7), '#f5c04a', { sh: 0.1 });                                  // the gold band across the brow
    if (view !== 'back') { fp(c, union(ell(6, -30, 5, 9), ell(6, -40, 4, 4)), '#f5c04a', { sh: 0.12 }); piece(c, circ(6, -40, 1.4), '#d9383a', { mul: 0.2 }); }   // the little cobra (on the front)
  }
}
// 6. ★ Antarctica: a penguin cape — black on his back, white on his chest; a black hood with eyes and an orange beak
function penguinTorso(c, g, region, part) {
  piece(c, rectP(-200, -300, 400, 400), part === 'chest' ? '#fbfaf6' : '#2a2a36', { mul: 0.4, scr: 0.15 });
  if (part !== 'chest') { if (g.collar) piece(c, ell(g.collar[1][0] + 10, g.collar[1][1] - 20, 22, 46), '#fbfaf6', { mul: 0.3 }); edge(c, region, 4, '#1a1a22'); }
}
function penguinHood(c, view) {
  c.save(); if (view === 'side') { c.translate(-8, -6); c.scale(0.9, 0.9); }
  const hood = new Path2D(); hood.moveTo(-64, 6); hood.quadraticCurveTo(-64, -70, 2, -70); hood.quadraticCurveTo(66, -70, 66, 6); hood.quadraticCurveTo(50, -36, 2, -36); hood.quadraticCurveTo(-48, -36, -64, 6); hood.closePath();
  fp(c, hood, '#2a2a36', { sh: 0.2 });
  if (view !== 'back') { for (const d of [-1, 1]) { fp(c, circ(2 + d * 15, -54, 6), '#fbfaf6', { sh: 0.05 }); piece(c, circ(2 + d * 15 + 1, -53, 3), '#1a1a22', { mul: 0.2 }); }
  fp(c, poly([[-6, -46], [10, -46], [2, -34]]), '#f08a3c', { sh: 0.1 }); }
  c.restore();
}
// 7. Taiwan: a red "big-flower" cotton waistcoat with peonies; a woven bamboo hat
function flowerTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#d9383a', { mul: 0.4, scr: 0.2 });
  const r = rng(71);
  for (let k = 0; k < 16; k++) { const x = -130 + r() * 270, y = -180 + r() * 190; leaf(c, x, y, 16, 5, r() * TAU, '#3f8a4a'); }
  for (let k = 0; k < 13; k++) { const x = -130 + r() * 270, y = -180 + r() * 190, rr = 9 + r() * 5; flower(c, x, y, rr, ['#f6a8c0', '#fbf2e8', '#f08ab0'][k % 3], 700 + k, false); }
  edge(c, region, 5, '#8a1e22');
}
function bambooHat(c, view) {
  c.save(); if (view === 'side') { c.translate(-8, -52); c.rotate(-0.18); } else c.translate(2, -58);
  const hat = poly([[-74, 6], [0, -36], [74, 6], [0, 14]]); fp(c, hat, '#e0b872', { sh: 0.22 });
  clipped(c, hat, () => { for (let k = -8; k <= 8; k++) piece(c, slab([0, -36], [k * 10, 14], 1.2), '#b88a4a', { mul: 0.3 }); for (let k = 1; k < 4; k++) piece(c, slab([-74 + k * 18, 6 - k * 10.5], [74 - k * 18, 6 - k * 10.5], 1.4), '#c89a5a', { mul: 0.3 }); });
  fp(c, circ(0, -36, 4), '#b88a4a', { sh: 0.05 });
  c.restore();
}
// 8. ★ Japan, winter: a quilted hanten jacket — navy with fine white stripes, a wide black collar; a mustard knitted beanie
function hantenTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#2a3a62', { mul: 0.45, scr: 0.15 });
  for (let x = -200; x < 200; x += 9) piece(c, rectP(x, -300, 1.4, 400), '#c8d0e0', { mul: 0.2 });
  const r = rng(81); for (let k = 0; k < 30; k++) piece(c, rectP(-130 + r() * 270, -180 + r() * 190, 5, 1.6), '#e8eef6', { mul: 0.1 });   // kasuri flecks
  c.save(); c.strokeStyle = 'rgba(20,28,50,0.35)'; c.lineWidth = 1.2; for (let k = -20; k < 20; k++) { c.beginPath(); c.moveTo(k * 22 - 200, -300); c.lineTo(k * 22 + 200, 100); c.stroke(); } c.restore();   // quilting
  if (g.collar) fp(c, slab(...g.collar, 20), '#1e1e26', { sh: 0.12 });
  edge(c, region, 5, '#1e1e26');
}
function beanie(c, view) {
  c.save(); if (view === 'side') { c.translate(-10, -50); c.rotate(-0.2); } else c.translate(2, -54);
  const dome = union(ell(0, -2, 46, 28), rectP(-46, -2, 92, 10)); fp(c, dome, '#e0a838', { sh: 0.2 }); clipped(c, dome, () => { for (let x = -50; x < 50; x += 6) piece(c, rectP(x, -40, 2.4, 60), '#c88e28', { mul: 0.2 }); });
  fp(c, rectP(-48, 2, 96, 14), '#d09a30', { sh: 0.12 }); for (let x = -46; x < 48; x += 5) piece(c, rectP(x, 3, 2, 12), '#b8821e', { mul: 0.2 });
  c.restore();
}
// 9. Thailand, Songkran: a sky-blue shirt with pink hibiscus, and little sunglasses
function songkranTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#3fa0e0', { mul: 0.4, scr: 0.2 });
  const r = rng(91);
  for (let k = 0; k < 12; k++) { const x = -130 + r() * 270, y = -180 + r() * 190; leaf(c, x, y, 14, 4.5, r() * TAU, '#3faa6a'); }
  for (let k = 0; k < 12; k++) { const x = -130 + r() * 270, y = -180 + r() * 190; flower(c, x, y, 8 + r() * 4, ['#f26a8a', '#fbf2e8', '#f5c04a'][k % 3], 900 + k, false); }
  edge(c, region, 5, '#1f6fae');
}
function sunglasses(c, view) {
  const lens = (x, y, r) => { fp(c, ell(x, y, r * 1.1, r * 0.92), '#1e1e26', { sh: 0.15 }); piece(c, ell(x - r * 0.35, y - r * 0.35, r * 0.35, r * 0.2, -0.5), 'rgba(255,255,255,0.55)', { mul: 0 }); };
  if (view === 'back') { fp(c, slab([-62, 4], [62, 4], 3), '#1e1e26', { sh: 0.05 }); return; }        // from behind: just the arms
  if (view === 'side') { fp(c, slab([-10, -4], [30, -2], 3), '#1e1e26', { sh: 0.05 }); lens(30, 0, 11); }
  else { fp(c, slab([-58, 0], [-34, 2], 3), '#1e1e26', { sh: 0.05 }); fp(c, slab([48, 2], [70, -2], 3), '#1e1e26', { sh: 0.05 }); fp(c, slab([-12, 2], [26, 2], 3.4), '#1e1e26', { sh: 0.05 }); lens(-24, 4, 14); lens(38, 4, 14); }
}
// 10. New Zealand: a yellow rain jacket with toggles; a yellow sou'wester (the brim longer at the back)
function raincoatTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#f4c430', { mul: 0.4, scr: 0.25 });
  piece(c, rectP(-200, g.hem - 2, 400, 3), '#d8a420', { mul: 0.3 });
  if (g.collar) { const [a, b] = g.collar; fp(c, slab(a, b, 6), '#e8b428', { sh: 0.08 });
  for (let k = 1; k < 4; k++) { const [x, y] = mix(a, b, k / 4); fp(c, slab([x - 7, y - 2], [x + 7, y + 2], 3.2), '#7a4a2a', { sh: 0.08 }); } }   // toggles
  edge(c, region, 4, '#d8a420');
}
function souwester(c, view) {
  c.save(); if (view === 'side') { c.translate(-10, -48); c.rotate(-0.2); } else c.translate(2, -52);
  fp(c, union(ell(-6, 6, 64, 12), ell(0, 4, 58, 10)), '#f2bc2a', { sh: 0.22 });                 // the brim
  fp(c, union(ell(0, -12, 42, 24), rectP(-42, -12, 84, 14)), '#f4c430', { sh: 0.15 });           // the crown
  for (const x of [-20, 0, 20]) piece(c, slab([x, -34], [x * 1.3, 2], 1.2), '#d8a420', { mul: 0.3 });
  c.restore();
}
// 11. Yunnan: a Dali tie-dye cape — indigo with white blooms; a sprig of red camellias by his ear
function tiedyeTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#2f4f8a', { mul: 0.45, scr: 0.15 });
  const r = rng(111);
  for (let k = 0; k < 9; k++) { const x = -120 + r() * 250, y = -175 + r() * 180; for (let ring = 0; ring < 3; ring++) { const rr = 5 + ring * 6; for (let i = 0; i < 6 + ring * 5; i++) { const a = i / (6 + ring * 5) * TAU + ring; piece(c, ell(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 2.2, 1.4, a), '#e8eef8', { mul: 0.15 }); } } piece(c, circ(x, y, 2.6), '#e8eef8', { mul: 0.15 }); }
  edge(c, region, 4, '#1f3a6a');
}
function camellias(c, view) {
  const at = view === 'side' ? [-18, -50] : [-44, -40];
  leaf(c, at[0] - 4, at[1] + 4, 18, 6, 2.4, '#3f8a4a'); leaf(c, at[0] + 4, at[1] + 6, 16, 5, 0.8, '#3f8a4a');
  flower(c, at[0], at[1], 9, '#e2394a', 121, false); flower(c, at[0] + 12, at[1] + 8, 6.5, '#f26a7a', 122, false);
}
// 12. Jiangnan: an indigo jacket printed with little white flowers, cloth knot buttons; a black felt "wu" hat (Shaoxing, Wuzhen)
function bluecothTorso(c, g, region) {
  piece(c, rectP(-200, -300, 400, 400), '#24407a', { mul: 0.45, scr: 0.15 });
  for (let y = -300, row = 0; y < 100; y += 18, row++) for (let x = -200 + (row % 2) * 9; x < 200; x += 18) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; piece(c, ell(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.4, 1.4, a), '#eef2f8', { mul: 0.15 }); } }
  if (g.collar) { const [a, b] = g.collar; for (let k = 1; k < 4; k++) { const [x, y] = mix(a, b, k / 4.5); fp(c, slab([x - 6, y], [x + 6, y], 2.4), '#eef2f8', { sh: 0.08 }); fp(c, circ(x + 6, y, 2.4), '#eef2f8', { sh: 0.05 }); } }   // knot buttons
  edge(c, region, 5, '#eef2f8'); edge(c, region, 3, '#24407a');
}
function feltHat(c, view) {
  c.save(); if (view === 'side') { c.translate(-10, -50); c.rotate(-0.18); } else c.translate(2, -56);
  fp(c, union(ell(0, -8, 38, 22), rectP(-38, -8, 76, 12)), '#2a2a30', { sh: 0.2 });
  fp(c, poly([[-46, 8], [46, 8], [40, -4], [-40, -4]]), '#3a3a42', { sh: 0.15 }); piece(c, ell(-12, -18, 16, 6, -0.2), '#4a4a54', { mul: 0.2 });   // the turned-up brim, a little sheen
  c.restore();
}

// a band along the edge of the garment (the region's outline, inside the clip): its hem and seams
function edge(c, region, w, col) { c.save(); c.strokeStyle = col; c.lineWidth = w * 2; c.stroke(region); c.restore(); }

const OUTFITS = {
  happi:     { torso: happiTorso, sleeveCol: '#2f4a8a', sleeveTrim: '#f6f0e4', head: foxMask },
  thai:      { torso: thaiTorso, sleeveCol: '#e8b84a', sleeveTrim: '#b8282a', neck: jasmine, head: plumeriaEar },
  breton:    { torso: bretonTorso, sleeveCol: '#fbf8f2', sleeveStripe: '#2f3f78', sleeveTrim: '#2f3f78', neck: neckerchief, head: beretAny },
  sweater:   { torso: sweaterTorso, sleeveCol: '#c8322e', sleeveTrim: '#fbf6ec', head: bobbleHat },
  pharaoh:   { neck: usekh, head: nemes },
  penguin:   { torso: penguinTorso, sleeveCol: '#2a2a36', sleeveTrim: '#1a1a22', head: penguinHood },
  flower:    { torso: flowerTorso, sleeveCol: '#d9383a', sleeveTrim: '#8a1e22', head: bambooHat },
  hanten:    { torso: hantenTorso, sleeveCol: '#2a3a62', sleeveTrim: '#1e1e26', head: beanie },
  songkran:  { torso: songkranTorso, sleeveCol: '#3fa0e0', sleeveTrim: '#1f6fae', head: sunglasses },
  raincoat:  { torso: raincoatTorso, sleeveCol: '#f4c430', sleeveTrim: '#d8a420', head: souwester },
  tiedye:    { torso: tiedyeTorso, head: camellias },
  bluecloth: { torso: bluecothTorso, sleeveCol: '#24407a', sleeveTrim: '#eef2f8', head: feltHat },
};
// the layers, called from the poses
function wearTorso(c, id, pose, body, part = 'body', g = OUTFIT_GEO[pose]) {
  const o = OUTFITS[id]; if (!o || !o.torso) return; const region = g.region();
  clipped(c, body, () => clipped(c, region, () => o.torso(c, g, region, part)));
}
function wearSleeve(c, id, pose, a = 0, g = OUTFIT_GEO[pose]) {
  const o = OUTFITS[id]; if (!o || !o.sleeveCol || !g.sleeve) return; const list = g.sleeve(a);
  if (Array.isArray(list[0][0])) { for (const one of list) sleeveOne(c, o, one); return; }            // both front legs (seen from the front or behind)
  sleeveOne(c, o, list);
}
function sleeveOne(c, o, [s0, s1, w0, w1]) {
  const dx = s1[0] - s0[0], dy = s1[1] - s0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, side = (q, w) => [[q[0] + nx * w / 2, q[1] + ny * w / 2], [q[0] - nx * w / 2, q[1] - ny * w / 2]];
  const [a0, a1] = side(s0, w0), [b0, b1] = side(s1, w1), p = union(circ(s0[0], s0[1], w0 / 2), poly([a0, b0, b1, a1]));   // round at the shoulder, cut straight across at the bottom
  fp(c, p, o.sleeveCol, { sh: 0.14 });
  const c0 = side(mix(s0, s1, 0.84), w1 + 2);
  clipped(c, p, () => { if (o.sleeveStripe) for (let y = -120; y < 20; y += 13) piece(c, rectP(-200, y, 400, 6), o.sleeveStripe, { mul: 0.4 }); piece(c, poly([c0[0], ...side(s1, w1 + 2).slice(0, 1), side(s1, w1 + 2)[1], c0[1]]), o.sleeveTrim, { mul: 0.4 }); });   // a cuff along the bottom
}
function wearNeck(c, id, pose) { const o = OUTFITS[id], g = OUTFIT_GEO[pose]; if (o && o.neck && g && g.neck) o.neck(c, g, pose === 'shake' ? 'sit' : pose); }
function wearHead(c, id, view) { const o = OUTFITS[id]; if (o && o.head) o.head(c, view); }

// ---- the poses that show his clothes so far (the rest come in dress-up step 2) ----
const OUTFIT_POSES = /^parker\.(sit|stand|trot|look|sniff|bat|tug|nosepush|lie|belly|flat|bow|shake|sill|back|stiff|yawn|stretch)\|/;

// ---- the art list: him in each outfit, sitting (the shop and the wardrobe use these as pictures) ----
ART.def('outfit.none', { group: 'outfit', box: BOX_SIT, k: K_DOG, draw: c => drawSitB(c, 'happy', 0.1, { outfit: null }), note: 'him in nothing but his harness (the wardrobe\'s "nothing" button)' });
for (const id in OUTFITS) ART.def('outfit.' + id, { group: 'outfit', box: BOX_SIT, k: K_DOG, draw: c => drawSitB(c, 'happy', 0.1, { outfit: id }), note: 'him in it, sitting; the clothes themselves are layers drawn inside each pose (wearTorso / wearSleeve / wearNeck / wearHead)' });

// ---- rules: unlocking, buying, wearing ----
const OUTFIT = Object.fromEntries(OUTFIT_SHOP.map(o => [o.id, o]));
const outfitOwned = id => !!(S.wardrobe && S.wardrobe.owned.includes(id));
function outfitOpen(id) {                            // can it be bought yet?
  const o = OUTFIT[id]; if (!o) return false;
  return o.been ? !!(S.been && S.been[o.been]) : o.cards.some(p => S.album[p]);
}
function outfitLockText(id) {
  const o = OUTFIT[id], nm = p => T('pc.' + p + '.name');
  return o.been ? T('fit.lock.been', LANG, { place: nm(o.been) }) : T('fit.lock.cards', LANG, { places: o.cards.map(nm).join(T('fit.or')) });
}
// buy one: the first one also brings his wardrobe (set out in his room if he has one). Returns the toast to show.
function buyOutfit(id) {
  const o = OUTFIT[id]; if (!o || outfitOwned(id) || !outfitOpen(id) || S.dandelions < o.price) return null;
  S.dandelions -= o.price; S.wardrobe.owned.push(id);
  let msg = T('fit.bought', LANG, { name: T('fit.' + id) });
  if (!S.furn.wardrobe) { S.furn.wardrobe = 1; const where = furnBought('wardrobe'); msg = T(where === 'placed' ? 'fit.firstRoom' : 'fit.firstPack'); }
  writeSave(S); return msg;
}
// put one on (null = take it off); he's pleased (dress-up step 2: a new outfit takes some getting used to)
// put one on (null = take it off). Something new to wear and he freezes, "-_-", until you play with him with a toy — or,
// left alone, he gets used to it by himself after a while (HABITS.seal.minutes). Taking clothes off never does that.
function setOutfit(id) {
  if (S.trip) { toastText(T('wardrobe.away'), 2400); return false; }
  if ((S.wardrobe.on || null) === (id || null)) return false;
  S.wardrobe.on = id || null; SFX.paper(3);
  if (id) { S.wardrobe.sealUntil = Clock.now() + HABITS.seal.minutes * 60000; UI.sealHint = true; if (parkerFreeToSeal()) setMode('sealed', HABITS.seal.hold); }
  else { const was = sealed(); S.wardrobe.sealUntil = 0; if (was && P.mode === 'sealed') pickNext(); }
  writeSave(S); return true;
}
const sealed = () => !!(S.wardrobe && S.wardrobe.on && Clock.now() < (S.wardrobe.sealUntil || 0));
const parkerFreeToSeal = () => P.present && !P.pack && !P.hold && !/^(sleep|nap|stir|inhouse|goin|away|packup|departLook|arrive|gift|drowsy|trot|turn)$/.test(P.mode);
// he got used to it: by playing (a toy) or by himself (time); a shake, a wag, a heart
function unseal(how) {
  if (!S.wardrobe.sealUntil) return; S.wardrobe.sealUntil = 0; writeSave(S);
  if (!P.present) return;
  const [hx, hy] = parkerCenter(); fx({ type: 'spr', key: 'fx.heart', x: hx, y: hy - 30, vy: -22, sway: 1, life: 1.5, scale: 0.85 }); SFX.pop();
  toastText(T(how === 'play' ? 'seal.done' : 'seal.self'), 3400);
  if (P.mode === 'sealed') setMode('wag', HABITS.reactionTime.wag);
}
// every frame: playing with a toy breaks the spell; so does enough time; a tap while he's frozen just wobbles him
const SEAL_PLAY = /^(fetch|chase|tug|shake|yarnbat|yarnchase|temari|nudge|bubblego|bubblewait|bubblehop|kitechase|sprinkplay|ropewin|pickup|present|waitthrow|chew)$/;
function sealTick() {
  if (!S.wardrobe || !S.wardrobe.sealUntil) return;
  if (!S.wardrobe.on) { S.wardrobe.sealUntil = 0; return; }
  if (P.present && SEAL_PLAY.test(P.mode)) return unseal('play');
  if (Clock.now() >= S.wardrobe.sealUntil) return unseal('time');
}
// when he's free: still frozen? stay put. A twirl now and then to show his clothes off (not when frozen, not too often)
function sealPick() { if (sealed() && parkerFreeToSeal()) { setMode('sealed', HABITS.seal.hold); return true; } return false; }
const canStrut = () => !!(S.wardrobe && S.wardrobe.on) && !sealed() && TT > (P.spinAt || 0);
// showing off his clothes: a few proud steps one way, a pose, back again, then a wag and a heart
function strut() {
  P.spinAt = TT + rand(HABITS.spinEvery); SFX.paper(1);
  const { dist, speed, pose } = HABITS.strut, x0 = P.x, d0 = P.d;
  let dir, x1;
  if (P.inRoom) { const R = roomR(); dir = P.x < R.w / 2 ? 1 : -1; x1 = roomFreeX(clamp(x0 + dir * dist, 44, R.w - 44), 1 + (d0 - ROOM_D) / 30); }
  else { dir = P.x < 200 ? 1 : -1; x1 = clamp(x0 + dir * dist, 40, 360); }
  const done = () => { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); const [hx, hy] = parkerCenter(); fx({ type: 'spr', key: 'fx.heart', x: hx, y: hy - 34, vy: -24, sway: 1, life: 1.4, scale: 0.8 }); };
  goTo(x1, d0, () => setMode('pose', pose, { next: () => goTo(x0, d0, () => faceThen(dir, done), { speed }) }), { speed });
}
function openWardrobe() { openPanel('wardrobe'); }
// a card that shows him in an outfit has just come home: that outfit can be bought now
function outfitUnlockToast(was) {
  const now = OUTFIT_SHOP.find(o => !was.includes(o.id) && outfitOpen(o.id) && !outfitOwned(o.id));
  if (now) setTimeout(() => toastText(T('fit.unlocked', LANG, { name: T('fit.' + now.id) }), 4600), 300);
}
// his picture in an outfit for the panels (grey paper when it's still locked)
function outfitIcon(id, sz, locked) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = cv.height = sz * dpr; cv.style.width = cv.style.height = sz + 'px';
  const pz = ART.puppet('outfit.' + (id || 'none'), dpr * 2, 1), k = Math.min(sz / pz.box.w, sz / pz.box.h) * 0.96, w = pz.box.w * k, h = pz.box.h * k, x = cv.getContext('2d');
  x.drawImage(pz.cv, (sz - w) / 2 * dpr, (sz - h) / 2 * dpr, w * dpr, h * dpr);
  if (locked) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#d8c8b0'; x.fillRect(0, 0, cv.width, cv.height); }
  return cv;
}
