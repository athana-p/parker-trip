// ================= BACKGROUND MUSIC: a season theme, seasoned by the weather (all synthesised, no files) =================
// 4 season themes decide the piece (key, tempo, instruments, accompaniment); 5 weather moods flavour it
// (sparser, darker, slower, more echo, swelling with the wind); the time of day sits on top (night: lower and quieter).
// The melody is made up as it goes: a 4-bar phrase, answered by a variation of itself, then a new idea — so it
// never loops, but each little tune still sounds like a tune. SFX.tickAmbient schedules it a second ahead.

const MUSIC_VOL = 0.3;        // the music's overall loudness (under the sound effects)
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const midiF = m => 440 * Math.pow(2, (m - 69) / 12);

// instruments: partials [frequency ×, volume ×, decay ×, wave]
const INST = {
  box: { a: 0.004, d: 1.5, parts: [[1, 1, 1, 'sine'], [2, 0.16, 0.45, 'sine'], [4.02, 0.07, 0.2, 'sine']] },           // music box
  pluck: { a: 0.003, d: 0.75, parts: [[1, 1, 1, 'triangle'], [2, 0.28, 0.35, 'sine'], [3, 0.1, 0.2, 'sine']] },          // a ukulele-ish pluck
  piano: { a: 0.006, d: 2.4, parts: [[1, 1, 1, 'triangle'], [2, 0.32, 0.55, 'sine'], [3, 0.1, 0.3, 'sine']] },           // a warm soft piano
  celesta: { a: 0.003, d: 2.1, parts: [[1, 1, 1, 'sine'], [4, 0.24, 0.22, 'sine'], [2, 0.1, 0.5, 'sine']] },             // celesta
  bell: { a: 0.002, d: 1.8, parts: [[1, 1, 1, 'sine'], [2.76, 0.3, 0.45, 'sine'], [5.4, 0.12, 0.22, 'sine']] },          // little bell (snow sparkles)
};

// the four season themes. root = midi note of the key; progressions are scale degrees (0 = I), one chord per bar
const MUSIC_THEMES = {
  spring: { root: 60, bpm: 92, mel: 'box', melOct: 1, melV: 0.075, penta: true, breath: 0.25, acc: 'boxBass', padWave: 'sine', padV: 0.042, lp: 4200, wet: 0.24,
    rhythms: [[2, 2, 2, 2], [3, 1, 2, 2], [2, 1, 1, 4], [1, 1, 2, 2, 2], [2, 2, 4], [-2, 2, 2, 2], [3, 3, 2]], ends: [[4, -4], [2, 6], [6, -2]],
    progs: [[0, 4, 5, 3], [0, 5, 3, 4], [3, 4, 0, 0], [0, 3, 1, 4]] },
  summer: { root: 65, bpm: 84, mel: 'pluck', melOct: 0, melV: 0.08, penta: true, breath: 0.3, acc: 'strum', padWave: 'sine', padV: 0.026, lp: 3800, wet: 0.16, swing: 0.12,
    rhythms: [[3, 3, 2], [2, 1, 1, 2, 2], [1, 2, 1, 4], [-1, 1, 2, 2, 2], [3, 1, 4], [2, 2, 2, 2]], ends: [[3, -5], [2, 2, -4], [4, -4]],
    progs: [[0, 3, 4, 0], [0, 5, 3, 4], [3, 4, 2, 5], [0, 0, 3, 4]] },
  autumn: { root: 63, bpm: 70, mel: 'piano', melOct: 0, melV: 0.07, penta: false, breath: 0.3, acc: 'arp', padWave: 'sine', padV: 0.03, lp: 3000, wet: 0.3,
    rhythms: [[4, 2, 2], [3, 1, 4], [2, 2, 4], [6, 2], [-2, 2, 4], [2, 4, 2]], ends: [[8], [4, -4], [6, -2]],
    progs: [[5, 3, 0, 4], [0, 2, 5, 4], [3, 0, 4, 5], [5, 1, 4, 0]] },
  winter: { root: 62, bpm: 62, mel: 'celesta', melOct: 1, melV: 0.065, penta: false, breath: 0.35, acc: 'still', padWave: 'triangle', padV: 0.036, lp: 3600, wet: 0.42, add9: true,
    rhythms: [[4, 4], [6, 2], [2, 2, 4], [-4, 2, 2], [3, 1, 4], [4, 2, 2]], ends: [[8], [6, -2], [4, -4]],
    progs: [[0, 3, 0, 4], [5, 3, 0, 4], [3, 3, 0, 0], [0, 5, 3, 4]] },
};

// how the weather (and the time of day) flavours the theme
//   dens: share of melody notes kept · acc: share of accompaniment kept · tempo × · lp × (darker) · wet + (echo) · vol ×
function musicMood(wx, tod) {
  const m = { dens: 1, acc: 1, tempo: 1, lp: 1, wet: 0, vol: 1, glide: 0, sparkle: 0, swell: 0, cicada: 0, night: tod === 'night' };
  const k = wx ? wx.kind : 'sunny';
  if (k === 'rain' && wx.heavy) Object.assign(m, { dens: 0.12, acc: 0.25, tempo: 0.85, lp: 0.32, wet: 0.12, vol: 0.85 });   // heavy rain: almost only the chords
  else if (k === 'rain') Object.assign(m, { dens: 0.55, acc: 0.6, tempo: 0.92, lp: 0.5, wet: 0.08, vol: 0.92 });           // rain: sparser, muffled
  else if (k === 'snow') Object.assign(m, { dens: 0.7, acc: 0.6, tempo: 0.86, lp: 0.85, wet: 0.18, sparkle: 1 });          // snow: slower, little high bells
  else if (k === 'wind') Object.assign(m, { dens: 0.85, glide: 0.3, swell: 1, wet: 0.04 });                                  // wind: swells, notes slide in
  else if (k === 'fog') Object.assign(m, { dens: 0.7, acc: 0.7, tempo: 0.9, lp: 0.55, wet: 0.35, vol: 0.9 });               // fog: hazy, lots of echo
  if (wx && wx.hot) Object.assign(m, { dens: 0.55, acc: 0.6, tempo: 0.8, cicada: 2 });                                      // a hot summer afternoon: lazy
  else if (wx && wx.season === 'summer' && (k === 'sunny' || k === 'cloudy') && tod !== 'night') m.cicada = 1;
  if (tod === 'night') { m.dens *= 0.6; m.acc *= 0.6; m.tempo *= 0.9; m.lp *= 0.7; m.vol *= 0.8; m.wet += 0.06; }
  else if (tod === 'dusk') { m.tempo *= 0.95; m.lp *= 0.85; }
  return m;
}

// ---------- the melody: made up phrase by phrase ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
function chordCls(th, deg) { const c = [deg % 7, (deg + 2) % 7, (deg + 4) % 7]; if (th.add9) c.push((deg + 1) % 7); return c; }
// scale index (0 = the melody's lowest note) → midi
function idxMidi(th, i, oct = th.melOct) { const o = Math.floor(i / 7), d = ((i % 7) + 7) % 7; return th.root + 12 * (oct + o) + MAJOR[d]; }
function nearChord(th, i, deg, lo = 0, hi = 11) {
  const cl = chordCls(th, deg).slice(0, 3);
  for (let r = 0; r < 7; r++) for (const s of r ? [i - r, i + r] : [i]) if (s >= lo && s <= hi && cl.includes(((s % 7) + 7) % 7)) return s;
  return i;
}
// one bar of notes: [{at (eighths), len, i}] following a rhythm, walking from `prev`
function makeBar(th, rhythm, deg, prev, end) {
  const out = []; let at = 0;
  for (const r of rhythm) {
    const len = Math.abs(r);
    if (r > 0) {
      const steps = [[1, 5], [-1, 5], [2, 2.5], [-2, 2.5], [0, 1.2], [3, 0.7], [-3, 0.7], [4, 0.25], [-4, 0.25]];
      let tot = steps.reduce((s, x) => s + x[1], 0), u = Math.random() * tot, mv = 0;
      for (const [d, w] of steps) { u -= w; if (u <= 0) { mv = d; break; } }
      if (prev > 8) mv = -Math.abs(mv); if (prev < 2) mv = Math.abs(mv);       // drift back towards the middle
      let i = Math.max(0, Math.min(11, prev + mv));
      if (at % 4 === 0 || len >= 4) i = nearChord(th, i, deg);                 // strong beats and long notes sit on the chord
      else if (th.penta && (i % 7 === 3 || i % 7 === 6) && !chordCls(th, deg).includes(i % 7)) i += mv >= 0 ? 1 : -1;   // breezy: skip the 4th and 7th
      out.push({ at, len, i }); prev = i;
    }
    at += len;
  }
  if (end && out.length) { const l = out[out.length - 1]; l.i = nearChord(th, l.i, deg); if (end === 'home') { for (const h of [7, 0, 14]) if (Math.abs(h - l.i) <= 4) { l.i = h; break; } } }
  return out;
}
// a phrase: 4 bars over a progression. `from` reuses the first two bars of an earlier phrase (the answer to a question)
function makePhrase(th, prog, from) {
  const r1 = pick(th.rhythms), r2 = pick(th.rhythms), bars = [];
  let prev = from ? from.last : nearChord(th, 2 + Math.floor(Math.random() * 6), prog[0]);
  if (from) { bars.push(from.bars[0], from.bars[1]); prev = from.bars[1].length ? from.bars[1][from.bars[1].length - 1].i : prev; }
  else { bars.push(makeBar(th, r1, prog[0], prev)); prev = bars[0].length ? bars[0][bars[0].length - 1].i : prev; bars.push(makeBar(th, r2, prog[1], prev)); prev = bars[1].length ? bars[1][bars[1].length - 1].i : prev; }
  bars.push(makeBar(th, from ? pick(th.rhythms) : r1, prog[2], prev)); prev = bars[2].length ? bars[2][bars[2].length - 1].i : prev;
  bars.push(makeBar(th, pick(th.ends), prog[3], prev, from ? 'home' : 'open'));
  const lastBar = bars[3].length ? bars[3] : bars[2];
  return { bars, last: lastBar.length ? lastBar[lastBar.length - 1].i : prev };
}
