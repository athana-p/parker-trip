// ================= GAME: home (stage 1) =================
const SPAWN_INTERVAL = 4 * 60 * 1000, FIELD_CAP = 12, PUFF_CHANCE = 0.15, START_DANDELIONS = 5;
const DEV = new URLSearchParams(location.search);     // dev: ?tod=night  ?pose=sleep  ?debug=1 (debug panel)

const cv = document.getElementById('scene'), ctx = cv.getContext('2d');
const V = { H: 700, res: 2, cssW: 1, cssH: 1, k: 1 };
const Y = d => V.H - d;
let S = null, TT = 0, LAY = null, TOD = null, WX = null, shown = 0;

// ---------- art: the game never draws anything itself; it asks the art list (js/art.js) by id ----------
function sprite(key) { return ART.sprite(key); }
function drawSprite(s, x, y, o) { ART.put(ctx, s, x, y, o); }

// ---------- layout + static layers ----------
function layout() {
  const r = document.getElementById('game').getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  V.cssW = r.width; V.cssH = r.height; V.H = SCENE_W * r.height / r.width;
  V.k = r.width * dpr / SCENE_W; V.res = Math.min(3, V.k);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  ART.res = V.res; ART.clear(); finishHouseBuild(); LAY = null; buildStatic(TOD);
}
function buildStatic(tod) {
  const p = wxPalette(PALETTES[tod], WX), old = LAY, look = WX.look;
  const lv = houseLevel(), L = { tod, look, house: lv, sky: ART.layer('scene.sky', p, V.H, V.res), clouds: ART.layer('scene.clouds', p, V.res), mul: ART.layer('scene.light.mul', p, V.H, lv), scr: ART.layer('scene.light.scr', p, V.H), p };
  const same = old && old.look === look;            // the yard only changes with the season (and snow on the ground), and with the house
  L.yard = same && old.house === lv ? old.yard : ART.layer('scene.yard', V.H, V.res, look, lv);
  L.fore = same ? old.fore : ART.layer('scene.fore', V.H, V.res, look);
  if (old) { L.old = old; L.fadeT0 = TT; old.old = null; }
  LAY = L;
}
const weatherNow = () => weatherAt(Clock.now());
function currentTod() { return DEV.get('tod') || timeOfDay(new Date(Clock.now())); }
// is it his bedtime? (the sky turns to night at 19:00, but he stays up until 22:00)
function sleepTime() { const h = new Date(Clock.now()).getHours(), [a, b] = HABITS.bedtime; return h >= a || h < b; }

// ---------- dandelions ----------
function spotFree(x, d, self) {
  const h = houseAt();
  if (Math.abs(x - h.path) < 22 && d > 110) return false;             // keep his stepping-stone path clear
  if (h.porch && x > h.porch[0] - 12 && x < h.porch[1] + 12 && d > 214) return false;   // and the porch steps
  if (x > 296 && x < 368 && d > 205) return false;                   // mailbox post
  if (!clearOfThings(x, d, self)) return false;
  return S.field.every(f => f === self || Math.hypot(f.x - x, (f.d - d) * 1.6) > 34);
}
// nothing you tap should stand on top of anything else you tap: dandelions and gifts keep clear of the toys,
// the gifts, the gift box and the snowman (so a flower is never hidden in a crowd and hard to reach)
function clearOfThings(x, d, self) {
  const near = (ox, od, r) => Math.hypot(ox - x, (od - d) * 1.6) < r;
  for (const t of S.toys) { const p = S.toyPos[t]; if (p && p !== self && near(p.x, p.d, t === 'rope' ? 56 : 46)) return false; }
  for (const g of S.gifts) if (g !== self && near(g.x, g.d, 42)) return false;
  if (near(GIFTBOX.x, GIFTBOX.d, 44)) return false;
  if (S.snowman && !S.snowman.twig && near(S.snowman.x, S.snowman.d, 60)) return false;
  const ns = noteYardSpot(); if (ns && near(ns.x, ns.d, 38)) return false;
  for (const k in (S.dishes || {})) { const q = S.dishes[k]; if (q && q !== self && near(q.x, q.d, 40)) return false; }
  return true;
}
// flowers that ended up in a crowd (a toy rolled there, a gift landed, the house grew) move to a free spot
function tidyField() {
  let moved = 0;
  for (const f of S.field) {
    if (spotFree(f.x, f.d, f)) continue;
    for (let i = 0; i < 60; i++) { const x = Math.round(26 + Math.random() * (SCENE_W - 52)), d = Math.round(96 + Math.random() * 136); if (spotFree(x, d, f)) { f.x = x; f.d = d; moved++; break; } }
  }
  if (moved) writeSave(S);
  return moved;
}
function spawnDandelion(born) {
  for (let tries = 0; tries < 40; tries++) {
    const x = Math.round(26 + Math.random() * (SCENE_W - 52)), d = Math.round(96 + Math.random() * 136);
    if (!spotFree(x, d)) continue;
    S.field.push({ id: ++S.seq, x, d, kind: Math.random() < PUFF_CHANCE ? 'puff' : 'yellow', born });
    return true;
  }
  return false;
}
// real time keeps running while the game is closed: catch up from the saved timestamp
function tickSpawns() {
  const now = Clock.now(); let changed = false;
  while (S.nextSpawnAt <= now) {
    if (S.field.length >= FIELD_CAP) { S.nextSpawnAt = now + SPAWN_INTERVAL; break; }
    changed = spawnDandelion(S.nextSpawnAt) || changed; S.nextSpawnAt += SPAWN_INTERVAL;
  }
  if (changed) writeSave(S);
}
function collect(f) {
  S.field = S.field.filter(g => g !== f);
  const value = f.kind === 'puff' ? 3 : 1, x = f.x, y = Y(f.d) - 36 * depthScale(f.d);
  S.dandelions += value; S.seenHint = true; hideToast(); writeSave(S); SFX.collect(f.kind === 'puff');
  fx({ type: 'glow', x, y, life: 0.5, r: 34, rgb: '255,236,170' });
  if (f.kind === 'puff') for (let i = 0; i < 12; i++) fx({ type: 'spr', key: 'fx.seed', x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.3) * 30, vy: -20 - Math.random() * 30, sway: Math.random() * TAU, life: 1.8 + Math.random(), rot: (Math.random() - 0.5) * 0.6 });
  else for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fx({ type: 'spr', key: 'fx.petal', x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 30, g: 120, life: 0.7, rot: a, vr: 6 }); }
  if (f.kind === 'puff' && /^(sit|look|sniff|lie|trot)$/.test(P.mode) && Math.random() < HABITS.fluffChase) {
    const side = Math.sign(x - P.x) || 1, tx = clamp(x - 44 * side, 40, 360), td = clamp(f.d, 100, 220);
    goTo(tx, td, () => faceThen(side, () => setMode('sniff', 2.2)));
  }
  const t = hudTarget();
  fx({ type: 'fly', x0: x, y0: y, x1: t[0], y1: t[1], life: 0.7, value });
}
function depthScale(d) { return lerp(1, 0.86, clamp((d - 90) / 150)); }

// ---------- Parker ----------
const P = { x: 230, d: 150, face: -1, mode: 'sit', t0: 0, until: 6, data: {}, lastReact: null, blinkAt: 2, present: true, pack: false, hold: null, want: null };
const rand = ([a, b]) => a + Math.random() * (b - a);
function setMode(mode, dur, data = {}) {
  if (/^(sleep|nap|inhouse)$/.test(P.mode) && !/^(sleep|nap|inhouse|stir)$/.test(mode)) for (let i = FX.length - 1; i >= 0; i--) if (FX[i].key === 'fx.z') FX.splice(i, 1);   // awake: the Zs still floating up go too
  P.mode = mode; P.t0 = TT; P.until = dur == null ? Infinity : TT + dur; P.data = data;
}
// (a missing or broken weight is skipped, so one bad entry can never leave him stuck doing the first thing on the list)
function pickWeighted(w) { const ks = Object.keys(w).filter(k => Number.isFinite(w[k]) && w[k] > 0); let s = ks.reduce((a, k) => a + w[k], 0) * Math.random(); for (const k of ks) { s -= w[k]; if (s <= 0) return k; } return ks[0] || Object.keys(w)[0]; }
function randomSpot() {
  for (let i = 0; i < 30; i++) { const x = 50 + Math.random() * 300, d = 100 + Math.random() * 120; if (Math.abs(x - P.x) > 50) return [x, d]; }
  return [200, 150];
}
const BED = [70, 226];
function pickNext() {
  const tod = currentTod(), company = TT < (P.awakeUntil || 0), asleep = sleepTime() && !company;
  const w = { ...HABITS.idle[company && sleepTime() ? 'company' : asleep ? 'night' : tod === 'night' ? 'evening' : tod] };
  if (!asleep) { for (const t of S.toys) if (HABITS.toys[t]) w[t] = HABITS.toys[t]; w.eat = HABITS.eat; }
  if (P.inRoom) return roomPickNext();                                                // indoors (js/room.js)
  if (P.wet) return shakeOff();
  if (HOUSEFX.on) return faceThen(-1, () => setMode('expect', 2));                    // the new house is going up: he watches
  if (!asleep && (S.houseSeen || 1) < houseLevel()) return inspectHouse();           // a new house he hasn't been round yet
  if (!asleep && S.gifts.length) w.sniffgift = HABITS.giftSniff;
  if (!asleep && S.snowman && !S.snowman.twig && S.snowman.stage >= 1) w.sniffsnowman = HABITS.snowmanSniff;
  const rule = !asleep && !company && HABITS.weather[WX.hot ? 'hot' : WX.kind];
  if (rule && !P.want) {
    for (const k in w) w[k] *= rule.calm;
    for (const k in rule.add) if (k !== 'sunbathe' || tod === 'morning' || tod === 'day') w[k] = rule.add[k];
  }
  if (!asleep && !company) { const sk = snackToSneak(); if (sk) return sneakSnack(sk); }   // a snack put out while he was away: he gets there first
  if (!(P.want && S.toys.includes(P.want)) && !asleep && sealPick()) return;          // frozen in new clothes (a toy you pick still gets him going)
  if (!asleep && canStrut()) w.strut = 0.35;
  if (!asleep && w.yawn && new Date(Clock.now()).getHours() === HABITS.bedtime[0] - 1) w.yawn *= HABITS.yawnBeforeBed;   // the hour before bed: yawning more and more
  const k = P.want && S.toys.includes(P.want) && !asleep ? P.want : pickWeighted(w); P.want = null;
  if (k === 'yawn') return setMode('yawn', HABITS.yawnTime);
  if (k === 'stretch') return setMode('stretch', HABITS.stretchTime);
  if (k === 'strut') return strut();
  if (k === 'ball') return playBall(0);
  if (k === 'yarn') return yarnGo(0);
  if (k === 'temari') return temariGo();
  if (k === 'rope') { const t = S.toyPos.rope, side = Math.sign(t.x - P.x) || 1; return goTo(clamp(t.x - 40 * side, 30, 370), clamp(t.d, 100, 224), () => faceThen(side, () => { P.hold = 'rope'; setMode('ropewin', HABITS.ropeShake); })); }
  if (k === 'duck') { const t = S.toyPos.duck, side = Math.sign(t.x - P.x) || 1; return goTo(clamp(t.x - 36 * side, 40, 360), t.d, () => faceThen(side, () => { P.hold = 'duck'; setMode('shake', HABITS.shakeTime); })); }
  if (k === 'bone') { const t = S.toyPos.bone, side = Math.sign(t.x - P.x) || 1; return goTo(clamp(t.x - 64 * side, 40, 360), clamp(t.d, 100, 224), () => faceThen(side, () => { P.hold = 'bone'; setMode('chew', rand(HABITS.duration.chew)); })); }
  if (k === 'eat') { const e = houseAt().eat; return goTo(e[0], e[1], () => faceThen(1, () => setMode('eat', rand(HABITS.duration.eat)))); }
  if (k === 'trot') { const [x, d] = randomSpot(); return goTo(x, d, Math.random() < 0.45 ? () => setMode('sniff', rand(HABITS.duration.sniff)) : null); }
  if (k === 'sigh') return setMode('sigh', HABITS.sighTime, { lie: false });
  if (WX_ACTS[k]) return WX_ACTS[k]();
  if (k === 'sniffsnowman') { const m = S.snowman, side = Math.sign(m.x - P.x) || 1; return goTo(clamp(m.x - 62 * side, 30, 370), clamp(m.d - 2, 100, 224), () => faceThen(side, () => setMode('sniff', rand([2.5, 4])))); }
  if (k === 'sniffgift') { const g = S.gifts[Math.floor(Math.random() * S.gifts.length)], side = Math.sign(g.x - P.x) || 1; return goTo(clamp(g.x - 46 * side, 40, 360), clamp(g.d, 100, 224), () => faceThen(side, () => setMode('sniff', rand([2.5, 4])))); }
  if (k === 'inhouse') return goInHouse(rand(HABITS.duration.inhouse));
  if (k === 'sleep' && WX.kind === 'rain') return goInHouse(rand(HABITS.duration.sleep));     // a rainy night: he sleeps inside
  if (k === 'sleep') { if (Math.hypot(P.x - BED[0], P.d - BED[1]) > 6) return goTo(BED[0], BED[1], () => faceThen(1, () => setMode('sleep', rand(HABITS.duration.sleep)))); return setMode('sleep', rand(HABITS.duration.sleep)); }
  setMode(k, rand(HABITS.duration[k]));
}
function faceThen(f, then) { if (f === P.face) then(); else setMode('turn', 2 / 12, { to: f, then }); }
function goTo(x, d, then, o = {}) { const f = Math.sign(x - P.x) || P.face; faceThen(f, () => setMode('trot', null, { x, d, then, ...o })); }
// you picked a toy from his toy list: he goes to play with it (waking up first if he was asleep)
function toyWeatherOk(id) { const w = ITEM[id] && ITEM[id].weather; return !w || (w === 'wind' ? WX.kind === 'wind' : WX.kind === 'sunny' && WX.season !== 'winter' && currentTod() !== 'night'); }
function playToy(id) {
  if (ROOMV.on) leaveRoomNow();             // toys are for the yard: out you both go
  if (!P.present || P.pack || /packup|departLook|arrive|gift/.test(P.mode)) return;
  if (TOY_START[id]) return TOY_START[id]();
  wakeThen(() => { P.want = id; pickNext(); });
}
const TOY_START = {};
const TOY_K = { ball: 0.6, duck: 0.55, bone: 0.55, bubbles: 0.95, yarn: 0.64, temari: 0.66, rope: 0.8, kite: 0.75, sprinkler: 0.85 };      // how big each toy is drawn on the grass
// toys you tap in the yard (bubble machine, kite, sprinkler…): toy id → what happens
const TOY_TAP = {};
// a touch on the toys: every toy under the finger is a candidate and the one nearest the finger wins.
// A toy that can't be played right now (kite without wind, sprinkler without sun) only answers if nothing else is there,
// so it never hides the ball or the rope lying next to it.
function toyCands(x, y, id, cands = []) {
  const grab = () => { try { cv.setPointerCapture(id); } catch (err) { } return true; };
  if (S.toys.includes('ball') && P.hold !== 'ball') { const [bx, by] = ballScreen(), d = Math.hypot(x - bx, y - by); if (d <= 30) cands.push([d, () => ballGrab(x, y, id) && grab()]); }
  if (S.toys.includes('rope') && !TUG.on && P.hold !== 'rope') { const [a, b] = ropeEnds(), d = Math.min(Math.hypot(x - a[0], y - a[1]), Math.hypot(x - b[0], y - b[1]), Math.hypot(x - (a[0] + b[0]) / 2, y - a[1])); if (d <= 30) cands.push([d, () => ropeGrab(x, y, id) && grab()]); }
  for (const tid of S.toys) {
    const f = TOY_TAP[tid], t = S.toyPos[tid]; if (!f || !t || (tid === 'kite' && KITE.on)) continue;
    const s = depthScale(t.d); if (!(Math.abs(x - t.x) < 26 * s && y > Y(t.d) - 44 * s && y < Y(t.d) + 6)) continue;
    cands.push([Math.hypot(x - t.x, y - (Y(t.d) - 18 * s)) + (toyWeatherOk(tid) ? 0 : 1000), () => (f(), true)]);
  }
  return cands;
}
function pickNearest(cands) {
  cands.sort((p, q) => p[0] - q[0]);
  for (const [, act] of cands) if (act()) return true;            // (the rope says no while he's away: then the next one gets it)
  return false;
}
const toyPick = (x, y, id) => pickNearest(toyCands(x, y, id));                    // toys that start with a tap of yours (filled in by each toy below)
// asleep when you want to play: he wakes slowly first (stretchy blink), then joins in. Returns true if he had to wake.
function wakeThen(fn) {
  if (P.mode === 'inhouse' || P.mode === 'goin') { if (sleepTime()) P.awakeUntil = TT + HABITS.companyTime; comeOut(fn); return true; }
  if (!/^(sleep|nap|stir|sunnap|sunbelly)$/.test(P.mode)) { fn(); return false; }
  if (sleepTime()) P.awakeUntil = TT + HABITS.companyTime;        // up at night to play: stays up a while, like when you wake him
  setMode('drowsy', 1.8, { then: fn }); const [hx, hy] = parkerCenter(); fx({ type: 'glow', x: hx, y: hy, life: 0.8, r: 70, rgb: '255,240,200' });
  return true;
}
// ---- napping inside the doghouse ----
const DOOR = { x: HOUSE.x + 60, d: HOUSE.d };
function goInHouse(dur) {
  if (P.hold && P.hold !== 'ball') dropHeld(); if (P.hold === 'ball') P.hold = null;
  goTo(DOOR.x, DOOR.d - 14, () => setMode('goin', 0.5, { dur }));
}
function comeOut(then) {                 // out through the door, a stretchy blink, then whatever you wanted
  P.x = DOOR.x; P.d = DOOR.d - 4; P.face = 1;
  setMode('trot', null, { x: DOOR.x + 30, d: DOOR.d - 22, speed: 50, then: () => setMode('drowsy', 1.4, { then }) });
}
// a little puff of paper dust where he lands
function dustPuff(x, y, n = 6) {
  const col = WX.look === 'snow' ? '#f4f7fb' : WX.look === 'autumn' ? '#d9c08a' : '#d8c9a4';
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 2.6; fx({ type: 'spr', key: `fx.dust|${col}|${i % 2}`, x: x + Math.sin(a) * 10, y: y - 2, vx: Math.sin(a) * 46, vy: -18 - Math.random() * 16, g: 70, life: 0.5 + Math.random() * 0.2, rot: a }); }
}
// ---- weather behaviours (stage 3) ----
const SHELTER = [118, 244], SHADE = [100, 238];
const isLying = () => /lie|sleep|nap|stir|belly|chew|flat|pant|catsun|roll/.test(P.mode) || (P.mode === 'sigh' && P.data.lie);
const WX_ACTS = {
  shelter: () => goTo(SHELTER[0], SHELTER[1], () => faceThen(1, () => setMode('shelter', rand(HABITS.wxTime.shelter)))),
  splash: () => { const [x, d] = randomSpot(); goTo(clamp(x, 170, 350), Math.min(d, 190), () => { P.wet = true; setMode('wet', rand(HABITS.wxTime.wet)); }); },
  sunbathe: () => goTo(200 + Math.random() * 140, 110 + Math.random() * 70, () => faceThen(Math.random() < 0.5 ? 1 : -1, () => setMode('sunnap', rand(HABITS.wxTime.sunnap)))),
  flat: () => goTo(SHADE[0], SHADE[1], () => faceThen(1, () => setMode('flat', rand(HABITS.wxTime.flat)))),
  chase: () => {
    const dir = P.x < 200 ? 1 : -1, y = Y(P.d) - 58 * depthScale(P.d);
    faceThen(dir, () => { Object.assign(CHASE, { on: true, leaving: false, x: P.x + 30 * dir, y0: y, y, vx: 104 * dir, vy: 0, rot: 0, i: Math.floor(Math.random() * 3), season: WX.season }); setMode('chase', rand(HABITS.wxTime.chase), { dir }); });
  },
  snap: () => setMode('snap', HABITS.wxTime.snap, { hops: 0 }),
  snowwalk: () => { const a = randomSpot(), b = randomSpot(); goTo(a[0], a[1], () => goTo(b[0], b[1], () => setMode('look', rand(HABITS.duration.look)))); },
  fogsniff: () => {
    const step = n => { const [x, d] = randomSpot(); goTo(clamp(P.x + (x - P.x) * 0.5, 40, 360), d, () => setMode('sniff', rand([2.5, 4]), { next: n > 1 ? () => step(n - 1) : null }), { speed: HABITS.slowSpeed, slow: true }); };
    step(3);
  },
};
function shakeOff() { goTo(SHELTER[0], SHELTER[1], () => faceThen(1, () => { setMode('shakeoff', HABITS.wxTime.shakeOff); SFX.shake(); const [hx, hy] = parkerCenter(); for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 9); fx({ type: 'spr', key: 'fx.drop', x: hx, y: hy - 10, vx: Math.cos(a) * 90, vy: Math.sin(a) * 70, g: 220, life: 0.7, rot: a + Math.PI / 2 }); } })); }
// snapping at snowflakes: three little hops, a flake caught at the top of each
function snapTick() {
  const u = (TT - P.t0) / (HABITS.wxTime.snap / 3), n = Math.floor(u);
  if (n > P.data.hops - 1 && u - n > 0.45 && n < 3) {
    P.data.hops = n + 1; const s = depthScale(P.d), mx = P.x + 34 * P.face * s, my = Y(P.d) - 118 * s;
    fx({ type: 'spr', key: 'fx.flake', x: mx + 6 * P.face, y: my - 22, vy: 30, life: 0.35, grow: false }); fx({ type: 'glow', x: mx, y: my, life: 0.35, r: 18, rgb: '255,255,255' });
  }
}
const CHASE = { on: false };
function updateChase(dt) {
  if (!CHASE.on) return;
  if (!CHASE.leaving && P.mode !== 'chase') { CHASE.leaving = true; CHASE.vy = -40; }
  CHASE.x += CHASE.vx * dt; CHASE.rot += 6 * dt * Math.sign(CHASE.vx);
  if (CHASE.leaving) { CHASE.vy -= 60 * dt; CHASE.y += CHASE.vy * dt; if (CHASE.y < -30 || CHASE.x < -40 || CHASE.x > SCENE_W + 40) CHASE.on = false; }
  else CHASE.y = CHASE.y0 + 14 * Math.sin(TT * 5) - 10 * Math.sin(TT * 1.7);
}
// paw prints in the snow
const PRINTS = [];
function leavePrint() {
  P.walked = 0; P.printSide = !P.printSide; const s = depthScale(P.d);
  PRINTS.push({ x: P.x + (P.printSide ? 18 : -26) * P.face * s, d: P.d + (P.printSide ? -2.5 : 2.5), t: TT, s });
  if (PRINTS.length > 70) PRINTS.shift();
}
function drawPrints() {
  if (!PRINTS.length) return;
  const list = [];
  for (const p of PRINTS) { const a = 0.7 * clamp(1 - (TT - p.t) / 70); if (a > 0) list.push([p.x, Y(p.d) - 1, p.s * 0.75, a]); }
  ART.draw('live.prints', ctx, list);
}
function updateParker(dt) {
  if (!P.present) return;
  if (P.mode === 'trot') {
    const dx = P.data.x - P.x, dd = P.data.d - P.d, L = Math.hypot(dx, dd), step = (P.data.speed || HABITS.trotSpeed) * dt;
    if (WX.look === 'snow' && !P.inRoom && (P.walked = (P.walked || 0) + Math.min(step, L)) > HABITS.printEvery) leavePrint();
    if (L <= step) { P.x = P.data.x; P.d = P.data.d; const then = P.data.then; then ? then() : pickNext(); }
    else { P.x += dx / L * step; P.d += dd / L * step; }
    return;
  }
  if (P.mode === 'fetch') return fetchUpdate(dt);
  if (P.mode === 'sqchase') return sqChase(dt);
  if (P.mode === 'bubblego') return bubbleUpdate(dt);
  if (P.mode === 'bubblewait') return bubbleWaitUpdate(dt);
  if (P.mode === 'yarnchase') return yarnChase(dt);
  if (P.mode === 'tug') return tugUpdate(dt);
  if (P.mode === 'kitechase') return kiteChase(dt);
  if (P.mode === 'sprinkplay') return sprinkUpdate(dt);
  if (P.mode === 'yarnbat') yarnBatTick();
  if (P.mode === 'temari') temariUpdate(dt);
  if (P.mode === 'bubblehop') bubbleHopTick();
  if (P.mode === 'chase') {
    const tx = CHASE.x - 52 * P.data.dir, step = HABITS.chaseSpeed * dt;
    P.x += clamp(tx - P.x, -step, step);
    if (WX.look === 'snow' && (P.walked = (P.walked || 0) + step) > HABITS.printEvery) leavePrint();
    if (P.x < 40 || P.x > 360) P.until = Math.min(P.until, TT);
  }
  if (P.mode === 'wet' && TT > (P.dripAt || 0)) { P.dripAt = TT + 0.25; const [hx, hy] = parkerCenter(); fx({ type: 'spr', key: 'fx.drop', x: hx + (Math.random() - 0.5) * 50, y: hy + 10, vy: 30, g: 200, life: 0.5, rot: 0 }); }
  if (P.mode === 'snap') snapTick();
  if (TT < P.until) return;
  if (P.mode === 'turn') { P.face = P.data.to; P.data.then(); }
  else if (P.mode === 'watch') P.data.next();
  else if (P.mode === 'stir') setMode(P.data.back, P.data.left);
  else if (P.mode === 'packup') setMode('departLook', 1.7);
  else if (P.mode === 'drowsy') { const then = P.data.then; if (then) then(); else { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); } }
  else if (P.mode === 'departLook') { if (P.inRoom) ROOMV.doorOpenUntil = TT + 4; goTo(P.inRoom ? roomR().door.x : 480, P.d, () => { P.present = false; P.pack = false; P.inRoom = false; P.onBed = false; setMode('away'); }); }
  else if (P.mode === 'arrive') { P.pack = false; setMode('sigh', HABITS.sighTime, { lie: false }); }
  else if (P.mode === 'nudge') kickBall();
  else if (P.mode === 'shake') { S.toyPos.duck = { x: clamp(P.x + 34 * P.face, 30, 370), d: clamp(P.d - 6, 96, 226) }; P.hold = null; writeSave(S); setMode('sigh', HABITS.sighTime, { lie: false }); }
  else if (P.mode === 'chew') { S.toyPos.bone = { x: clamp(P.x + 64 * P.face, 30, 370), d: P.d }; P.hold = null; writeSave(S); setMode('sigh', HABITS.sighTime, { lie: true }); }
  else if (P.mode === 'belly') setMode('sigh', HABITS.sighTime, { lie: true });
  else if (P.mode === 'roll') { setMode('sigh', HABITS.sighTime, { lie: true }); const [hx, hy] = parkerCenter(); fx({ type: 'spr', key: 'fx.heart', x: hx, y: hy - 26, vy: -22, sway: 1, life: 1.4, scale: 0.75 }); }   // a good roll: a happy sigh
  else if (P.mode === 'sill') sillEnd();
  else if (P.mode === 'sealed') sealed() ? setMode('sealed', HABITS.seal.hold) : pickNext();
  else if (P.mode === 'yawn' || P.mode === 'stretch') setMode('sit', rand([3, 5]));
  else if (P.mode === 'pose' && P.data.next) P.data.next();
  else if (/^(sleep|nap)$/.test(P.mode) && !P.onBed && !sleepTime() && Math.random() < HABITS.afterNap.stretch + HABITS.afterNap.yawn) Math.random() < HABITS.afterNap.yawn / (HABITS.afterNap.stretch + HABITS.afterNap.yawn) ? setMode('yawn', HABITS.yawnTime) : setMode('stretch', HABITS.stretchTime);   // up from a nap: a big yawn or a good stretch
  else if (/^cat(boop|bow|side|sun)$/.test(P.mode)) catPlayEnd();
  else if (P.mode === 'snack') snackDone();
  else if (P.mode === 'headbird') { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); }
  else if (P.mode === 'bubblehop') bubbleNext();
  else if (P.mode === 'yarnbat') yarnAfter();
  else if (P.mode === 'ropewin') ropeDrop();
  else if (P.mode === 'twigput') twigPut();
  else if (P.mode === 'temari') setMode('wag', HABITS.reactionTime.wag);
  else if (P.mode === 'goin') { P.x = DOOR.x; P.d = DOOR.d; P.face = 1; setMode('inhouse', P.data.dur); }
  else if (P.mode === 'pickup') fetchReturn();
  else if (P.mode === 'present') fetchDrop();
  else if (P.mode === 'pant') { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); }       // rested: ready to play again
  else if (P.mode === 'wet') shakeOff();
  else if (P.mode === 'shakeoff') { P.wet = false; const then = P.data.then; then ? then() : setMode('sigh', HABITS.sighTime, { lie: false }); }
  else if (P.mode === 'sunnap') { const [gx, gy] = parkerCenter(); setMode('sunbelly', HABITS.wxTime.sunbelly); fx({ type: 'glow', x: gx, y: gy + 4, life: 0.8, r: 70, rgb: '255,236,180' }); }
  else if (P.mode === 'sunbelly') setMode('sigh', HABITS.sighTime, { lie: true });
  else if (P.mode === 'chase') { setMode('hop', HABITS.reactionTime.hop); SFX.pop(); }
  else if (P.mode === 'snap') { P.noseSnowUntil = TT + HABITS.noseSnow; setMode('tilt', HABITS.reactionTime.tilt + 0.6); }
  else if ((P.mode === 'sniff' || P.mode === 'admire') && P.data.next) P.data.next();
  else if (P.mode === 'sigh') P.data.lie ? setMode('lie', rand(HABITS.duration.lie)) : setMode('sit', rand([3, 6]));
  else if (HABITS.reactions.includes(P.mode)) Math.random() < HABITS.sighAfterHappy ? setMode('sigh', HABITS.sighTime, { lie: false }) : setMode('sit', rand([3, 6]));
  else pickNext();
}
// ---- toys, departure, arrival, the bag rustle ----
const BALL = { vx: 0, vd: 0, rot: 0, z: 0, vz: 0 }, BALL_X = [36, 364], BALL_D = [96, 228], BALL_DRAG = 110, BALL_G = 900;
// each push aims the ball at an open spot somewhere else in the yard: he walks round to the far side and
// nudges it that way (before, he always pushed it away from himself, so it drifted into a corner and stayed there)
function playBall(n) {
  const t = S.toyPos.ball; t.x = clamp(t.x, ...BALL_X); t.d = clamp(t.d, ...BALL_D);
  let to = null;
  for (let i = 0; i < 30 && !to; i++) { const x = rand([60, 340]), d = rand([104, 220]); if (Math.abs(x - t.x) > 80 && Math.hypot(x - t.x, d - t.d) < 230) to = { x, d }; }
  if (!to) to = { x: t.x < 200 ? 260 : 140, d: 160 };
  const side = Math.sign(to.x - t.x) || 1;
  goTo(clamp(t.x - 34 * side, 8, 392), clamp(t.d, 100, 224), () => faceThen(side, () => setMode('nudge', 0.45, { n, to })));
}
function kickBall() {
  const t = S.toyPos.ball, to = P.data.to || { x: t.x + 80 * P.face, d: t.d }, n = P.data.n + 1;
  const dx = to.x - t.x, dd = to.d - t.d, L = Math.hypot(dx, dd) || 1, sp = clamp(Math.sqrt(2 * BALL_DRAG * L) * rand([0.9, 1.08]), 70, 230);   // just enough to roll about that far
  BALL.vx = dx / L * sp; BALL.vd = dd / L * sp;
  fx({ type: 'glow', x: t.x, y: Y(t.d) - 10, life: 0.4, r: 24, rgb: '255,240,200' });
  if (n < HABITS.ballRounds) setMode('watch', 0.6 + L / sp, { next: () => playBall(n) }); else setMode('watch', 1.2, { next: () => setMode('sigh', HABITS.sighTime, { lie: false }) });
}
function updateBall(dt) {
  const t = S.toyPos.ball; if (!t) return;
  if (P.hold === 'ball') { const s = depthScale(P.d); t.x = clamp(P.x + 40 * P.face * s, ...BALL_X); t.d = clamp(P.d - 2, ...BALL_D); BALL.vx = BALL.vd = BALL.vz = BALL.z = 0; return; }   // in his mouth
  if (FETCH.drag) return;
  if (BALL.z > 0 || BALL.vz > 0) {                      // in the air: gravity, then a bounce that loses some height and speed
    BALL.vz -= BALL_G * dt; BALL.z += BALL.vz * dt;
    if (BALL.z <= 0) {
      BALL.z = 0;
      if (BALL.vz < -70) { const k = clamp(-BALL.vz / 500); SFX.bounce(k); if (k > 0.25) dustPuff(t.x, Y(t.d), 4); BALL.vz = -BALL.vz * 0.45; BALL.vx *= 0.78; BALL.vd *= 0.78; }
      else BALL.vz = 0;
    }
  }
  const v = Math.hypot(BALL.vx, BALL.vd);
  if (v < 1) { BALL.vx = BALL.vd = 0; }
  else {
    if (BALL.z <= 0) { const k = Math.max(0, v - BALL_DRAG * dt) / v; BALL.vx *= k; BALL.vd *= k; }      // rolling on the grass
    t.x += BALL.vx * dt; t.d += BALL.vd * dt; BALL.rot += BALL.vx * dt / 9;
  }
  if (t.x < BALL_X[0] || t.x > BALL_X[1]) { BALL.vx *= -0.6; t.x = clamp(t.x, ...BALL_X); }
  if (t.d < BALL_D[0] || t.d > BALL_D[1]) { BALL.vd *= -0.6; t.d = clamp(t.d, ...BALL_D); }
}
// ---- 1. throw and fetch: drag the ball and let go; he runs after it, brings it back and waits for the next throw ----
const FETCH = { drag: null, throws: 0 }, FETCH_SPOT = [200, 104];
function ballScreen() { const t = S.toyPos.ball, s = depthScale(t.d); return [t.x, Y(t.d) - 11 * s - BALL.z]; }
function ballGrab(x, y, id) {
  if (!S.toys.includes('ball') || P.hold === 'ball') return false;
  const [bx, by] = ballScreen(); if (Math.hypot(x - bx, y - by) > 30) return false;
  FETCH.drag = { id, pts: [[x, y, performance.now()]] }; BALL.vx = BALL.vd = BALL.vz = 0;
  if (P.mode === 'fetch') setMode('waitthrow', 30);
  ballFollow(x, y); return true;
}
function ballFollow(x, y) {                // the ball sits under your finger; above the yard it is lifted into the air
  const t = S.toyPos.ball, g = V.H - y - 11; t.x = clamp(x, ...BALL_X); t.d = clamp(g, ...BALL_D); BALL.z = Math.max(0, g - t.d);
  const P_ = FETCH.drag.pts; P_.push([x, y, performance.now()]); if (P_.length > 8) P_.shift();
}
function ballThrow() {
  const P_ = FETCH.drag.pts, now = performance.now(); FETCH.drag = null;
  let a = P_[0]; for (const p of P_) if (now - p[2] < 110) { a = p; break; }
  const b = P_[P_.length - 1], dt = Math.max(0.016, (b[2] - a[2]) / 1000);
  let vx = (b[0] - a[0]) / dt, vy = (b[1] - a[1]) / dt; const sp = Math.hypot(vx, vy);
  if (sp > 700) { vx *= 700 / sp; vy *= 700 / sp; }
  if (sp < 60) { BALL.vz = 0; return; }                  // just put down: it drops where it is
  BALL.vx = vx * 0.75; BALL.vd = clamp(-vy * 0.5, -260, 300); BALL.vz = clamp(110 + Math.min(sp, 700) * 0.42, 140, 400);
  SFX.whoosh(); FETCH.throws++;
  if (!P.present || P.pack || /packup|departLook|arrive|gift/.test(P.mode)) return;
  if (P.hold && P.hold !== 'ball') dropHeld();
  wakeThen(() => setMode('fetch', null, {}));
}
function dropHeld() {
  if (P.hold === 'duck') S.toyPos.duck = { x: clamp(P.x + 30 * P.face, 30, 370), d: P.d };
  if (P.hold === 'bone') S.toyPos.bone = { x: clamp(P.x + 60 * P.face, 30, 370), d: P.d };
  P.hold = null;
}
function fetchUpdate(dt) {                 // running after the ball, following it while it still moves
  const t = S.toyPos.ball, side = Math.sign(t.x - P.x) || P.face, tx = t.x - 34 * side, dx = tx - P.x, dd = t.d - P.d, L = Math.hypot(dx, dd);
  if (Math.abs(t.x - P.x) > 6) P.face = side;
  const still = Math.hypot(BALL.vx, BALL.vd) < 30 && BALL.z < 4;
  if (L < 6 && still) {                    // got it
    P.face = side; P.hold = 'ball'; SFX.pop(); setMode('pickup', 0.35);
    return;
  }
  const step = Math.min(L, HABITS.fetchSpeed * dt); if (L > 0.01) { P.x += dx / L * step; P.d += dd / L * step; }
  if (WX.look === 'snow' && (P.walked = (P.walked || 0) + step) > HABITS.printEvery) leavePrint();
}
function fetchReturn() { goTo(FETCH_SPOT[0], FETCH_SPOT[1], () => faceThen(P.x < 200 ? 1 : -1, () => setMode('present', 0.7)), { speed: HABITS.fetchSpeed * 0.8 }); }
function fetchDrop() {
  const s = depthScale(P.d); P.hold = null; S.toyPos.ball = { x: clamp(P.x + 44 * P.face * s, ...BALL_X), d: clamp(P.d - 8, ...BALL_D) }; BALL.z = 0; writeSave(S);
  if (FETCH.throws >= HABITS.fetchTire) { FETCH.throws = 0; setMode('pant', rand(HABITS.duration.pant)); }   // worn out: a little lie-down
  else setMode('waitthrow', HABITS.waitThrow);
}
TOY_START.ball = () => wakeThen(() => { P.hold && P.hold !== 'ball' && dropHeld(); const t = S.toyPos.ball, side = Math.sign(P.x - t.x) || 1; goTo(clamp(t.x + 40 * side, 30, 370), clamp(t.d, 100, 224), () => faceThen(-side, () => setMode('waitthrow', HABITS.waitThrow))); });
function startDeparture() {
  press = null; P.hold = null; P.pack = true; P.present = true;
  setMode('packup', 1.5);
  const [hx, hy] = parkerCenter(); fx({ type: 'glow', x: hx, y: hy, life: 0.7, r: 70, rgb: '255,240,200' });
}
function startArrival() {
  P.present = true; P.pack = true; P.hold = null; P.x = 450; P.d = 150; P.face = -1;
  if (ROOMV.on) { const R = roomR(); putInRoom(R.door.x); P.face = 1; ROOMV.doorOpenUntil = TT + 1; return setMode('trot', null, { x: R.door.x + 90, d: ROOM_D, then: () => setMode('arrive', 1.8) }); }   // you're indoors: he comes in to find you
  setMode('trot', null, { x: 236, d: 150, then: () => setMode('arrive', 1.8) });
}
function bagRustle() {          // the sound of a plastic bag: he comes running
  if (!P.present || P.pack || /packup|departLook|arrive|belly/.test(P.mode)) return;
  if (P.inRoom) { if (/sleep|nap/.test(P.mode)) return setMode('stir', HABITS.stirTime, { back: P.mode, left: Math.max(10, P.until - TT) }); P.onBed = false; return goTo(clamp(ROOMV.cam + 200, 44, roomR().w - 44), ROOM_D, () => setMode('expect', HABITS.expectTime)); }
  if (P.mode === 'inhouse') return wakeThen(() => goTo(200, 104, () => setMode('expect', HABITS.expectTime)));     // the bag! out he comes
  if (/sleep|nap/.test(P.mode)) return setMode('stir', HABITS.stirTime, { back: P.mode, left: Math.max(10, P.until - TT) });
  if (P.hold === 'duck') S.toyPos.duck = { x: clamp(P.x + 30 * P.face, 30, 370), d: P.d };
  if (P.hold === 'bone') S.toyPos.bone = { x: clamp(P.x + 60 * P.face, 30, 370), d: P.d };
  P.hold = null; goTo(200, 104, () => setMode('expect', HABITS.expectTime));
}
function tapParker() {
  if (/packup|departLook|arrive|fetch|pickup|present|bubble|tug|ropewin|twigput/.test(P.mode) || P.hold === 'twig' || P.pack) return;
  if (P.mode === 'gift') return receiveGift();
  if (P.mode === 'sealed') { P.data.poke = TT; SFX.paper(1); if (TT > (P.sealToastAt || 0)) { P.sealToastAt = TT + 8; toastText(T('seal.hint'), 4200); } return; }   // frozen: he only wobbles
  if (P.mode === 'inhouse') {             // one tap: he opens an eye at you. A few quick taps: he comes out to keep you company
    P.wakeTaps = TT - (P.lastTap || -9) < 1.5 ? (P.wakeTaps || 0) + 1 : 1; P.lastTap = TT;
    if (P.wakeTaps >= HABITS.wakeTaps) { P.wakeTaps = 0; return wakeThen(() => { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); }); }
    P.data.peekUntil = TT + 1.6; return;
  }
  if (/^(sleep|nap|stir)$/.test(P.mode)) {
    // a few quick taps wake him up; one tap just makes him stir
    P.wakeTaps = TT - (P.lastTap || -9) < 1.5 ? (P.wakeTaps || 0) + 1 : 1; P.lastTap = TT;
    if (P.wakeTaps >= HABITS.wakeTaps) { P.wakeTaps = 0; P.awakeUntil = TT + HABITS.companyTime; setMode('drowsy', 1.8); const [hx, hy] = parkerCenter(); fx({ type: 'glow', x: hx, y: hy, life: 0.8, r: 70, rgb: '255,240,200' }); return; }
    if (P.mode !== 'stir') setMode('stir', HABITS.stirTime, { back: P.mode, left: Math.max(10, P.until - TT) });
    return;
  }
  const opts = HABITS.reactions.filter(r => r !== P.lastReact), r = opts[Math.floor(Math.random() * opts.length)];
  P.lastReact = r; setMode(r, HABITS.reactionTime[r]); SFX.pop();
  const [hx, hy] = parkerCenter();
  fx({ type: 'glow', x: hx, y: hy - 20, life: 0.6, r: 60, rgb: '255,240,200' });
  if (r !== 'tilt') for (let i = 0; i < 3; i++) fx({ type: 'spr', key: 'fx.heart', x: hx + (i - 1) * 22, y: hy - 40, vx: (i - 1) * 8, vy: -34, delay: i * 0.18, sway: i, life: 1.4, rot: (i - 1) * 0.2 });
}
// which drawing to show (held on twos: the index changes 12 times per second)
function parkerDrawing() {
  const f = Math.floor((TT - P.t0) * 12 + 1e-6), blink = TT > P.blinkAt && TT < P.blinkAt + 2 / 12;
  if (TT > P.blinkAt + 2 / 12) P.blinkAt = TT + rand(HABITS.blinkEvery);
  const open = blink ? 'blink' : 'calm', pk = P.pack ? '|pack' : '';
  let key, sx = P.face, lift = 0;
  switch (P.mode) {
    case 'trot': key = `parker.trot|${(P.data.slow ? Math.floor(f / 2) : f) % 6}${pk}`; break;
    case 'chase': case 'fetch': case 'bubblego': case 'yarnchase': case 'sqchase': key = `parker.trot|${f % 6}`; break;
    case 'headbird': key = `parker.sit|${Math.floor((TT - P.t0) / 2.6) % 3 === 1 ? 'content' : open}|${f % 8 < 4 ? 0.12 : -0.06}|0`; break;   // very still, a sparrow on his head
    case 'catsun': { const b = [0, 1.2, 2.4, 1.2][Math.floor(TT / 0.9) % 4]; key = `parker.lie|sleepy|${b}`; break; }
    case 'goin': key = `parker.trot|${f % 6}`; break;
    case 'inhouse': key = `parker.door|${TT < (P.data.peekUntil || 0) ? (TT - P.data.peekUntil > -0.25 ? 'blink' : 'calm') : 'sleepy'}|${[0, 0.8, 1.6, 0.8][Math.floor(TT / 0.75) % 4]}`; sx = 1; break;
    case 'kitechase': { const h = P.data.hopT0 != null ? clamp((TT - P.data.hopT0) / 0.6) : 1; if (h < 1) { lift = 28 * Math.sin(Math.PI * h); key = 'parker.sit|happy|0|-0.36'; } else key = P.data.run ? `parker.trot|${f % 6}` : `parker.sit|happy|${f % 4 < 2 ? 0.22 : -0.16}|-0.3`; break; }
    case 'twigput': key = (TT - P.t0) < 0.5 ? 'parker.sit|happy|0|0.1|0|twig' : 'parker.sit|happy|0.2|0.05'; break;
    case 'sprinkplay': { const h = P.data.hopT0 != null ? clamp((TT - P.data.hopT0) / 0.55) : 1; if (h < 1) { lift = 24 * Math.sin(Math.PI * h); key = 'parker.sit|happy|0|-0.3'; } else key = `parker.trot|${f % 6}`; break; }
    case 'tug': key = `parker.tug|${f % 4 < 2 ? 0 : 1}`; break;
    case 'ropewin': key = `parker.sit|happy|0|${f % 4 < 2 ? -0.24 : 0.24}|0|rope`; break;      // shaking the rope he won
    case 'yarnbat': key = `parker.bat|${(TT - P.t0) > 0.12 && (TT - P.t0) < 0.4 ? 1 : 0}`; break;
    case 'temari': key = `parker.nosepush|${Math.floor(f / 2) % 6}`; break;
    case 'bubblewait': key = `parker.sit|happy|${f % 6 < 3 ? 0.2 : -0.15}|-0.32`; break;      // wagging, nose up at the bubble
    case 'bubblehop': { const u = clamp((TT - P.t0) / 0.62); lift = 30 * Math.sin(Math.PI * u); key = lift > 6 ? 'parker.sit|happy|0|-0.36' : 'parker.sit|calm|0|-0.24'; break; }
    case 'pickup': key = 'parker.sniff|1'; break;
    case 'present': key = (TT - P.t0) < 0.35 ? 'parker.sit|happy|0|0.1|0|ball' : 'parker.sit|happy|0|0.05'; break;
    case 'waitthrow': key = `parker.sit|${f % 12 < 6 ? 'happy' : open}|${f % 4 < 2 ? 0.26 : -0.2}|-0.08`; break;   // wagging, looking up at you
    case 'pant': key = `parker.lie|pant|${Math.floor(TT * 4) % 2 ? 1.6 : 0}`; break;
    case 'catboop': { const u = TT - P.t0; key = u > 0.7 && u < 2.1 ? 'parker.sniff|1' : `parker.stand|calm`; break; }   // nose to nose
    case 'catbow': key = `parker.bow|pant|${f % 4 < 2 ? 0.25 : -0.2}`; break;
    case 'catside': key = (TT - P.t0) > 3 && (TT - P.t0) < 5 ? 'parker.sit|content|0|0.07' : `parker.sit|${open}|0|0`; break;
    case 'shelter': { const ph = Math.floor((TT - P.t0) / 3) % 3; key = `parker.sit|${open}|0|${ph === 1 ? -0.16 : ph === 2 ? 0.1 : 0}`; break; }   // watching the rain, now and then looking up
    case 'wet': key = `parker.look|${Math.floor(f / 6) % 2}`; break;
    case 'shakeoff': key = `parker.shake|${f % 4 < 2 ? 0 : 1}`; sx = 1; break;
    case 'sunnap': { const b = [0, 1.2, 2.4, 1.2][Math.floor(TT / 0.9) % 4]; key = `parker.lie|sleepy|${b}`; break; }
    case 'sunbelly': key = `parker.belly|${Math.floor(f / 6) % 2}`; break;
    case 'sealed': { key = `parker.stiff|${Math.floor(TT * 6) % 2}`; const pk = TT - (P.data.poke || -9); if (pk < 0.5) lift = 5 * Math.abs(Math.sin(pk * 18)) * (1 - pk / 0.5); break; }   // frozen stiff in new clothes; a tap only wobbles him
    case 'yawn': { const u = TT - P.t0; key = u < 0.35 ? 'parker.sit|sleepy|0|-0.12|-2' : u < 1.45 ? 'parker.sit|yawn|0|-0.26|-6' : 'parker.sit|content|0|0.04|0'; break; }
    case 'stretch': { const u = TT - P.t0; key = u < 1.3 ? 'parker.bow|sleepy|0' : `parker.stretch|${u > 2.2 ? 1 : 0}`; break; }   // front stretch, then a hind leg out behind
    case 'pose': key = `parker.sit|happy|${f % 6 < 3 ? 0.22 : -0.14}|-0.12`; break;   // striking a pose at the end of his little catwalk
    case 'roll': { const ph = Math.floor((TT - P.t0) / 0.3) % 4; key = ph % 2 ? `parker.belly|${Math.floor(f / 2) % 2}` : 'parker.lie|happy|0'; sx = ph === 2 ? -P.face : P.face; lift = ph % 2 ? 3 : 0; break; }   // rolling on the rug: side, back, other side, back
    case 'sill': {                     // up at the window, from behind: how he watches depends on the weather (stage 6)
      const k = P.data.kind, u = TT - P.t0; let wag = 0, look = 0;
      if (k === 'snow') { wag = f % 2 ? 0.3 : -0.3; lift = Math.floor(u / 0.5) % 3 === 0 ? 5 : 0; }      // snow! fast wag, little bounces
      else if (k === 'wind') look = Math.round(Math.sin(u * 1.4) * 4) / 4;                                // following the blown leaves
      else if (k === 'rain') look = [0, -0.5, 0, 0.5][Math.floor(u / 2.4) % 4];                          // still, watching the drops
      else if (k === 'fog') look = [0, 0.6, 0, -0.6][Math.floor(u / 1.6) % 4];                           // where did everything go?
      else if (k !== 'night') wag = f % 6 < 3 ? 0.18 : -0.12;                                            // sun, clouds: a slow happy wag
      key = `parker.sill|${P.data.reach}|${wag}|${look}`; sx = 1; break;
    }
    case 'flat': key = `parker.flat|${Math.floor(TT * 4) % 2}`; break;
    case 'snap': { const u = ((TT - P.t0) / (HABITS.wxTime.snap / 3)) % 1; lift = 18 * Math.max(0, Math.sin(Math.PI * clamp((u - 0.15) / 0.6))); key = lift > 4 ? 'parker.sit|happy|0|-0.34' : 'parker.sit|calm|0|-0.24'; break; }
    case 'turn': key = `parker.stand|calm${pk}`; sx = (f < 1 ? 0.55 : -0.55) * P.face; lift = 8 * Math.sin(Math.PI * clamp((TT - P.t0) / (2 / 12))); break;
    case 'sniff': key = `parker.sniff|${Math.floor(f / 3) % 2}`; break;
    case 'look': key = `parker.look|${Math.floor(f / 6) % 2}`; break;
    case 'lie': key = `parker.lie|${open}|0`; break;
    case 'nap': case 'sleep': { const b = [0, 1.2, 2.4, 1.2][Math.floor(TT / 0.75) % 4]; key = `parker.lie|sleepy|${b}`; break; }
    case 'stir': key = (TT - P.t0) < 0.6 ? 'parker.lie|blink|0' : 'parker.lie|sleepy|1.2'; break;
    case 'wag': key = `parker.sit|happy|${f % 2 ? 0.3 : -0.25}|0`; break;
    case 'tilt': key = f < 2 ? `parker.sit|calm|0|0` : `parker.sit|calm|0|-0.3`; break;
    case 'sigh': { const inhale = (TT - P.t0) < HABITS.sighTime * 0.45; key = P.data.lie ? `parker.lie|content|${inhale ? 2.4 : 0}` : (inhale ? 'parker.sit|content|0|-0.05|-2.5' : 'parker.sit|content|0|0.07|2'); break; }
    case 'belly': key = P.data.ending ? 'parker.belly|0' : `parker.belly|${Math.floor(f / 3) % 2}`; break;
    case 'drowsy': key = (TT - P.t0) < 0.9 ? 'parker.sit|sleepy|0|0.08' : 'parker.sit|blink|0|-0.05'; break;
    case 'gift': key = `parker.sit|happy|${f % 6 < 3 ? 0.2 : -0.12}|0|0|card`; break;
    case 'packup': key = `parker.sit|calm|0|0|0|pack`; break;
    case 'departLook': key = `parker.look|${Math.floor(f / 6) % 2}|pack`; break;
    case 'arrive': key = `parker.sit|happy|${f % 2 ? 0.3 : -0.25}|0|0|pack`; break;
    case 'nudge': key = 'parker.sniff|1'; break;
    case 'watch': key = `parker.stand|calm`; break;
    case 'shake': key = `parker.sit|happy|0|${f % 4 < 2 ? -0.24 : 0.24}|0|duck`; break;
    case 'chew': key = `parker.lie|calm|0|bone|${f % 6 < 3 ? 0.02 : 0.12}`; break;
    case 'eat': case 'snack': key = `parker.sniff|${Math.floor(f / 2) % 2}`; break;
    case 'admire': key = `parker.sit|happy|${f % 6 < 3 ? 0.2 : -0.12}|-0.3`; break;      // looking up at the new door / window
    case 'expect': key = `parker.sit|${open}|${f % 6 < 3 ? 0.18 : -0.12}|0`; break;
    case 'hop': { const u = clamp((TT - P.t0) / 0.6); lift = 16 * Math.sin(Math.PI * u); key = 'parker.sit|happy|0.1|0'; break; }
    default: key = `parker.sit|${open}|0|0`;
  }
  const fit = S.wardrobe && S.wardrobe.on; if (fit && OUTFIT_POSES.test(key)) key += '|@' + fit;           // dressed (js/outfits.js)
  if (P.noseSnowUntil > TT && !/^parker\.(shake|belly)/.test(key)) key += '|sn';
  return { key, sx, lift };
}
function parkerCenter() { if (P.inRoom) return roomParkerCenter(); if (P.mode === 'inhouse') return [DOOR.x, Y(DOOR.d) - 18]; const s = depthScale(P.d), lying = isLying(); return [P.x + (lying ? 20 : 4) * P.face * s, Y(P.d) - (lying ? 34 : 64) * s]; }

// ---------- particles ----------
const FX = [];
function fx(o) { FX.push({ age: 0, delay: 0, vx: 0, vy: 0, rot: 0, ...o }); }
function updateFX(dt) {
  for (const p of FX) {
    if (p.delay > 0) { p.delay -= dt; continue; }
    p.age += dt; p.vy += (p.g || 0) * dt; p.x += (p.vx + (p.sway != null ? Math.sin(p.age * 3 + p.sway) * 14 : 0)) * dt; p.y += p.vy * dt; p.rot += (p.vr || 0) * dt;
    if (p.type === 'fly' && p.age >= p.life && !p.done) { p.done = true; shown += p.value; updateHUD(true); }
  }
  for (let i = FX.length - 1; i >= 0; i--) if (FX[i].age >= FX[i].life) FX.splice(i, 1);
}
function drawFX() {
  for (const p of FX) {
    if (p.delay > 0) continue;
    const u = p.age / p.life;
    if (p.type === 'spr') drawSprite(sprite(p.key), p.x, p.y, { alpha: Math.min(1, (1 - u) * 2.2), rot: p.rot, shA: 0.15, scale: (p.scale || 1) * (p.grow ? lerp(0.6, 1.5, u) : 1) });
    else if (p.type === 'glow') ART.draw('fx.glow', ctx, p.x, p.y, p.r * (0.6 + u * 0.6), p.rgb, 0.8 * (1 - u));
    else if (p.type === 'fly') {
      const e = smooth(u), cx = (p.x0 + p.x1) / 2, cy = Math.min(p.y0, p.y1) - 60;
      const x = (1 - e) * (1 - e) * p.x0 + 2 * (1 - e) * e * cx + e * e * p.x1, y = (1 - e) * (1 - e) * p.y0 + 2 * (1 - e) * e * cy + e * e * p.y1;
      ART.draw('live.spark', ctx, x, y);
    }
  }
}
function sleepZ() {
  if (!P.present || !/sleep|nap|inhouse/.test(P.mode) || (P.mode === 'inhouse' && TT < (P.data.peekUntil || 0))) return;
  const k = Math.floor(TT / 2.2);
  if (k !== P.lastZ) { P.lastZ = k; const [x, y] = parkerCenter(); fx({ type: 'spr', key: 'fx.z', x: x + 30 * P.face, y: y - 26, vx: 6 * P.face, vy: -14, sway: k, life: 2.6, rot: -0.15 }); }
}

// ---------- render ----------
function drawScene() {
  if (ROOMV.on) { drawRoom(); drawTransition(); return; }        // indoors (js/room.js)
  const L = LAY, p = L.p, H = V.H;
  ctx.setTransform(cv.width / SCENE_W, 0, 0, cv.width / SCENE_W, 0, 0);
  const fade = L.old ? clamp((TT - L.fadeT0) / 3) : 1;
  if (L.old && fade >= 1) L.old = null;
  if (L.old) drawLayer(ctx, L.old.sky);
  ctx.save(); ctx.globalAlpha = fade; drawLayer(ctx, L.sky);
  const hz = H - 330;
  const cs = WX.kind === 'wind' ? 5 : 1;
  L.clouds.forEach((cl, i) => { const span = SCENE_W + 200, x = ((i * 157 + TT * cs * (3 + i * 1.5)) % span) - 100; drawLayer(ctx, cl, x, hz * [0.2, 0.42, 0.1][i]); });
  ctx.restore();
  if (HOUSEFX.on) { drawLayer(ctx, HOUSEFX.bare); drawHouseBuild(); }                 // the new house going up, piece by piece
  else if (L.old && L.old.yard !== L.yard) { drawLayer(ctx, L.old.yard); ctx.save(); ctx.globalAlpha = fade; drawLayer(ctx, L.yard); ctx.restore(); }   // the season / snow changes softly
  else drawLayer(ctx, L.yard);
  if (noteOnBed()) ART.draw('fx.glow', ctx, DOOR.x, Y(DOOR.d) - 40, 40, '255,240,196', 0.25 + ((TT % 3.2) < 0.9 ? 0.45 * Math.sin(Math.PI * (TT % 3.2) / 0.9) : 0));   // something waits for you indoors   // something waits for you indoors
  drawNestYard();
  if (WX.hot) ART.draw('live.shade.hot', ctx, SHADE[0] - 6, Y(SHADE[1] - 2));           // cool shade in front of the house on a hot afternoon
  drawPrints();
  drawYarnThread();
  drawRainbowArc();
  drawKiteShadow();
  const mail = S.mail.length > 0;
  if (mail) ART.draw('fx.glow', ctx, MAILBOX.x, Y(MAILBOX.d) - 106, 46, '255,236,170', 0.35 + 0.1 * Math.sin(TT * 2));
  ART.draw('live.mailFlag', ctx, MAILBOX.x, Y(MAILBOX.d), mail);
  // ground things, back to front
  const items = S.field.map(f => ({ d: f.d, f }));
  for (const t of S.toys) if (P.hold !== t && !(t === 'rope' && TUG.on) && !(t === 'kite' && KITE.on)) items.push({ d: S.toyPos[t].d, toy: t });
  if (P.present) items.push({ d: P.d, parker: true });
  for (const g of S.gifts) items.push({ d: g.d, g });
  if (VIS.on && VIS.kind !== 'sparrow') items.push({ d: VIS.d, vis: true });
  if (!HOUSEFX.on) items.push({ d: GIFTBOX.d, box: true });
  const ns = !HOUSEFX.on && noteYardSpot(); if (ns) items.push({ d: ns.d, note: ns });
  if (S.snowman) items.push({ d: S.snowman.d, snowman: true });
  for (const k in S.dishes) if (S.dishes[k]) items.push({ d: S.dishes[k].d, dish: k });
  if (MOVEIN.on && MOVEIN.phase !== 'bring') items.push({ d: MOVEIN.d, mig: true });
  items.sort((a, b) => b.d - a.d);
  const now = Clock.now();
  for (const it of items) {
    if (it.note) { drawNoteAt(ctx, it.note.x, Y(it.note.d), depthScale(it.note.d)); continue; }
    if (it.mig) { drawMoveInGift(); continue; }
    if (it.dish) { const q = S.dishes[it.dish]; drawSprite(sprite('prop.dish|' + it.dish), q.x, Y(q.d), { scale: depthScale(q.d) }); continue; }
    if (it.g) {
      const g = it.g, s = depthScale(g.d), tw = 0.5 + 0.5 * Math.sin(TT * 1.6 + g.id);
      drawSprite(sprite(`gift.${g.kind}`), g.x, Y(g.d), { scale: s });
      if (tw > 0.85) ART.draw('fx.glow', ctx, g.x + 5, Y(g.d) - 18 * s, 20, '255,250,225', (tw - 0.85) * 4);    // a little glint now and then
    } else if (it.vis) {
      const s = depthScale(VIS.d), dr = visitorDrawing();
      drawSprite(sprite(dr.key), VIS.x, Y(VIS.d) - dr.lift, { sx: VIS.face, scale: s });
      if (MOVEIN.on && MOVEIN.phase === 'bring') drawMoveInGift();
    } else if (it.snowman) { drawSnowmanItem();
    } else if (it.box) {
      if (S.giftNew) ART.draw('fx.glow', ctx, GIFTBOX.x, Y(GIFTBOX.d) - 14, 34, '255,236,170', 0.35 + 0.1 * Math.sin(TT * 2));
      drawSprite(sprite('prop.giftbox'), GIFTBOX.x, Y(GIFTBOX.d), { scale: depthScale(GIFTBOX.d) });
    } else if (it.toy) {
      const t = S.toyPos[it.toy], s = depthScale(t.d), k = TOY_K[it.toy] || 0.6;
      if (it.toy === 'ball') {                     // a paper shadow on the grass that shrinks as the ball flies higher
        const hk = 1 / (1 + BALL.z / 40);
        ART.draw('live.shadow.ball', ctx, t.x + 2, Y(t.d) + 1, 13 * s * (0.5 + 0.5 * hk), 4 * s * (0.5 + 0.5 * hk), hk);
        drawSprite(sprite(`item.ball|${k}`), t.x, Y(t.d) - 11 * s - BALL.z, { scale: s, rot: BALL.rot, shA: BALL.z > 2 ? 0 : 0.22 });
      } else drawSprite(sprite(`item.${it.toy}|${k}`), t.x, Y(t.d) - 11 * s, { scale: s, rot: it.toy === 'yarn' ? YARN.rot : it.toy === 'temari' ? TEMARI.rot : 0 });
    } else if (it.f) {
      const f = it.f, s = depthScale(f.d), grow = smooth(clamp((now - f.born) / 1200)), sw = 0.035 * Math.sin(TT * 1.1 + f.id * 1.7);
      if (grow > 0) drawSprite(sprite(`prop.dandelion|${f.kind}`), f.x, Y(f.d), { scale: s * lerp(0.2, 1, grow), alpha: Math.min(1, grow * 3), rot: sw });
    } else {
      const s = depthScale(P.d), dr = parkerDrawing(), lying = isLying();
      if (P.mode === 'inhouse') { if (houseLevel() > 1) drawSprite(sprite(`house.${houseLevel()}.doorOpen`), DOOR.x, Y(DOOR.d), { shA: 0 }); drawSprite(sprite(dr.key), DOOR.x, Y(DOOR.d), { shA: 0 }); continue; }        // only his face in the doorway
      const hk = 1 / (1 + dr.lift / 34);                               // the higher he jumps, the smaller and paler his shadow
      ART.draw('live.shadow.parker', ctx, P.x + (lying ? 14 * P.face : 0) * s, Y(P.d) + 1, (lying ? 70 : 52) * s * Math.max(0.6, Math.abs(dr.sx)) * (0.5 + 0.5 * hk), 6 * s * (0.5 + 0.5 * hk), hk);
      if ((P.prevLift || 0) > 5 && dr.lift < 1) dustPuff(P.x, Y(P.d));
      P.prevLift = dr.lift;
      drawSprite(sprite(dr.key), P.x, Y(P.d) - dr.lift, { sx: dr.sx, scale: s * (P.mode === 'goin' ? 1 - 0.3 * clamp((TT - P.t0) / 0.5) : 1), alpha: P.mode === 'goin' ? 1 - clamp((TT - P.t0) / 0.5) : 1 });
      if (P.mode === 'turn') ART.draw('fx.glow', ctx, P.x, Y(P.d) - 50 * s, 46, '255,240,200', 0.5);
      if (P.hold === 'twig' && !/^(twigput)$/.test(P.mode)) drawSprite(sprite('item.twig|0.55'), P.x + (P.mode === 'sniff' ? 66 : 70) * P.face * s * Math.abs(dr.sx), Y(P.d) - (P.mode === 'sniff' ? 26 : 56) * s - dr.lift, { scale: s, sx: P.face, rot: 0.1 });
      if (P.hold === 'ball' && !/^(sit|present|wag|tilt|sigh)$/.test(P.mode)) drawSprite(sprite('item.ball|0.42'), P.x + (P.mode === 'pickup' ? 66 : 70) * P.face * s * Math.abs(dr.sx), Y(P.d) - (P.mode === 'pickup' ? 26 : 56) * s - dr.lift, { scale: s, rot: BALL.rot });   // the ball in his mouth
      if (P.carrying && P.mode !== 'gift') drawSprite(sprite('item.card|0.5'), P.x + 64 * P.face * s * Math.abs(dr.sx), Y(P.d) - 72 * s - dr.lift, { scale: s, rot: 0.15 * P.face });   // the card in his mouth on the way
      if (P.mode === 'gift') ART.draw('fx.glow', ctx, P.x, Y(P.d) - 70 * s, 70, '255,236,170', 0.25 + 0.08 * Math.sin(TT * 2.5));
      if (/^sun|catsun/.test(P.mode)) ART.draw('fx.glow', ctx, P.x + 14 * P.face * s, Y(P.d) - 30 * s, 84, '255,232,170', 0.3 + 0.05 * Math.sin(TT * 1.3));   // warm in the sun
    }
  }
  drawSprinklerArm();
  drawSprinklerWater();
  drawTugRope();
  drawBubbles();
  if (CHASE.on) ART.draw('live.leafBit', ctx, CHASE.season, CHASE.i, CHASE.x, CHASE.y, CHASE.rot, 1.9);
  drawVisitor();
  if (L.old && L.old.fore !== L.fore) { drawLayer(ctx, L.old.fore); ctx.save(); ctx.globalAlpha = fade; drawLayer(ctx, L.fore); ctx.restore(); }
  else drawLayer(ctx, L.fore);
  ART.draw('live.weather', ctx, WX, H, TT, V.res);
  drawFlyingKite();
  // light: multiply tint + vignette, then screen glow, lamp, motes
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  if (L.old) { ctx.globalAlpha = 1 - fade; drawLayer(ctx, L.old.mul); }
  ctx.globalAlpha = fade; drawLayer(ctx, L.mul);
  ctx.globalCompositeOperation = 'screen'; drawLayer(ctx, L.scr);
  ctx.restore();
  if (p.lamp) ART.draw('fx.glow', ctx, LAMP.x + 14, Y(LAMP.d) - 62, 70, '255,206,130', 0.55 * p.lamp * (1 + 0.04 * Math.sin(TT * 2.3)));
  if (p.fireflies) ART.draw('live.fireflies', ctx, TT, H); else if (p.motes) ART.draw('live.motes', ctx, TT, SCENE_W, H * 0.8, 8, 91, p.motes);
  drawFX();
  drawSay();
  drawTransition();
}

// ---------- input ----------
function toScene(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SCENE_W, (e.clientY - r.top) / r.height * V.H]; }
let press = null;          // a press on Parker: short = tap, held or rubbed = belly rub
function onParker(x, y) { const [px, py] = parkerCenter(), s = depthScale(P.d); return ((x - px) / (70 * s)) ** 2 + ((y - py) / (62 * s)) ** 2 < 1; }
cv.addEventListener('pointerdown', e => {
  const [x, y] = toScene(e);
  if (ROOMV.trans) return;
  if (ROOMV.on) return roomDown(e, x, y);
  if (kiteGrab(x, y, e.pointerId)) { try { cv.setPointerCapture(e.pointerId); } catch (err) { } return; }
  if (tapBubble(x, y)) return;
  // dandelions, gifts, the gift box and the toys: whichever is nearest your finger wins (none hides another)
  const cands = [];
  for (const f of S.field) { const s = depthScale(f.d), dd = Math.hypot(x - f.x, y - (Y(f.d) - 36 * s)); if (dd < 30 && Clock.now() - f.born > 600) cands.push([dd, () => (collect(f), true)]); }
  for (const g of S.gifts) { const dd = Math.hypot(x - g.x, y - (Y(g.d) - 12)); if (dd < 30) cands.push([dd, () => (pickGift(g), true)]); }
  { const nd = noteHitYard(x, y); if (nd != null) cands.push([nd, () => (openNote(), true)]); }          // his note
  { const nt = nestTap(x, y); if (nt) cands.push(nt); }      // the sparrow's nest
  for (const k in S.dishes) { const q = S.dishes[k]; if (!q) continue; const dd = Math.hypot(x - q.x, y - (Y(q.d) - 6)); if (dd < 26) cands.push([dd, () => dishTap(k)]); }   // a snack waiting
  if (!HOUSEFX.on && Math.abs(x - GIFTBOX.x) < 24 && y > Y(GIFTBOX.d) - 38 && y < Y(GIFTBOX.d) + 6) cands.push([Math.hypot(x - GIFTBOX.x, y - (Y(GIFTBOX.d) - 16)), () => { S.giftNew = false; openPanel('gifts'); return true; }]);
  if (pickNearest(toyCands(x, y, e.pointerId, cands))) return;
  if (snowmanTap(x, y)) return;
  if (P.present && onParker(x, y)) { press = { id: e.pointerId, t0: TT, x, y, dist: 0, rub: false }; try { cv.setPointerCapture(e.pointerId); } catch (err) { } return; }
  if (tapVisitor(x, y)) return;
  const mb = Y(MAILBOX.d);
  if (x > MAILBOX.x - 42 && x < MAILBOX.x + 42 && y > mb - 136 && y < mb - 70) return openPanel('mail');
  const hb = Y(HOUSE.d), ht = houseAt().tap;
  if (!HOUSEFX.on && x > ht[0] && x < ht[1] && y > hb - ht[2] && y < hb + ht[3]) return houseLevel() > 1 ? enterRoom() : openPanel('shelf');   // the cabin and the big house: go in
});
cv.addEventListener('pointermove', e => {
  if (ROOMV.on && roomMove(e, ...toScene(e))) return;
  if (FETCH.drag && e.pointerId === FETCH.drag.id) { const [x, y] = toScene(e); return ballFollow(x, y); }
  if (TUG.on && e.pointerId === TUG.id) { const [x, y] = toScene(e); TUG.ax = x; TUG.ay = y; return; }
  if (KITE.drag && e.pointerId === KITE.drag.id) { const [x, y] = toScene(e); return kiteMove(x, y); }
  if (!press || e.pointerId !== press.id) return;
  const [x, y] = toScene(e); press.dist += Math.hypot(x - press.x, y - press.y); press.x = x; press.y = y;
});
cv.addEventListener('pointerup', e => { if (ROOMV.on && roomUp(e, ...toScene(e))) return; if (FETCH.drag && e.pointerId === FETCH.drag.id) return ballThrow(); if (TUG.on && e.pointerId === TUG.id) return ropeRelease(); if (KITE.drag && e.pointerId === KITE.drag.id) return kiteUp(); if (!press || e.pointerId !== press.id) return; press.rub ? endBelly() : tapParker(); press = null; });
cv.addEventListener('pointercancel', () => { ROOMV.drag = null; if (DECO.held) { const H = DECO.held; DECO.held = null; H.fromTray ? decorRemove(H.rec) : Object.assign(H.rec, H.from); } DECO.press = null; if (FETCH.drag) { FETCH.drag = null; } KITE.drag = null; if (TUG.on) ropeRelease(); if (press && press.rub) endBelly(); press = null; });
function checkRub() {
  if (!press || press.rub || /sleep|nap|stir|packup|departLook|arrive|gift|inhouse|goin/.test(P.mode) || P.pack) return;
  if (TT - press.t0 > HABITS.bellyRub.hold || press.dist > HABITS.bellyRub.rubDistance) {
    press.rub = true; setMode('belly', null, { nextHeart: TT + 0.3 });
    const [hx, hy] = parkerCenter(); fx({ type: 'glow', x: hx, y: hy, life: 0.6, r: 60, rgb: '255,240,200' });
  }
}
function endBelly() { if (P.mode === 'belly') setMode('belly', HABITS.bellyRub.endTime, { ending: true }); }
// small things that happen during a mode: hearts while his belly is rubbed, the breath cloud of a sigh
function parkerExtras() {
  if (P.mode === 'belly' && !P.data.ending && TT > P.data.nextHeart) {
    P.data.nextHeart = TT + 0.7; const [hx, hy] = parkerCenter();
    fx({ type: 'spr', key: 'fx.heart', x: hx + (Math.random() - 0.5) * 50, y: hy - 30, vy: -30, sway: Math.random() * TAU, life: 1.3 });
  }
  if (P.mode === 'sigh' && !P.data.puffed && TT - P.t0 > HABITS.sighTime * 0.48) {
    P.data.puffed = true; SFX.sigh(); const s = depthScale(P.d), lie = P.data.lie;
    fx({ type: 'spr', key: 'fx.puff', x: P.x + (lie ? 62 : 44) * P.face * s, y: Y(P.d) - (lie ? 28 : 70) * s, vx: 16 * P.face, vy: -6, grow: true, life: 1.6 });
  }
}

// ---------- HUD ----------
function hudTarget() { const a = document.getElementById('coinIcon').getBoundingClientRect(), r = cv.getBoundingClientRect(); return [(a.left + a.width / 2 - r.left) / r.width * SCENE_W, (a.top + a.height / 2 - r.top) / r.height * V.H]; }
function updateHUD(bump) {
  const el = document.getElementById('coinCount'); el.textContent = shown;
  if (bump) { const pill = document.getElementById('coins'); pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
}
function drawCoinIcon() {
  const c = document.getElementById('coinIcon'), dpr = window.devicePixelRatio || 1, s = 26;
  c.width = s * dpr; c.height = s * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(s / 2 - 1, s / 2 + 36 * 0.95); x.scale(0.95, 0.95);
  ART.paint('ui.coin', x);
}
function applyLang() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : 'en'; document.title = T_('title');
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = T_(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', T_(el.dataset.i18nAria)));
}
const T_ = k => window.T(k);
document.getElementById('langBtn').addEventListener('click', () => { LANG = LANG === 'zh' ? 'en' : 'zh'; storeLang(LANG); applyLang(); if (UI.panel) renderPanel(); });
let toastTimer = 0;
function showToast(k, ms = 0) { const t = document.getElementById('toast'); t.dataset.i18n = k; t.textContent = T_(k); t.classList.remove('hidden'); clearTimeout(toastTimer); if (ms) toastTimer = setTimeout(hideToast, ms); }
function toastText(text, ms) { const t = document.getElementById('toast'); delete t.dataset.i18n; t.textContent = text; t.classList.remove('hidden'); clearTimeout(toastTimer); if (ms) toastTimer = setTimeout(hideToast, ms); }
function hideToast() { document.getElementById('toast').classList.add('hidden'); }

// ---------- boot ----------
function boot() {
  LANG = loadLang(); applyLang();
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => SFX.unlock(), true);   // iPhone only unlocks sound on touchend / click
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {           // offline play (not available inside the preview frame)
    const hadOld = !!navigator.serviceWorker.controller; let reloading = false;
    navigator.serviceWorker.register('sw.js').then(reg => addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { }); })).catch(() => { });
    // a new version finished downloading: reload once so the player sees it (not on the very first visit)
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadOld && !reloading) { reloading = true; writeSave(S); location.reload(); } });
  }
  buildTextures(512);
  buildBar();
  const now = Clock.now();
  S = loadSave();
  if (!S) { S = defaultSave(now); for (let i = 0; i < START_DANDELIONS; i++) spawnDandelion(now + 400 + i * 350); S.nextSpawnAt = now + SPAWN_INTERVAL; writeSave(S); }
  if (debugOn()) { try { Clock.offset = +localStorage.getItem(CLOCK_KEY) || 0; } catch (e) { } loadWxForce(); }
  applyHouse(houseLevel());
  tidyField();
  const lastSeen = S.lastSeen || now;
  tickSpawns();
  advanceWorld(Clock.now());                 // whatever happened while the game was closed
  const waiting = offlineVisits(lastSeen, Clock.now());
  notesTick(Clock.now());
  P.present = !S.trip;
  shown = S.dandelions; updateHUD(false); drawCoinIcon();
  if (!S.seenHint) setTimeout(() => { if (!S.seenHint) showToast('hint.tap'); }, 2500);
  else if (waiting) setTimeout(() => showToast('toast.giftsWaiting', 4000), 1800);
  palNewsOnOpen(waiting ? 6500 : 1800);
  TOD = currentTod(); WX = weatherNow(); SFX.weather(WX); layout();
  buildDebug(); wireDebugTaps();
  const pose = DEV.get('pose');
  if (pose) { if (pose === 'sleep') { P.x = BED[0]; P.d = BED[1]; P.face = 1; } setMode(pose, 9999); }
  else if (P.present && sleepTime()) { if (WX.kind === 'rain') { P.x = DOOR.x; P.d = DOOR.d; P.face = 1; setMode('inhouse', rand(HABITS.duration.sleep)); } else { P.x = BED[0]; P.d = BED[1]; P.face = 1; setMode('sleep', rand(HABITS.duration.sleep)); } }
  let t0 = performance.now(), last = t0, saveAt = 0, todAt = 0, rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 200); });
  addEventListener('visibilitychange', () => { if (document.hidden) writeSave(S); else tickSpawns(); });
  addEventListener('pagehide', () => writeSave(S));
  const loop = ts => {
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts; TT += dt;
    Clock.tick(dt);
    if (TT > todAt) { todAt = TT + 1; worldTick(); wxCheck(); }
    if (TT > saveAt) { saveAt = TT + 15; writeSave(S); }
    roomTick(); checkRub(); updateParker(dt); if (PV.mode) drawPaperView(); updateBall(dt); updateVisitor(dt); updateBubbles(dt); updateYarn(dt); updateKite(dt); updateSprinkler(dt); updateChase(dt); updateWeather(dt, WX, V.H, TT); parkerExtras(); catPlayTick(); sayTick(); noteTick(); homeTick(); sealTick(); sleepZ(); updateFX(dt); drawScene();
    if (!window.READY) window.READY = true;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  // warm up the common drawings while idle so the first walk doesn't hitch
  const warm = ['parker.trot|0', 'parker.trot|1', 'parker.trot|2', 'parker.trot|3', 'parker.trot|4', 'parker.trot|5', 'parker.stand|calm', 'parker.sit|calm|0|0', 'parker.sit|blink|0|0', 'parker.sniff|0', 'parker.sniff|1', 'prop.dandelion|yellow', 'prop.dandelion|puff'];
  const idle = window.requestIdleCallback || (f => setTimeout(f, 60));
  const step = () => { const k = warm.shift(); if (k) { sprite(k); idle(step); } };
  idle(step);
}
// test hook (screenshots): advance the simulation deterministically
window.__advance = secs => { for (let i = 0; i < secs * 30; i++) { TT += 1 / 30; roomTick(); checkRub(); updateParker(1 / 30); updateBall(1 / 30); updateVisitor(1 / 30); updateBubbles(1 / 30); updateYarn(1 / 30); updateKite(1 / 30); updateSprinkler(1 / 30); updateChase(1 / 30); updateWeather(1 / 30, WX, V.H, TT); parkerExtras(); catPlayTick(); sayTick(); homeTick(); updateFX(1 / 30); } drawScene(); };
// time of day or weather changed: rebuild the backdrop (it cross-fades), switch the weather sounds
function wxCheck() {
  snowmanTick();
  const tod = currentTod(), wx = weatherNow();
  if (tod === TOD && wx.key === WX.key) return;
  if (wx.look !== WX.look) PRINTS.length = 0;
  TOD = tod; WX = wx; buildStatic(tod); SFX.weather(wx);
}
// ---------- world events (trips, mail) ----------
function worldTick() {
  tickSpawns();
  for (const e of advanceWorld(Clock.now())) {
    const live = Clock.now() - e.at < 2500 * Clock.speed;
    if (e.type === 'leave') { if (live && P.present) startDeparture(); else P.present = false; showToast('toast.left', 3500); }
    if (e.type === 'card') { showToast('toast.mail', 4000); SFX.mail(); fx({ type: 'glow', x: MAILBOX.x, y: Y(MAILBOX.d) - 106, life: 1.2, r: 60, rgb: '255,236,170' }); }
    if (e.type === 'home') {
      if (live) startArrival(); else { P.present = true; P.pack = false; P.x = 236; P.d = 150; P.face = -1; setMode('sit', 5); if (ROOMV.on) putInRoom(roomR().door.x + 90); }
      showToast(e.souvenir ? 'toast.souvenir' : 'toast.home', 4500);
      if (ROOMV.on) { decorEnsure(); if (DECO.on) renderTray(); }          // indoors: the new souvenir sets itself out
      if (e.souvenir) fx({ type: 'glow', x: HOUSE.x + 60, y: Y(HOUSE.d) - 50, life: 2, r: 90, rgb: '255,236,170' });
    }
  }
  visitTick();
  festGiftTick();
  if (notesTick(Clock.now())) noteHint();      // a note from him, once or twice a week (while you're playing: you're told straight away)
  if (window.debugRefresh) debugRefresh();
}
// ---------- festival cards handed over in person ----------
function festGiftTick() {
  const f = S.festPending; if (!f || S.trip || !P.present || P.inRoom || (typeof UI !== 'undefined' && UI.panel)) return;
  if (P.mode === 'gift' || (P.carrying && /trot|turn/.test(P.mode))) return;
  if (/^(sleep|nap|stir|inhouse|goin)$/.test(P.mode)) { if (!P.giftHinted) { P.giftHinted = true; showToast('toast.giftLater', 4500); } return; }   // he'll give it when he's up
  if (P.pack || !/^(sit|lie|look|sniff|trot|sigh|eat|expect|watch|wag|tilt|hop|drowsy|shelter|flat|sunnap|waitthrow|pant)$/.test(P.mode)) return;
  if (P.hold === 'duck') S.toyPos.duck = { x: clamp(P.x + 30 * P.face, 30, 370), d: P.d };
  if (P.hold === 'bone') S.toyPos.bone = { x: clamp(P.x + 60 * P.face, 30, 370), d: P.d };
  P.hold = null; P.carrying = true;
  goTo(200, 160, () => { setMode('gift', null); showToast('toast.gift', 6000); });
}
function receiveGift() {
  const f = S.festPending; if (!f) return;
  addFestCard(f.id, f.year); S.festPending = null; P.carrying = false; P.giftHinted = false; writeSave(S);
  SFX.mail(); const [hx, hy] = parkerCenter(); fx({ type: 'glow', x: hx, y: hy - 20, life: 0.8, r: 80, rgb: '255,236,170' });
  for (let i = 0; i < 3; i++) fx({ type: 'spr', key: 'fx.heart', x: hx + (i - 1) * 22, y: hy - 40, vx: (i - 1) * 8, vy: -34, delay: i * 0.18, sway: i, life: 1.4 });
  setMode('sigh', HABITS.sighTime, { lie: false }); showToast('toast.giftGot', 3000);
  UI.tab = 'fests'; openPanel('album'); UI.view = festCard(f.id); UI.viewYear = f.year; renderPanel();
}
// ---------- 2. the bubble machine: tap it, 5–8 bubbles drift up; he jumps to bite them, you can pop them too ----------
const BUBBLES = [];
function blowBubbles() {
  const m = S.toyPos.bubbles, n = 5 + Math.floor(Math.random() * 4); SFX.blow();
  for (let i = 0; i < n; i++) BUBBLES.push({ x: m.x + 6, d: m.d + (Math.random() - 0.5) * 30, z: 28, vx: (Math.random() - 0.35) * 44, vz: 9 + Math.random() * 9, r: 9 + Math.random() * 6, ph: Math.random() * TAU, born: TT + i * 0.16, life: 8 + Math.random() * 5 });
  fx({ type: 'glow', x: m.x + 6, y: Y(m.d) - 30, life: 0.5, r: 26, rgb: '230,245,255' });
  if (P.present && !P.pack && !/packup|departLook|arrive|gift|fetch|pickup|present/.test(P.mode)) wakeThen(() => bubbleNext());
}
TOY_TAP.bubbles = blowBubbles; TOY_START.bubbles = blowBubbles;
function bubblePos(b) { return [b.x + Math.sin((TT - b.born) * 1.4 + b.ph) * 6, Y(b.d) - b.z]; }
function popBubble(b, byHim) {
  const i = BUBBLES.indexOf(b); if (i < 0) return; BUBBLES.splice(i, 1);
  const [x, y] = bubblePos(b); SFX.bubblePop();
  const cols = ['#bfe3f7', '#f7cfe0', '#fff1b8', '#cdeccd'];
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; fx({ type: 'spr', key: `fx.confetti|${cols[k % 4]}`, x: x + Math.cos(a) * b.r * 0.6, y: y + Math.sin(a) * b.r * 0.6, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46 - 10, g: 60, life: 0.6, rot: a, vr: 5 }); }
  if (byHim) fx({ type: 'glow', x, y, life: 0.4, r: 22, rgb: '230,245,255' });
}
function updateBubbles(dt) {
  for (let i = BUBBLES.length - 1; i >= 0; i--) {
    const b = BUBBLES[i]; if (TT < b.born) continue;
    b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= 1 - 0.3 * dt; b.vz = Math.max(4, b.vz - 1.2 * dt);
    if (TT - b.born > b.life || b.z > V.H - 40 || b.x < -20 || b.x > SCENE_W + 20) popBubble(b, false);
  }
}
function bubbleNext() {                  // pick the lowest bubble he can reach and go jump under it
  const ok = BUBBLES.filter(b => TT >= b.born && b.z < 185);
  if (!ok.length) { if (/^bubble/.test(P.mode)) setMode('wag', HABITS.reactionTime.wag); return; }
  const b = ok.reduce((a, c) => c.z < a.z ? c : a);
  setMode('bubblego', null, { b });
}
// where to stand for a bubble: just behind it on the side he's facing (he only turns round once it's clearly behind him)
function bubbleSpot(b) {
  const side = Math.abs(b.x - P.x) > 14 ? Math.sign(b.x - P.x) : P.face, tx = clamp(b.x - 30 * side, 20, 380), dx = tx - P.x, dd = clamp(b.d, 100, 224) - P.d;
  return { side, dx, dd, L: Math.hypot(dx, dd) };
}
function bubbleUpdate(dt) {
  const b = P.data.b; if (!BUBBLES.includes(b)) return bubbleNext();
  const { side, dx, dd, L } = bubbleSpot(b); P.face = side;
  if (L < 8) return setMode('bubblewait', null, { b });           // underneath it: sit and look up
  const step = Math.min(L, 96 * dt); if (L > 0.01) { P.x += dx / L * step; P.d += dd / L * step; }
}
// sitting under a bubble that's still too low: stay sat (shuffling along under it) until it's in reach, then jump.
// Only if it drifts well away does he get up and trot again — no flicking between sitting and standing.
function bubbleWaitUpdate(dt) {
  const b = P.data.b; if (!BUBBLES.includes(b)) return bubbleNext();
  const { side, dx, dd, L } = bubbleSpot(b);
  if (L > 34) return setMode('bubblego', null, { b });
  if (side !== P.face) P.face = side;
  const step = Math.min(L, 30 * dt); if (L > 0.5) { P.x += dx / L * step; P.d += dd / L * step; }
  if (b.z > 118 * depthScale(P.d) - 40 && L < 14) setMode('bubblehop', 0.62, { b, popped: false });
}
function bubbleHopTick() {
  const u = (TT - P.t0) / 0.62, b = P.data.b;
  if (!P.data.popped && u > 0.45 && BUBBLES.includes(b)) {
    const s = depthScale(P.d), mx = P.x + 36 * P.face * s, my = Y(P.d) - 118 * s - 30, [bx, by] = bubblePos(b);
    P.data.popped = true;                // one try per jump; now and then he just misses (so there are some left for you)
    if (Math.hypot(bx - mx, by - my) < 64 && Math.random() < HABITS.bubbleCatch) popBubble(b, true);
  }
}
function drawBubbles() {
  for (const b of BUBBLES) {
    if (TT < b.born) continue;
    const [x, y] = bubblePos(b), w = 1 + 0.06 * Math.sin((TT - b.born) * 5 + b.ph), age = (TT - b.born) / b.life, a = age > 0.85 ? (1 - age) / 0.15 : Math.min(1, (TT - b.born) * 4);
    ART.draw('live.bubble', ctx, x, y, b.r, w, a);
  }
}
function tapBubble(x, y) { for (const b of BUBBLES) { if (TT < b.born) continue; const [bx, by] = bubblePos(b); if (Math.hypot(x - bx, y - by) < b.r + 10) { popBubble(b, false); return true; } } return false; }
// ---------- 3. toys from friends: Simit's ball of yarn, Kinako's temari ball ----------
// yarn: he pats it with a paw, it rolls off unwinding a thread behind it, he chases it and pats it again
const YARN = { vx: 0, vd: 0, rot: 0, trail: [], rewind: 0 };
function yarnGo(n) {
  const t = S.toyPos.yarn, side = Math.sign(t.x - P.x) || P.face;
  goTo(clamp(t.x - 46 * side, 30, 370), clamp(t.d, 100, 224), () => faceThen(side, () => setMode('yarnbat', 0.55, { n, hit: false })));
}
function yarnBatTick() {
  if (P.data.hit || TT - P.t0 < 0.25) return;
  P.data.hit = true; const t = S.toyPos.yarn, sp = rand([110, 160]), a = (Math.random() - 0.5) * 0.8;
  let dir = P.face; if ((dir > 0 && t.x > 300) || (dir < 0 && t.x < 100)) dir = -dir;      // never straight into the fence
  YARN.vx = Math.cos(a) * sp * dir; YARN.vd = Math.sin(a) * sp * 0.7; YARN.rewind = 0;
  if (!YARN.trail.length) YARN.trail.push([t.x, t.d]);
  SFX.pat(); fx({ type: 'glow', x: t.x, y: Y(t.d) - 10, life: 0.4, r: 22, rgb: '255,230,220' });
}
function yarnAfter() {
  const n = P.data.n + 1;
  if (n < HABITS.yarnRounds) setMode('yarnchase', null, { n }); else { YARN.rewind = TT + 2; setMode('watch', 1.6, { next: () => setMode('sigh', HABITS.sighTime, { lie: false }) }); }
}
function yarnChase(dt) {                // trotting after the rolling ball of yarn
  const t = S.toyPos.yarn, side = Math.sign(t.x - P.x) || P.face, tx = t.x - 46 * side, dx = tx - P.x, dd = clamp(t.d, 100, 224) - P.d, L = Math.hypot(dx, dd);
  if (Math.abs(t.x - P.x) > 8) P.face = side;
  if (L < 6 && Math.hypot(YARN.vx, YARN.vd) < 20) return setMode('yarnbat', 0.55, { n: P.data.n, hit: false });
  const step = Math.min(L, 100 * dt); if (L > 0.01) { P.x += dx / L * step; P.d += dd / L * step; }
}
function updateYarn(dt) {
  const t = S.toyPos.yarn; if (!t) return;
  const v = Math.hypot(YARN.vx, YARN.vd);
  if (v > 1) {
    const k = Math.max(0, v - 130 * dt) / v; YARN.vx *= k; YARN.vd *= k;
    t.x += YARN.vx * dt; t.d += YARN.vd * dt; YARN.rot += YARN.vx * dt / 8;
    if (t.x < 30 || t.x > 370) { YARN.vx *= -0.5; t.x = clamp(t.x, 30, 370); }
    if (t.d < 96 || t.d > 226) { YARN.vd *= -0.5; t.d = clamp(t.d, 96, 226); }
    const last = YARN.trail[YARN.trail.length - 1]; if (!last || Math.hypot(t.x - last[0], t.d - last[1]) > 5) YARN.trail.push([t.x, t.d]);
  } else { YARN.vx = YARN.vd = 0; }
  if (YARN.rewind && TT > YARN.rewind && YARN.trail.length) { YARN.trail.splice(0, Math.max(1, Math.floor(YARN.trail.length * 2 * dt))); }   // the thread winds back up
}
function drawYarnThread() {
  const T = YARN.trail, t = S.toyPos.yarn; if (T.length < 1 || !t) return;
  ART.draw('live.yarnThread', ctx, [...T.map(([x, d], i) => [x, Y(d) - 1 + Math.sin(i * 1.3) * 1.2]), [t.x, Y(t.d) - 2]]);
}
// temari: he nudges it along with his nose, round the yard
function temariGo() {
  const t = S.toyPos.temari, side = Math.sign(t.x - P.x) || P.face;
  goTo(clamp(t.x - 58 * side, 30, 370), clamp(t.d, 100, 224), () => faceThen(side, () => { SFX.jingle(); setMode('temari', rand(HABITS.temariTime), { to: null, bell: TT + 2.5 }); }));
}
function temariUpdate(dt) {
  const t = S.toyPos.temari, s = depthScale(P.d);
  if (!P.data.to || Math.hypot(P.data.to[0] - P.x, P.data.to[1] - P.d) < 10) { const [x, d] = randomSpot(); P.data.to = [clamp(x, 70, 330), d]; }
  const [tx, td] = P.data.to, dx = tx - P.x, dd = td - P.d, L = Math.hypot(dx, dd), step = Math.min(L, 38 * dt);
  if (Math.abs(dx) > 6 && Math.sign(dx) !== P.face) { P.face = Math.sign(dx); }
  if (L > 0.01) { P.x += dx / L * step; P.d += dd / L * step; }
  const nx = P.x + 58 * P.face * s, nd = P.d; TEMARI.rot += (nx - t.x) / 9; t.x = clamp(nx, 30, 370); t.d = clamp(nd, 96, 226);
  if (TT > P.data.bell) { P.data.bell = TT + rand([2, 3.5]); SFX.jingle(); }     // the bell inside jingles as it rolls
  if (WX.look === 'snow' && (P.walked = (P.walked || 0) + step) > HABITS.printEvery) leavePrint();
}
const TEMARI = { rot: 0 };
// the note that comes with a friend's toy
function noteTick() {
  const n = S.toyNote; if (!n || SAY.on || S.homeSay || !P.present || (typeof UI !== 'undefined' && UI.panel) || /^(sleep|nap|stir|packup|departLook)$/.test(P.mode) || document.getElementById('toyNote')) return;
  const box = document.createElement('div'); box.id = 'toyNote'; box.className = 'toy-note';
  box.append(itemIcon(n.toy, 64), el('p', 'toy-note-text', T('note.' + n.friend)), el('p', 'toy-note-hint', T('note.tap')));
  box.onclick = () => { box.remove(); S.toyNote = null; writeSave(S); const t = S.toyPos[n.toy]; fx({ type: 'glow', x: t.x, y: Y(t.d) - 12, life: 1.6, r: 50, rgb: '255,236,170' }); P.want = n.toy; };
  document.getElementById('game').append(box); SFX.mail();
}
// ---------- 4. tug of war: press one end of the rope and pull; he bites the other end and pulls back. He always wins. ----------
const TUG = { on: false }, TUG_LEN = 66;
function ropeEnds() { const t = S.toyPos.rope, s = depthScale(t.d) * TOY_K.rope; return [[t.x - 24 * s, Y(t.d) - 10 * s], [t.x + 24 * s, Y(t.d) - 10 * s]]; }
function ropeGrab(x, y, id) {
  if (!S.toys.includes('rope') || P.hold === 'rope' || TUG.on || !P.present || P.pack || /packup|departLook|arrive|gift|fetch|pickup|present/.test(P.mode)) return false;
  const [a, b] = ropeEnds(); if (Math.min(Math.hypot(x - a[0], y - a[1]), Math.hypot(x - b[0], y - b[1]), Math.hypot(x - (a[0] + b[0]) / 2, y - a[1])) > 30) return false;
  const mine = Math.hypot(x - a[0], y - a[1]) < Math.hypot(x - b[0], y - b[1]) ? 0 : 1, other = mine ? a : b;
  Object.assign(TUG, { on: true, id, ax: x, ay: y, bx: other[0], by: other[1], growlAt: TT + 0.6 });
  const side = Math.sign(x - other[0]) || 1, t = S.toyPos.rope;
  if (P.hold && P.hold !== 'ball') dropHeld();
  wakeThen(() => goTo(clamp(other[0] - 56 * side * depthScale(t.d), 20, 380), clamp(t.d, 100, 224), () => faceThen(side, () => { if (TUG.on) { TUG.x0 = P.x; setMode('tug', null); SFX.growl(); } else ropePickUp(); }), { speed: 100 }));
  return true;
}
function ropeMouth() { const s = depthScale(P.d); return [P.x + 66 * P.face * s, Y(P.d) - 62 * s]; }
function tugUpdate(dt) {                 // braced and pulling back; a strong pull drags him a little, then he wins it back
  const [mx, my] = ropeMouth(), dist = Math.hypot(TUG.ax - mx, TUG.ay - my), tension = clamp((dist - TUG_LEN) / 70), away = -P.face;
  const want = TUG.x0 + away * (tension > 0.7 ? -14 : 22) * (tension > 0.7 ? tension : 1);
  P.x += clamp(want - P.x, -30 * dt, 30 * dt); P.x = clamp(P.x, 20, 380);
  if (Math.sign(TUG.ax - P.x) !== P.face && Math.abs(TUG.ax - P.x) > 30) P.face = -P.face;
  if (TT > TUG.growlAt) { TUG.growlAt = TT + rand([1, 1.8]); SFX.growl(); }
}
function ropeRelease() {
  TUG.on = false;
  if (P.mode === 'tug') { P.hold = 'rope'; SFX.pop(); setMode('ropewin', HABITS.ropeShake); const [mx, my] = ropeMouth(); fx({ type: 'glow', x: mx, y: my, life: 0.6, r: 40, rgb: '255,236,170' }); for (let i = 0; i < 2; i++) fx({ type: 'spr', key: 'fx.heart', x: mx + (i - 0.5) * 20, y: my - 40, vy: -30, delay: i * 0.2, sway: i, life: 1.3 }); }
}
function ropePickUp() { P.hold = 'rope'; setMode('ropewin', HABITS.ropeShake); }
function ropeDrop() { S.toyPos.rope = { x: clamp(P.x + 40 * P.face, 30, 370), d: clamp(P.d - 4, 96, 226) }; P.hold = null; writeSave(S); setMode('sigh', HABITS.sighTime, { lie: false }); }
function drawTugRope() {
  if (!TUG.on) return;
  const tugging = P.mode === 'tug', [bx, by] = tugging ? ropeMouth() : [TUG.bx, TUG.by];
  ART.draw('live.tugRope', ctx, TUG.ax, TUG.ay, bx, by, TUG_LEN, tugging, TT);
}
// ---------- 5. the kite (windy days only): tap it to fly it, drag it around the sky; he chases its shadow below ----------
const KITE = { on: false, tail: [] };
function kiteSky() { return [40, Y(330)]; }               // how high / low it can fly (screen y)
function kiteLaunch() {
  if (!toyWeatherOk('kite')) { showToast('ui.toy.wait.wind', 2200); return; }
  if (KITE.on) return;
  const t = S.toyPos.kite, s = depthScale(t.d), [top, low] = kiteSky();
  Object.assign(KITE, { on: true, x: t.x, y: Y(t.d) - 14 * s, tx: clamp(t.x - 60, 60, 340), ty: lerp(top, low, 0.35), vx: 0, vy: 0, rot: 0, landing: false, idleAt: TT, drag: null, flapAt: TT + 1 });
  KITE.tail = [...Array(7)].map((_, i) => [KITE.x, KITE.y + 6 * i]);
  SFX.flutter();
  if (P.present && !P.pack && !/packup|departLook|arrive|gift/.test(P.mode)) wakeThen(() => setMode('kitechase', null, { hopAt: TT + 1.2 }));
}
TOY_TAP.kite = kiteLaunch; TOY_START.kite = kiteLaunch;
function kiteGrab(x, y, id) {
  if (!KITE.on || KITE.landing || Math.hypot(x - KITE.x, y - KITE.y) > 42) return false;
  KITE.drag = { id, x0: x, y0: y, moved: 0 }; return true;
}
function kiteMove(x, y) { const [top, low] = kiteSky(), D = KITE.drag; D.moved += Math.hypot(x - D.x0, y - D.y0); D.x0 = x; D.y0 = y; KITE.tx = clamp(x, 36, SCENE_W - 36); KITE.ty = clamp(y, top, low); KITE.idleAt = TT; }
function kiteUp() { const D = KITE.drag; KITE.drag = null; if (D && D.moved < 8) kiteLand(); }    // a tap without dragging reels it in
function kiteLand() { if (!KITE.on) return; const t = S.toyPos.kite; KITE.landing = true; KITE.tx = t.x; KITE.ty = Y(t.d) - 14 * depthScale(t.d); }
function updateKite(dt) {
  if (!KITE.on) return;
  if (!KITE.landing && (!toyWeatherOk('kite') || TT - KITE.idleAt > 90)) kiteLand();         // the wind dropped, or nobody's flown it for a while
  const sway = KITE.landing ? 0 : 14 * Math.sin(TT * 1.3) + 6 * Math.sin(TT * 3.1), bob = KITE.landing ? 0 : 8 * Math.sin(TT * 1.7);
  const ax = (KITE.tx + sway - KITE.x) * 4 - KITE.vx * 2.6, ay = (KITE.ty + bob - KITE.y) * 4 - KITE.vy * 2.6;
  KITE.vx += ax * dt; KITE.vy += ay * dt; KITE.x += KITE.vx * dt; KITE.y += KITE.vy * dt;
  KITE.rot = clamp(KITE.vx / 160, -0.5, 0.5) + 0.06 * Math.sin(TT * 2.3);
  // the tail: each little bow follows the one before it, pushed by the wind
  let prev = [KITE.x - Math.sin(KITE.rot) * 36, KITE.y + Math.cos(KITE.rot) * 36];
  for (let i = 0; i < KITE.tail.length; i++) {
    const p = KITE.tail[i]; p[0] += (-26 + 10 * Math.sin(TT * 4 + i)) * dt; p[1] += 30 * dt;
    const dx = p[0] - prev[0], dy = p[1] - prev[1], L = Math.hypot(dx, dy) || 1; p[0] = prev[0] + dx / L * 9; p[1] = prev[1] + dy / L * 9; prev = p;
  }
  if (!KITE.landing && TT > KITE.flapAt) { KITE.flapAt = TT + rand([1.6, 3]); SFX.flutter(0.5); }
  if (KITE.landing && Math.hypot(KITE.x - KITE.tx, KITE.y - KITE.ty) < 4) { KITE.on = false; if (P.mode === 'kitechase') setMode('wag', HABITS.reactionTime.wag); }
}
function kiteShadow() { const [top, low] = kiteSky(), u = clamp((low - KITE.y) / (low - top)); return [clamp(KITE.x + 18, 40, 360), lerp(112, 200, u), 1 - u * 0.45]; }   // the higher, the farther back and fainter
function kiteChase(dt) {
  if (!KITE.on || KITE.landing) return setMode('wag', HABITS.reactionTime.wag);
  const [sx, sd] = kiteShadow(), dx = sx - P.x, dd = clamp(sd, 100, 224) - P.d, L = Math.hypot(dx, dd);
  if (Math.abs(dx) > 16) P.face = Math.sign(dx);                       // only turn round once the shadow is clearly behind him
  // run when the shadow has got away, sit (shuffling along under it) once he's caught up: no flicking between the two
  if (P.data.run ? L < 6 : L > 26) P.data.run = !P.data.run;
  const step = Math.min(L, (P.data.run ? 104 : 26) * dt); if (L > 0.5) { P.x += dx / L * step; P.d += dd / L * step; }
  if (!P.data.run && L < 30 && TT > P.data.hopAt) { P.data.hopAt = TT + rand([1.2, 2.2]); P.data.hopT0 = TT; }   // a jump up at it
  if (WX.look === 'snow' && (P.walked = (P.walked || 0) + step) > HABITS.printEvery) leavePrint();
}
function drawKiteShadow() {
  if (!KITE.on || KITE.landing) return;
  const [x, d, a] = kiteShadow(), s = depthScale(d);
  ART.draw('live.shadow.kite', ctx, x, Y(d), s, KITE.rot, a);
}
function drawFlyingKite() {
  if (!KITE.on) return;
  ART.draw('live.kiteString', ctx, SCENE_W / 2 + 30, V.H + 10, KITE.x, KITE.y);     // the string, held by you below the screen
  const cols = ART.KITE_BOWS;
  KITE.tail.forEach((p, i) => { const s = sprite(`prop.kitebow|${cols[i % 3]}`); drawSprite(s, p[0], p[1], { rot: Math.sin(TT * 5 + i) * 0.5, shA: 0.12, scale: 1.3 }); });
  drawSprite(sprite('prop.kite'), KITE.x, KITE.y, { rot: KITE.rot, scale: 1.45 });
}
// ---------- 6. the snowman (free): a snow pile appears when there's snow on the ground. Three taps: base, head, his twig arms ----------
const SNOWMAN_SPOT = { x: 300, d: 176 }, MELT_MS = 2 * 3600000, SNOWPOP = { t0: -9 };
function snowmanTick() {                 // appear with the snow, melt slowly without it (game-clock time, so it melts while closed too)
  const now = Clock.now(), snowy = WX.look === 'snow', m = S.snowman;
  if (snowy && (!m || m.twig)) { S.snowman = { stage: 0, x: SNOWMAN_SPOT.x, d: SNOWMAN_SPOT.d, meltFrom: null, melt: 0 }; writeSave(S); return; }
  if (!m || m.twig) return;
  if (snowy) { if (m.meltFrom) { m.meltFrom = null; writeSave(S); } return; }
  if (!m.meltFrom) { m.meltFrom = now - (m.melt || 0) * MELT_MS; writeSave(S); }
  m.melt = clamp((now - m.meltFrom) / MELT_MS);
  if (m.melt >= 1) { S.snowman = m.stage === 3 ? { twig: true, x: m.x, d: m.d } : null; writeSave(S); }
}
function snowmanTap(x, y) {
  const m = S.snowman; if (!m || m.twig || m.meltFrom || m.stage >= 3) return false;
  const s = depthScale(m.d), h = m.stage === 0 ? 28 : m.stage === 1 ? 64 : 110;
  if (Math.abs(x - m.x) > 40 * s || y < Y(m.d) - h * s || y > Y(m.d) + 8) return false;
  if (m.stage === 2) {                   // the arms need Parker: he fetches a twig from under the bushes
    if (!P.present) { showToast('snowman.wait', 2500); return true; }
    if (P.hold === 'twig' || /^twig/.test(P.mode)) return true;
    if (P.hold && P.hold !== 'twig') dropHeld();
    wakeThen(() => goTo(222, 226, () => setMode('sniff', 1.2, { next: () => { P.hold = 'twig'; SFX.pop(); const side = Math.sign(m.x - P.x) || 1; goTo(clamp(m.x - 62 * side, 30, 370), m.d - 2, () => faceThen(side, () => setMode('twigput', 0.9))); } })));
    return true;
  }
  m.stage++; writeSave(S); SNOWPOP.t0 = TT; SFX.crunch();
  dustPuff(m.x, Y(m.d), 8);
  return true;
}
function twigPut() {
  const m = S.snowman; P.hold = null; if (m && !m.twig) { m.stage = 3; writeSave(S); SNOWPOP.t0 = TT; SFX.crunch(); }
  const [hx, hy] = parkerCenter(); fx({ type: 'glow', x: m ? m.x : hx, y: m ? Y(m.d) - 50 : hy, life: 0.8, r: 50, rgb: '255,250,235' });
  for (let i = 0; i < 2; i++) fx({ type: 'spr', key: 'fx.heart', x: hx + (i - 0.5) * 24, y: hy - 40, vy: -30, delay: i * 0.2, sway: i, life: 1.3 });
  setMode('wag', HABITS.reactionTime.wag);
}
function drawSnowmanItem() {
  const m = S.snowman, s = depthScale(m.d);
  if (m.twig) return drawSprite(sprite('item.twig|0.8'), m.x + 6, Y(m.d) - 3, { scale: s, rot: 0.12 });
  const u = clamp((TT - SNOWPOP.t0) / 0.5), pop = u < 1 ? [0.5, 0.8, 1.08, 0.97, 1, 1][Math.floor(u * 6)] : 1;   // rolls in on twos
  drawSprite(sprite(`prop.snowman|${m.stage}|${Math.round((m.melt || 0) * 10)}`), m.x, Y(m.d), { scale: s * pop });
}
// ---------- 7. the sprinkler (sunny days, not in winter): tap it on; paper-strip water arcs, he jumps about in it ----------
const SPRINK = { on: false, drops: [], rainbow: null };
function sprinklerTap() {
  if (!toyWeatherOk('sprinkler')) { showToast('ui.toy.wait.sun', 2200); return; }
  if (SPRINK.on) return sprinklerOff();
  Object.assign(SPRINK, { on: true, t0: TT, until: TT + HABITS.sprinklerTime, rainbowAt: TT + rand([3, 6]) }); SFX.spray(true);
  if (P.present && !P.pack && !/packup|departLook|arrive|gift/.test(P.mode)) { if (P.hold && P.hold !== 'ball') dropHeld(); wakeThen(() => sprinkPlay()); }
}
TOY_TAP.sprinkler = sprinklerTap; TOY_START.sprinkler = sprinklerTap;
function sprinklerOff() { SPRINK.on = false; SFX.spray(false); if (P.mode === 'sprinkplay') sprinkOut(); }
function sprinkPlay() { setMode('sprinkplay', rand(HABITS.sprinkPlay), { to: null, hopAt: TT + 0.6 }); }
function sprinkOut() {                   // out of the water, a good shake, and back in if it's still on
  const t = S.toyPos.sprinkler, side = P.x < t.x ? -1 : 1;
  goTo(clamp(t.x + side * 110, 40, 360), clamp(P.d + (Math.random() - 0.5) * 30, 100, 224), () => {
    setMode('shakeoff', HABITS.wxTime.shakeOff, { then: () => { P.rounds = (P.rounds || 0) + 1; if (SPRINK.on && P.rounds < 3) sprinkPlay(); else { P.rounds = 0; setMode('sigh', HABITS.sighTime, { lie: false }); } } });
    SFX.shake(); const [hx, hy] = parkerCenter();
    for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 9); fx({ type: 'spr', key: 'fx.drop', x: hx, y: hy - 10, vx: Math.cos(a) * 90, vy: Math.sin(a) * 70, g: 220, life: 0.7, rot: a + Math.PI / 2 }); }
  }, { speed: 100 });
}
function sprinkUpdate(dt) {              // dashing in and out of the spray, jumping when he's in it
  if (!SPRINK.on) return sprinkOut();
  const t = S.toyPos.sprinkler;
  if (!P.data.to || Math.hypot(P.data.to[0] - P.x, P.data.to[1] - P.d) < 6) { const a = Math.random() * TAU, r = rand([28, 70]); P.data.to = [clamp(t.x + Math.cos(a) * r * 1.4, 40, 360), clamp(t.d + Math.sin(a) * r * 0.6, 100, 224)]; }
  const [tx, td] = P.data.to, dx = tx - P.x, dd = td - P.d, L = Math.hypot(dx, dd), step = Math.min(L, 92 * dt);
  if (Math.abs(dx) > 6) P.face = Math.sign(dx);
  if (L > 0.01) { P.x += dx / L * step; P.d += dd / L * step; }
  const inside = Math.hypot((P.x - t.x) / 1.4, (P.d - t.d) / 0.6) < 70;
  if (inside) { P.wet = true; if (TT > P.data.hopAt) { P.data.hopAt = TT + rand([0.9, 1.6]); P.data.hopT0 = TT; } if (TT > (P.dripAt || 0)) { P.dripAt = TT + 0.2; const [hx, hy] = parkerCenter(); fx({ type: 'spr', key: 'fx.drop', x: hx + (Math.random() - 0.5) * 50, y: hy + 6, vy: 30, g: 200, life: 0.45 }); } }
  if (TT > P.until) sprinkOut();
}
function updateSprinkler(dt) {
  if (SPRINK.on && (TT > SPRINK.until || !toyWeatherOk('sprinkler'))) sprinklerOff();
  const D = SPRINK.drops, t = S.toyPos.sprinkler;
  if (SPRINK.on && t) {                  // two arms turning, each throwing an arc of water strips
    const a0 = (TT - SPRINK.t0) * 2.4;
    SPRINK.acc = (SPRINK.acc || 0) + dt * 76;                 // a steady stream: ~38 strips a second from each arm
    while (SPRINK.acc >= 1 && D.length < 120) { SPRINK.acc--; SPRINK.arm = !SPRINK.arm; const a = a0 + (SPRINK.arm ? Math.PI : 0) + (Math.random() - 0.5) * 0.2, sp = rand([105, 130]); D.push({ x: t.x, d: t.d, z: 20, vx: Math.cos(a) * sp, vd: Math.sin(a) * sp * 0.45, vz: rand([125, 150]), age: 0 }); }
    if (TT > SPRINK.rainbowAt) { SPRINK.rainbowAt = TT + rand([7, 12]); if (Math.random() < 0.6) SPRINK.rainbow = { t0: TT, x: clamp(t.x + rand([-30, 30]), 70, 330), d: Math.min(t.d + 40, 230) }; }
  }
  for (let i = D.length - 1; i >= 0; i--) { const p = D[i]; p.age += dt; p.vz -= 290 * dt; p.x += p.vx * dt; p.d += p.vd * dt; p.z += p.vz * dt; if (p.z <= 0) D.splice(i, 1); }
  if (SPRINK.rainbow && TT - SPRINK.rainbow.t0 > 3.5) SPRINK.rainbow = null;
}
function drawSprinklerWater() {
  const D = SPRINK.drops; if (!D.length) return;
  ART.draw('live.sprinklerWater', ctx, D.map(p => { const vy = -p.vz + p.vd * -0.4, L = Math.hypot(p.vx, vy) || 1, l = 7; return [p.x, Y(p.d) - p.z, p.vx / L * l, vy / L * l, p.age < 0.35]; }));
}
function drawSprinklerArm() {            // the yellow arm turns while it's on
  if (!SPRINK.on) return; const t = S.toyPos.sprinkler, s = depthScale(t.d) * TOY_K.sprinkler;
  ART.draw('live.sprinklerArm', ctx, t.x, Y(t.d) - 11 * s - 12 * s, s, (TT - SPRINK.t0) * 2.4);
}
function drawRainbowArc() {
  const R = SPRINK.rainbow; if (!R) return; const u = (TT - R.t0) / 3.5, a = u < 0.2 ? u / 0.2 : u > 0.75 ? (1 - u) / 0.25 : 1;
  ART.draw('live.rainbow', ctx, R.x, Y(R.d), a);
}
// ---------- home from a trip: one short line in a little paper speech bubble above his head ----------
const SAY = { on: false };
function sayKey(h) {
  const pre = h.friend ? `say.fr.${h.friend}.` : `say.${h.dest}.`, ks = [1, 2, 3].map(i => pre + i).filter(k => STRINGS.zh[k]);
  return ks.length ? ks[Math.floor(Math.random() * ks.length)] : null;
}
function sayTick() {
  const h = S.homeSay;
  if (!h || SAY.on || !P.present || P.inRoom || (typeof UI !== 'undefined' && UI.panel)) return;
  if (!/^(arrive|sit|sigh|look|sniff|wag|tilt|hop|lie|shelter|expect)$/.test(P.mode)) return;   // not while he's asleep or busy
  const key = sayKey(h); S.homeSay = null; writeSave(S);
  if (key) Object.assign(SAY, { on: true, key, t0: TT, until: TT + 4 + T_(key).length * (LANG === 'zh' ? 0.12 : 0.04), img: null, lang: null });
}
function drawSay() {
  if (!SAY.on) return;
  if (TT > SAY.until + 0.35 || !P.present) { SAY.on = false; return; }
  if (!SAY.img || SAY.lang !== LANG) { SAY.img = ART.paint('ui.sayBubble', T_(SAY.key), LANG, V.res); SAY.lang = LANG; }
  const B = SAY.img, s = depthScale(P.d), lying = isLying(), dr = parkerDrawing();
  const [ox, oy] = lying ? [46, 74] : /^(trot|look|sniff|stand|watch|turn|chase|wet)$/.test(P.mode) ? [40, 124] : [20, 132];
  const tx = P.x + ox * P.face * s, ty = Y(P.d) - oy * s - dr.lift + 1.5 * Math.sin(TT * 2);
  const bx = clamp(tx - B.w / 2, 6, SCENE_W - B.w - 6), by = ty - 10 - B.h;
  const u = TT - SAY.t0, pop = [0.55, 0.85, 1.06, 1][Math.min(3, Math.floor(u * 12))];   // pops in on twos
  const a = TT > SAY.until ? clamp(1 - (TT - SAY.until) / 0.35) : 1;
  ART.draw('live.say', ctx, B, tx, ty, bx, by, P.face, pop, a);
}
// ---------- small visitors: the sparrow, the neighbour's cat, the squirrel (stage 4) ----------
// One at a time. Mostly while he's away; nobody at night or in heavy rain. Some leave a gift where they were.
const VIS = { on: false, next: 25 };
const GIFTBOX = { x: 168, d: 249 };
const VIS_SPEED = { cat: 34, squirrel: 70 };
function birdPerches(near) {
  const h = houseAt(), [a, b] = h.perches[0];
  const ps = [[a + Math.random() * (b - a), Y(296) - 34, null], [MAILBOX.x - 6, Y(MAILBOX.d) - 128, null], ...[0, 1].map(() => { const d = 100 + Math.random() * 110; return [60 + Math.random() * 280, Y(d), d]; })];
  if (h.ridgePerch && !HOUSEFX.on) ps.push([...houseRidgePoint(h.level, 0.2 + Math.random() * 0.6), null]);     // the bigger houses' roof ridge
  if (near) for (const sd of [-1, 1, Math.random() < 0.5 ? -1 : 1]) { const d = clamp(near.d + rand([-6, 6]), 100, 220), x = clamp(near.x + sd * rand([56, 84]), 40, 360); ps.push([x, Y(d), d]); }   // familiar: on the grass near him
  return ps;
}
function giftSpot(x0, d0) {             // a free spot on the lawn (near x0/d0 if given)
  for (let i = 0; i < 40; i++) {
    const x = x0 != null ? clamp(x0 + (Math.random() - 0.5) * (20 + i * 4), 30, 370) : 40 + Math.random() * 320, d = d0 != null ? clamp(d0 + (Math.random() - 0.5) * (10 + i * 2), 100, 220) : 100 + Math.random() * 120;
    if (spotFree(x, d) && S.gifts.every(g => Math.hypot(g.x - x, (g.d - d) * 1.6) > 30) && Math.hypot(x - GIFTBOX.x, d - GIFTBOX.d) > 30) return [x, d];
  }
  return [x0 != null ? clamp(x0, 30, 370) : 200, d0 != null ? clamp(d0, 100, 220) : 160];
}
function visitTick() {
  if (VIS.on || TT < VIS.next || HOUSEFX.on) return;
  const now = Clock.now();
  VIS.next = TT + rand(P.present ? VISIT.homeEvery : VISIT.awayEvery) * (WX.kind === 'rain' ? VISIT.rainSlow : 1);
  if (visitorsSleep(now) || WX.heavy || (P.present && /packup|departLook|arrive|gift/.test(P.mode))) return;
  const mk = moveInPick(); mk ? startMoveIn(mk) : startVisit(pickVisitor(now));     // a good friend at the big house: it comes to move in
}
// he is home, out in the yard and not busy: a good friend may come and play
function parkerFree() { return P.present && !P.inRoom && !P.pack && !P.hold && !P.carrying && /^(sit|lie|look|sniff|sigh|wag|tilt|expect|shelter|watch)$/.test(P.mode); }
function ballStill() { return S.toys.includes('ball') && P.hold !== 'ball' && !FETCH.drag && BALL.z === 0 && Math.hypot(BALL.vx, BALL.vd) < 5 && !/fetch|pickup|present|waitthrow|nudge/.test(P.mode); }
// the top of his head while he sits (where a friendly sparrow perches)
function headPoint() { const s = depthScale(P.d); return [P.x + HEAD_TOP[0] * P.face * s, Y(P.d) - HEAD_TOP[1] * s]; }
const HEAD_TOP = [8, 114];
function startVisit(kind, forceGift) {
  const now = Clock.now(); S.visits[kind] = (S.visits[kind] || 0) + 1;
  const lv = palLv(kind), dish = dishFor(kind, now), out = P.present && !P.inRoom;
  const gift = forceGift || (canGift(now) && Math.random() < VISIT.giftChance) ? rollGift(kind, now) : null;
  const from = Math.random() < 0.5 ? -40 : SCENE_W + 40, stay = rand(VISIT.stay[kind]) * (lv >= 1 ? PALS.stayUp : 1) * (dish ? PALS.eatStay : 1);
  const extra = { lv, dish: dish ? kind : null, ate: false, eatAt: Infinity, taps: 0, hopAt: -9, head: false, steal: null, hold: 0, td: null, movein: false }, lives = palLives(kind);
  if (kind === 'sparrow') {
    let tx, ty, d;
    if (dish) { tx = clamp(dish.x + (Math.random() < 0.5 ? -20 : 20), 30, 370); d = dish.d; ty = Y(d); }           // down by the seeds
    else if (lv >= 3 && parkerFree() && Math.random() < PALS.play.sparrow) { extra.head = true; [tx, ty] = headPoint(); d = null; setMode('headbird', stay + 6); }   // on his head
    else { const ps = birdPerches(lv >= 2 && out ? P : null); [tx, ty, d] = ps[Math.floor(Math.random() * ps.length)]; }
    const [x0, y0] = lives ? nestAt() : [from, ty - 160];            // one that lives here flies out of its nest
    Object.assign(VIS, { on: true, kind, phase: 'in', x0, y0, tx, ty, x: x0, y: y0, d, t0: TT, face: Math.sign(tx - x0) || 1, stay, pose: 0, poseAt: 0, gift, ...extra });
    SFX.chirp();
  } else {
    let tx = 70 + Math.random() * 260, td = 110 + Math.random() * 100;
    if (dish) { const sd = Math.sign(dish.x - from) || 1; tx = clamp(dish.x - (kind === 'cat' ? 30 : 24) * sd, 30, 370); td = clamp(dish.d - 1, 100, 224); }
    else if (kind === 'squirrel' && lv >= 3 && parkerFree() && ballStill() && Math.random() < PALS.play.squirrel) { const bp = S.toyPos.ball; extra.steal = 'go'; tx = clamp(bp.x - 22 * (Math.sign(bp.x - from) || 1), 30, 370); td = clamp(bp.d, 100, 224); }   // after his ball!
    else if (lv >= 2 && out && Math.random() < 0.7) { const sd = Math.random() < 0.5 ? -1 : 1; tx = clamp(P.x + sd * rand([78, 104]), 40, 360); if (Math.abs(tx - P.x) < 70) tx = clamp(P.x - sd * 90, 40, 360); td = clamp(P.d + rand([-8, 8]), 104, 220); }   // comes to sit near him
    else if (P.present && Math.abs(tx - P.x) < 90) tx = clamp(P.x + (tx < P.x ? -110 : 110), 50, 350);
    if (lives) { Object.assign(VIS, { on: true, kind, phase: 'in', x: DOOR.x, d: DOOR.d - 6, tx, t0: TT, face: Math.sign(tx - DOOR.x) || 1, stay, pose: 'sit', poseAt: 0, gift, ...extra, td }); SFX.door(true); }   // one that lives here comes out of the door
    else Object.assign(VIS, { on: true, kind, phase: 'in', x: from, d: td, tx, t0: TT, face: Math.sign(tx - from), stay, pose: 'sit', poseAt: 0, gift, ...extra });
    if (kind === 'squirrel') SFX.chitter();
  }
  writeSave(S);
  // he notices, and sits watching it
  if (!VIS.head && P.present && !P.inRoom && /^(sit|lie|look|sniff)$/.test(P.mode)) faceThen(Math.sign(VIS.tx - P.x) || P.face, () => setMode('sit', rand([5, 9])));
}
// it has arrived where it was going
function visitorArrive() {
  VIS.phase = 'stay'; VIS.until = TT + VIS.stay; if (VIS.td != null) { VIS.d = VIS.td; VIS.td = null; }
  if (VIS.movein) return moveInArrive();
  if (VIS.dish && !VIS.ate) { VIS.eatAt = TT + rand([2.6, 4]); VIS.face = Math.sign(S.dishes[VIS.dish] ? S.dishes[VIS.dish].x - VIS.x : VIS.face) || 1; }
  if (VIS.kind === 'sparrow') return;
  if (!VIS.dish) { VIS.face = Math.random() < 0.5 ? 1 : -1; if (P.present && !P.inRoom) VIS.face = Math.sign(P.x - VIS.x) || 1; }
  if (VIS.steal === 'go') return stealStart();
  if (VIS.kind === 'cat') {
    if (VIS.lv >= 1 && !VIS.dish) { VIS.pose = 'blink'; VIS.poseAt = TT + 1.6; fx({ type: 'spr', key: 'fx.heart', x: VIS.x, y: Y(VIS.d) - 96 * depthScale(VIS.d), vy: -22, sway: 1, life: 1.2, scale: 0.55 }); }   // a slow blink for you
    if (!VIS.dish) catHello();
  }
}
function visitorLeave() {
  if (!VIS.on || VIS.phase === 'out') return;
  if (VIS.gift) {                         // the gift stays where it was
    const [x, d] = VIS.kind === 'sparrow' ? giftSpot(VIS.x, VIS.d != null ? VIS.d : 120 + Math.random() * 80) : giftSpot(VIS.x + 14 * VIS.face, VIS.d - 4);
    dropGift(VIS.gift, x, d, Clock.now()); VIS.gift = null; writeSave(S);
    fx({ type: 'glow', x, y: Y(d) - 10, life: 0.9, r: 30, rgb: '255,240,200' });
  }
  if (VIS.head) { VIS.head = false; if (P.mode === 'headbird') { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); } }
  const home = palLives(VIS.kind);         // one that lives here goes home: back to its nest, or in at the door
  if (VIS.kind === 'sparrow') { const [nx, ny] = home ? nestAt() : [VIS.x + VIS.face * 260, VIS.y - 220]; if (home) VIS.face = Math.sign(nx - VIS.x) || 1; Object.assign(VIS, { phase: 'out', x0: VIS.x, y0: VIS.y, tx: nx, ty: ny, t0: TT }); }
  else if (home) { VIS.face = Math.sign(DOOR.x - VIS.x) || -1; Object.assign(VIS, { phase: 'out', tx: DOOR.x, td: DOOR.d - 6, t0: TT }); }
  else { VIS.face = VIS.x < 200 ? -1 : 1; Object.assign(VIS, { phase: 'out', tx: VIS.face < 0 ? -60 : SCENE_W + 60, td: null, t0: TT }); }
}
// a friendly sparrow doesn't fly off when he comes over: it just hops to another perch
function sparrowMove() {
  const ps = birdPerches().filter(q => Math.abs(q[0] - P.x) > 90), [tx, ty, d] = ps.length ? ps[Math.floor(Math.random() * ps.length)] : [VIS.x, VIS.y - 60, null];
  Object.assign(VIS, { phase: 'in', x0: VIS.x, y0: VIS.y, tx, ty, d, t0: TT, face: Math.sign(tx - VIS.x) || VIS.face, stay: Math.max(3, VIS.until - TT) }); SFX.chirp();
}
// it eats the snack you put out: the friendship grows a step
function visitorEat() {
  const k = VIS.dish, q = S.dishes[k]; VIS.ate = true; VIS.dish = null; if (!q) return;
  palEat(k, Clock.now()); SFX.pop();
  fx({ type: 'glow', x: q.x, y: Y(q.d) - 6, life: 0.8, r: 34, rgb: '255,240,200' });
  for (let i = 0; i < 2; i++) fx({ type: 'spr', key: 'fx.heart', x: VIS.x + (i ? 10 : -8), y: (VIS.kind === 'sparrow' ? VIS.y - 26 : Y(VIS.d) - (VIS.kind === 'cat' ? 90 : 48) * depthScale(VIS.d)) - i * 8, vy: -24, sway: 1, life: 1.3 + i * 0.3, scale: 0.6 });
  const up = palLevelUp(k);
  if (up) setTimeout(() => palAnnounce(k, up), 900);
  else if (k === 'squirrel' && palLives('squirrel')) { squirrelStash(); toastText(capFirst(T_('home.stash').replace('{who}', palWho(k))), 3200); }
  else toastText(capFirst(T_('pal.ate').replace('{who}', palWho(k, true)).replace('{what}', T_('item.' + PALS.snack[k] + '.a'))), 3200);
}
function updateVisitor(dt) {
  if (!VIS.on) return;
  if (VIS.head && VIS.phase !== 'out') { if (P.mode !== 'headbird' || !P.present || P.inRoom) { VIS.head = false; visitorLeave(); } else [VIS.tx, VIS.ty] = headPoint(); }
  const eating = VIS.dish && VIS.phase === 'stay' && !VIS.ate;
  const near = VIS.kind !== 'cat' && !VIS.head && P.present && !P.inRoom && Math.abs(P.x - VIS.x) < 64 && (VIS.d == null || Math.abs(P.d - VIS.d) < 40) && /trot|chase/.test(P.mode) && P.mode !== 'sqchase';   // the cat doesn't mind him
  if (near && VIS.phase === 'stay') {     // he came over to say hello: off they go (friends stay, or just move along)
    const calm = VIS.kind === 'squirrel' ? VIS.lv >= 2 || (eating && VIS.lv >= 1) : eating && VIS.lv >= 1;
    if (calm) { } else if (VIS.kind === 'sparrow' && VIS.lv >= 1) sparrowMove(); else visitorLeave();
  }
  if (eating && TT > VIS.eatAt) visitorEat();
  if (VIS.kind === 'sparrow') {
    const u = clamp((TT - VIS.t0) / 1.6), e = smooth(u);
    if (VIS.phase === 'in') { VIS.x = lerp(VIS.x0, VIS.tx, e); VIS.y = lerp(VIS.y0, VIS.ty, e) - Math.sin(Math.PI * u) * 30; if (u >= 1) visitorArrive(); }
    else if (VIS.phase === 'stay') {
      if (VIS.head) { VIS.x = VIS.tx; VIS.y = VIS.ty; }
      if (TT > VIS.poseAt) { VIS.pose = Math.random() < (eating ? 0.7 : 0.45) ? 1 : 0; VIS.poseAt = TT + rand(eating ? [0.25, 0.6] : [0.4, 1.2]); if (Math.random() < (VIS.head ? 0.1 : 0.25) && !eating) VIS.face *= -1; }
      if (TT > VIS.until) visitorLeave();
    }
    else { VIS.x = lerp(VIS.x0, VIS.tx, e); VIS.y = lerp(VIS.y0, VIS.ty, e); if (u >= 1) VIS.on = false; }
    return;
  }
  if (VIS.phase === 'run') return stealRun(dt);
  if (VIS.phase === 'stay') {
    if (VIS.hold > TT) { if (TT > VIS.until) VIS.until = TT + 1; return; }      // busy saying hello to Parker
    if (eating) { VIS.pose = VIS.kind === 'cat' ? 'eat' : 'nibble'; return; }
    if (TT > VIS.poseAt) {
      VIS.poseAt = TT + rand([1.2, 3]);
      VIS.pose = VIS.kind === 'cat' ? (Math.random() < 0.3 ? 'blink' : 'sit') : (Math.random() < 0.5 ? 'nibble' : 'sit');
      if (VIS.kind === 'squirrel' && Math.random() < 0.2) VIS.face *= -1;
    }
    if (TT > VIS.until) visitorLeave();
    return;
  }
  const dx = VIS.tx - VIS.x, step = VIS_SPEED[VIS.kind] * dt * (VIS.phase === 'out' ? 1.4 : 1);
  if (VIS.td != null) VIS.d += clamp(VIS.td - VIS.d, -step * 0.8, step * 0.8);     // to and from the door it walks across the lawn too
  if (Math.abs(dx) <= step && (VIS.td == null || Math.abs(VIS.td - VIS.d) < 2)) {
    VIS.x = VIS.tx;
    if (VIS.phase === 'in') visitorArrive();
    else VIS.on = false;
  } else if (Math.abs(dx) > step) VIS.x += Math.sign(dx) * step;
}
// ---- a squirrel who is his good friend steals his ball, and the two of them chase round the yard ----
function stealStart() {
  if (!ballStill() || Math.hypot(S.toyPos.ball.x - VIS.x, S.toyPos.ball.d - VIS.d) > 60) { VIS.steal = null; return; }
  VIS.steal = 'run'; VIS.phase = 'run'; VIS.runEnd = TT + rand([9, 13]); SFX.chitter(); stealNext();
  if (parkerFree() || /^(trot)$/.test(P.mode)) wakeThen(() => { setMode('sqchase', null); SFX.pop(); });
}
function stealNext() {
  let best = null, bd = -1;
  for (let i = 0; i < 12; i++) { const x = 50 + Math.random() * 300, d = 104 + Math.random() * 112, dd = Math.hypot(x - P.x, (d - P.d) * 1.6) + Math.random() * 40; if (Math.abs(x - VIS.x) > 70 && dd > bd) { bd = dd; best = [x, d]; } }
  [VIS.tx, VIS.td] = best || [200, 160];
}
function stealRun(dt) {
  const dx = VIS.tx - VIS.x, dd = VIS.td - VIS.d, L = Math.hypot(dx, dd), step = 118 * dt;
  const caught = P.mode === 'sqchase' && Math.hypot(P.x - VIS.x, (P.d - VIS.d) * 1.6) < 40;
  if (L <= step || caught) { if (L <= step) { VIS.x = VIS.tx; VIS.d = VIS.td; if (TT > VIS.runEnd) return stealEnd(); } stealNext(); if (caught) SFX.chitter(); }
  else { VIS.x += dx / L * step; VIS.d += dd / L * step; if (Math.abs(dx) > 1) VIS.face = Math.sign(dx); }
  const bp = S.toyPos.ball; bp.x = clamp(VIS.x + 18 * VIS.face, ...BALL_X); bp.d = clamp(VIS.d + 1, ...BALL_D);   // rolling it along in front
  BALL.vx = BALL.vd = BALL.vz = BALL.z = 0; BALL.rot += step / 8 * VIS.face;
}
function stealEnd() {
  VIS.steal = null; VIS.phase = 'stay'; writeSave(S); visitorLeave();
  if (P.mode === 'sqchase') { const bp = S.toyPos.ball, side = Math.sign(bp.x - P.x) || 1; goTo(clamp(bp.x - 40 * side, 40, 360), clamp(bp.d, 100, 224), () => faceThen(side, () => { setMode('wag', HABITS.reactionTime.wag); SFX.pop(); })); }
}
function sqChase(dt) {
  if (!VIS.on || VIS.steal !== 'run') return setMode('sit', 2);
  const dir = Math.sign(VIS.x - P.x) || P.face, tx = clamp(VIS.x - 46 * dir, 30, 370), td = clamp(VIS.d, 100, 224), dx = tx - P.x, dd = td - P.d, L = Math.hypot(dx, dd), step = Math.min(L, 98 * dt);
  if (L > 1) { P.x += dx / L * step; P.d += dd / L * step; }
  if (Math.abs(VIS.x - P.x) > 8) P.face = dir;
}
// the level-up moment: a heart for everyone, and a word about it
function palAnnounce(k, lv) {
  toastText(capFirst(T_('pal.up' + lv).replace('{who}', palWho(k, true))), 5200);
  if (lv === 3) SFX.gift(true);
  const [x, y] = VIS.on && VIS.kind === k ? [VIS.x, VIS.kind === 'sparrow' ? VIS.y - 30 : Y(VIS.d) - 70 * depthScale(VIS.d)] : [200, V.H * 0.45];
  fx({ type: 'glow', x, y, life: 1, r: 60, rgb: '255,236,200' });
  for (let i = 0; i < 3; i++) fx({ type: 'spr', key: 'fx.heart', x: x + (i - 1) * 14, y: y - i * 6, vy: -26, sway: 1, life: 1.4 + i * 0.2, scale: 0.75 });
}
const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
// a dish of snacks in the yard (from the backpack)
function palNewsOnOpen(at) {
  const msgs = [...new Set(PARKER_ATE)].map(k => () => parkerAteToast(k));
  PARKER_ATE.length = 0;
  msgs.push(...[...new Set(OFFLINE_ATE)].map(k => () => toastText(capFirst(T_('pal.ateAway').replace('{who}', palWho(k, true)).replace('{what}', T_('item.' + PALS.snack[k] + '.a'))), 4200)));
  for (const k of PALS.order) { const up = palLevelUp(k); if (up) msgs.push(() => palAnnounce(k, up)); }
  OFFLINE_ATE.length = 0;
  if (S.notes && S.notes.waiting) msgs.push(noteHint);                       // a note from him is waiting somewhere: go and find it
  msgs.forEach((m, i) => setTimeout(m, at + i * 4800));
}
// Parker and the snacks: fish and nuts put out while he was away are fair game if he gets home before the visitor
// does (he never touches the bird seed, nor a snack you put out while he's home).
function snackToSneak() { return ['cat', 'squirrel'].find(k => S.dishes[k] && S.dishes[k].away && !(VIS.on && VIS.dish === k)) || null; }
function sneakSnack(k) {
  const q = S.dishes[k], side = Math.sign(q.x - P.x) || 1;
  goTo(clamp(q.x - 34 * side, 30, 370), clamp(q.d, 100, 224), () => faceThen(side, () => S.dishes[k] ? setMode('snack', 2.6, { k }) : setMode('sniff', 1.5)));
}
function snackDone() {
  const k = P.data.k, q = S.dishes[k];
  if (q) { S.dishes[k] = null; writeSave(S); fx({ type: 'glow', x: q.x, y: Y(q.d) - 6, life: 0.7, r: 30, rgb: '255,240,200' }); parkerAteToast(k); }
  setMode('sigh', HABITS.sighTime, { lie: false });
}
function parkerAteToast(k) { toastText(capFirst(T_('pal.parkerAte').replace('{what}', T_('item.' + PALS.snack[k] + '.a'))), 3600); }
function putDish(id) {
  const k = ITEM[id].pal;
  if (S.dishes[k]) { toastText(capFirst(T_('dish.already').replace('{what}', T_('item.' + id + '.a'))), 2600); return false; }
  if (!(S.inv[id] > 0)) return false;
  const [x0, d0] = DISH_SPOTS[k], [x, d] = giftSpot(x0, d0);
  S.inv[id]--; S.dishes[k] = { x: Math.round(x), d: Math.round(d), at: Clock.now(), away: !P.present || !!S.trip }; writeSave(S); tidyField();
  SFX.pop(); fx({ type: 'glow', x, y: Y(d) - 6, life: 0.9, r: 34, rgb: '255,240,200' });
  toastText(capFirst(T_('dish.put').replace('{what}', T_('item.' + id + '.a')).replace('{who}', palWho(k))), 3600);
  return true;
}
function dishTap(k) {
  const now = Clock.now(), what = T_('item.' + PALS.snack[k] + '.a');
  toastText(capFirst((palHungry(k, now) ? T_('dish.wait') : T_('dish.full')).replace('{what}', what).replace('{who}', palWho(k))), 3000);
  SFX.pop(); return true;
}
// the cat and Parker say hello (only while he's home, awake and free)
function catHello() {
  const lv = VIS.lv || 0, sunny = WX.kind === 'sunny' && /morning|day/.test(currentTod());
  if (!P.present || P.inRoom || !/^(sit|lie|look|sniff|trot|sigh|wag|tilt|hop|eat|expect|shelter)$/.test(P.mode) || P.pack || P.hold || Math.random() > (lv >= 2 ? 0.95 : HABITS.catPlayChance)) return;
  const w = { ...HABITS.catPlay }; if (lv >= 2) w.side *= 2;
  const kind = lv >= 3 && sunny && Math.random() < PALS.play.cat ? 'sun' : pickWeighted(w), side = Math.sign(VIS.x - P.x) || 1, gap = { boop: 92, bow: 76, side: 70, sun: 74 }[kind];
  VIS.hold = TT + 30; VIS.until = Math.max(VIS.until, TT + 14);
  if (kind === 'boop') VIS.d = clamp(VIS.d, 104, 220) + 4;          // she sits just behind him, so his nose reaches her face
  if (kind === 'sun') VIS.until = Math.max(VIS.until, TT + 30);
  const tx = clamp(VIS.x - gap * side, 30, 370), sideBy = kind === 'side' || kind === 'sun';
  goTo(tx, clamp(VIS.d + (sideBy ? 6 : kind === 'boop' ? -4 : 0), 100, 224), () => faceThen(sideBy ? VIS.face : side, () => {
    VIS.face = sideBy ? VIS.face : -side;
    if (kind === 'boop') setMode('catboop', 2.6, { heart: false });
    else if (kind === 'bow') setMode('catbow', 2.4, { swat: false });
    else if (kind === 'sun') setMode('catsun', rand([16, 24]), { sighed: false });     // good friends: lying in the sun side by side
    else setMode('catside', rand([6, 9]), { sighed: false });
  }));
}
function catPlayTick() {
  if (!/^cat(boop|bow|side|sun)$/.test(P.mode)) return;
  if (!VIS.on || VIS.kind !== 'cat') return setMode('sit', 2);
  const u = TT - P.t0, [mx, my] = [(P.x + VIS.x) / 2, Y(P.d) - 70 * depthScale(P.d)];
  if (P.mode === 'catboop') { VIS.pose = u > 0.8 && u < 2.2 ? 'blink' : 'sit'; if (u > 1.1 && !P.data.heart) { P.data.heart = true; SFX.pop(); fx({ type: 'spr', key: 'fx.heart', x: mx, y: my - 6, vy: -28, sway: 1, life: 1.4 }); fx({ type: 'glow', x: mx, y: my + 10, life: 0.6, r: 30, rgb: '255,236,200' }); } }
  if (P.mode === 'catbow') { VIS.pose = u > 0.9 && u < 1.5 ? 'swat' : 'sit'; if (u > 1.0 && !P.data.swat) { P.data.swat = true; SFX.mew(); } }
  if (P.mode === 'catsun') { VIS.hold = TT + 4; VIS.pose = Math.floor(u / 3.5) % 3 ? 'blink' : 'sit'; if (u > 5 && !P.data.sighed) { P.data.sighed = true; SFX.sigh(); fx({ type: 'spr', key: 'fx.heart', x: mx, y: my - 20, vy: -18, sway: 2, life: 1.8, scale: 0.8 }); } }
  if (P.mode === 'catside') { VIS.pose = Math.floor(u / 2.5) % 2 ? 'blink' : 'sit'; if (u > 3 && !P.data.sighed) { P.data.sighed = true; SFX.sigh(); fx({ type: 'spr', key: 'fx.puff', x: P.x + 44 * P.face, y: Y(P.d) - 66, vx: 14 * P.face, vy: -6, grow: true, life: 1.6 }); fx({ type: 'spr', key: 'fx.heart', x: mx, y: my - 30, vy: -20, sway: 2, life: 1.6, scale: 0.8 }); } }
}
function catPlayEnd() {                  // after saying hello: he hops back (bow), or just sits there content
  const was = P.mode; VIS.hold = 0; VIS.pose = 'sit'; VIS.until = Math.max(VIS.until, TT + 4);
  if (was === 'catbow') { setMode('hop', HABITS.reactionTime.hop); SFX.pop(); } else setMode('sit', rand([4, 7]));
}
function tapVisitor(x, y) {
  if (!VIS.on || VIS.phase !== 'stay') return false;
  const cy = VIS.kind === 'sparrow' ? VIS.y - 16 : Y(VIS.d) - (VIS.kind === 'cat' ? 44 : 24) * depthScale(VIS.d);
  if (Math.hypot(x - VIS.x, y - cy) > (VIS.kind === 'cat' ? 42 : 32)) return false;
  if (VIS.kind === 'cat') {               // the cat doesn't mind: a slow blink back at you
    VIS.pose = 'blink'; VIS.poseAt = TT + 1.4; SFX.mew();
    fx({ type: 'spr', key: 'fx.heart', x: VIS.x, y: cy - 30, vy: -26, sway: 1, life: 1.3, scale: 0.7 });
    return true;
  }
  if (VIS.lv >= 2 || (VIS.lv >= 1 && VIS.taps === 0) || VIS.head) {          // it knows you: a little hop and a chirp, and it stays
    VIS.taps++; VIS.hopAt = TT; if (!VIS.head && !(VIS.dish && !VIS.ate)) VIS.face = x < VIS.x ? -1 : 1;
    if (VIS.kind === 'sparrow') SFX.chirp(); else SFX.chitter();
    if (VIS.lv >= 2) fx({ type: 'spr', key: 'fx.heart', x: VIS.x, y: cy - 24, vy: -24, sway: 1, life: 1.1, scale: 0.55 });
    VIS.until = Math.max(VIS.until, TT + 2); return true;
  }
  VIS.face = x < VIS.x ? 1 : -1; visitorLeave(); return true;
}
function visitorDrawing() {
  if (VIS.kind === 'cat') return { key: VIS.phase === 'stay' ? `visitor.cat|${VIS.pose}` : `visitor.cat|walk${Math.floor(TT * 6) % 2}`, lift: 0 };
  if (VIS.phase === 'stay') return { key: `visitor.squirrel|${TT - VIS.hopAt < 0.35 ? 'hop1' : VIS.pose}`, lift: tapHop() };
  const u = (TT * 2.6) % 1; return { key: `visitor.squirrel|${u < 0.35 ? 'hop0' : 'hop1'}`, lift: u < 0.35 ? 0 : 12 * Math.sin(Math.PI * (u - 0.35) / 0.65) };
}
const tapHop = () => { const u = (TT - VIS.hopAt) / 0.35; return u >= 0 && u < 1 ? 10 * Math.sin(Math.PI * u) : 0; };
function drawVisitor() {                 // the sparrow (it perches up high, so it's drawn over the ground things)
  if (!VIS.on || VIS.kind !== 'sparrow') return;
  const hop = VIS.phase === 'stay' ? tapHop() : 0, k = VIS.phase !== 'stay' || hop > 3 ? 2 + Math.floor(TT * 12) % 2 : VIS.pose;
  drawSprite(sprite(`visitor.sparrow|${k}`), VIS.x, VIS.y - hop, { sx: VIS.face, scale: VIS.head ? Math.min(1, depthScale(P.d) * 1.1) : 1 });
  if (MOVEIN.on && MOVEIN.phase === 'bring') drawMoveInGift();
}
// ---------- gifts on the ground ----------
function giftAt(x, y) { let best = null, bd = 30; for (const g of S.gifts) { const dd = Math.hypot(x - g.x, y - (Y(g.d) - 12)); if (dd < bd) { bd = dd; best = g; } } return best; }
function pickGift(g) {
  S.gifts = S.gifts.filter(h => h !== g);
  S.giftBox[g.kind] = (S.giftBox[g.kind] || 0) + 1; S.dandelions += g.dand; S.giftNew = true;
  const pal = S.pals && S.pals[g.from]; if (pal) pal.gifts[g.kind] = (pal.gifts[g.kind] || 0) + 1; writeSave(S);
  const y = Y(g.d) - 10, rare = g.kind === 'clover' || !!GIFT_RARE[g.kind]; SFX.gift(rare);
  fx({ type: 'glow', x: g.x, y, life: 0.7, r: rare ? 60 : 40, rgb: g.kind === 'clover' ? '220,255,190' : '255,236,170' });
  fx({ type: 'spr', key: `gift.${g.kind}`, x: g.x, y: y + 4, vy: -50, life: 0.8, scale: 1 });
  if (g.dand) { const t = hudTarget(); fx({ type: 'fly', x0: g.x, y0: y, x1: t[0], y1: t[1], life: 0.8, value: g.dand }); }
  toastText(T_('toast.giftPick').replace('{what}', T_('gift.' + g.kind + '.a')).replace('{who}', palWho(g.from)) + (g.dand ? T_('toast.giftDand').replace('{n}', g.dand) : ''), 3800);
}
boot();
