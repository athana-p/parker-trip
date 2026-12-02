// ================= UI: bottom bar, panels (shop, backpack, mailbox, Parker's house), debug panel =================
const $ = id => document.getElementById(id);
const UI = { panel: null, cat: 'food', side: 'front' };

// small code-drawn icons for the HTML UI
function iconCanvas(draw, size = 48) {
  const c = document.createElement('canvas'), dpr = window.devicePixelRatio || 1;
  c.width = size * dpr; c.height = size * dpr; c.style.width = c.style.height = size + 'px';
  const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(size / 2, size / 2); draw(x, size); return c;
}
const itemIcon = (id, size = 52) => iconCanvas(c => ART.paint('item.' + id, c, size / 60), size);
function coinMini() { return iconCanvas(c => { c.translate(-1, 36 * 0.62); c.scale(0.62, 0.62); ART.paint('ui.coin', c); }, 18); }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function buildBar() {
  const shopIco = iconCanvas(c => ART.paint('ui.icon.shop', c), 34), packIco = iconCanvas(c => ART.paint('ui.icon.pack', c), 34), albumIco = iconCanvas(c => ART.paint('ui.icon.album', c), 34);
  $('btnShop').prepend(shopIco); $('btnPack').prepend(packIco); $('btnAlbum').prepend(albumIco);
  $('btnYard').prepend(iconCanvas(c => ART.paint('ui.icon.yard', c), 34)); $('btnHouse').prepend(iconCanvas(c => ART.paint('ui.icon.house', c), 34));   // indoors
  $('btnYard').onclick = () => leaveRoom(); $('btnHouse').onclick = () => openPanel('shelf');
  $('btnDecor').prepend(iconCanvas(c => ART.paint('ui.icon.decor', c), 34)); $('btnDecor').onclick = () => startDecor();
  wirePaperView();
  $('decorDone').onclick = () => endDecor(); $('toolFlip').onclick = () => toolFlip(); $('toolCard').onclick = () => toolCard(); $('toolStore').onclick = () => toolStore();
  $('btnAlbum').onclick = () => openPanel('album');
  // top-right: sound on/off and settings, drawn in code like everything else
  const drawMute = () => { const b = $('muteBtn'); b.innerHTML = ''; b.append(iconCanvas(c => ART.paint('ui.icon.sound', c, SFX.muted), 26)); b.setAttribute('aria-label', T(SFX.muted ? 'ui.soundOff' : 'ui.soundOn')); };
  drawMute(); $('muteBtn').onclick = () => { SFX.unlock(); SFX.setMuted(!SFX.muted); drawMute(); if (UI.panel === 'settings') renderPanel(); };
  UI.drawMute = drawMute;
  $('setBtn').append(iconCanvas(c => ART.paint('ui.icon.settings', c), 26));
  $('setBtn').onclick = () => openPanel('settings');
  $('btnShop').onclick = () => openPanel('shop');
  $('btnPack').onclick = () => openPanel('pack');
  $('panelClose').onclick = closePanel;
}
function openPanel(kind) {
  UI.panel = kind; UI.side = 'front'; UI.view = null;
  if (kind === 'shop' || kind === 'pack') { bagRustle(); SFX.bag(); }
  renderPanel(); $('panel').classList.remove('hidden'); showBars();
}
function closePanel() {
  if (UI.panel === 'shelf') { S.shelf.forEach(s => s.isNew = false); writeSave(S); }
  UI.panel = null; $('panel').classList.add('hidden'); showBars();
  if (UI.sealHint) { UI.sealHint = false; if (sealed() && P.present) setTimeout(() => toastText(T('seal.hint'), 5200), 400); }   // just put on something new: he isn't used to it yet
}
function renderPanel() {
  const body = $('panelBody'); body.innerHTML = '';
  const titles = { shop: 'ui.shop', pack: 'ui.pack', mail: 'ui.mail', shelf: 'ui.shelf', album: 'ui.album', settings: 'ui.settings', gifts: 'ui.gifts', frame: 'frame.title', wardrobe: 'ui.wardrobe' };
  $('panelTitle').textContent = T(titles[UI.panel]);
  ({ shop: renderShop, pack: renderPack, mail: renderMail, shelf: renderShelf, album: renderAlbum, settings: renderSettings, gifts: renderGifts, frame: renderFramePick, wardrobe: renderWardrobe })[UI.panel](body);
}
function refreshCoins() { shown = S.dandelions; updateHUD(false); }

function renderShop(body) {
  const tabs = el('div', 'tabs');
  for (const c of CATS) { const b = el('button', 'tab' + (UI.cat === c ? ' on' : ''), T('ui.cat.' + c)); b.onclick = () => { UI.cat = c; renderPanel(); }; tabs.append(b); }
  body.append(tabs);
  if (UI.cat === 'furn') return renderFurnShop(body);
  if (UI.cat === 'outfit') return renderOutfitShop(body);
  const list = el('div', 'items');
  for (const it of ITEMS.filter(i => i.cat === UI.cat && !i.friend)) {
    const row = el('div', 'item'), owned = it.cat === 'toy' && S.toys.includes(it.id), have = S.inv[it.id] || 0;
    const txt = el('div', 'item-text'); txt.append(el('div', 'item-name', T('item.' + it.id)), el('div', 'item-desc', T('item.' + it.id + '.d')));
    if (have) txt.append(el('div', 'item-have', T('ui.have', LANG, { n: have })));
    const price = el('span', 'price'); price.append(coinMini(), document.createTextNode(it.price));
    const btn = el('button', 'pill btn buy', owned ? T('ui.owned') : T('ui.buy'));
    btn.disabled = owned; if (!owned && S.dandelions < it.price) btn.classList.add('poor');
    btn.onclick = () => {
      if (S.dandelions < it.price) { showToast('ui.notEnough', 2000); return; }
      if (buy(it.id)) { refreshCoins(); if (it.cat === 'toy') { P.want = it.id; tidyField(); } renderPanel(); }
    };
    const right = el('div', 'item-buy'); right.append(price, btn);
    row.append(itemIcon(it.id), txt, right); list.append(row);
  }
  body.append(list);
}
// the furniture shop (house plan, stage 5): floor things, wall things, wallpapers, floors. The little visitors' homes
// are never listed: they bring those themselves, as a surprise. Bought furniture sets itself out in his room.
function furnIcon(id, sz = 52) {
  const c = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = sz * dpr; c.style.width = c.style.height = sz + 'px'; c.className = 'furn-ico';
  const x = c.getContext('2d'), sp = sprite(decorDef(id).key), k = Math.min(sz * 1.5 / sp.w, sz * 1.05 / sp.h) * dpr;
  x.drawImage(sp.img, (sz * dpr - sp.w * k) / 2, (sz * dpr - sp.h * k) / 2, sp.w * k, sp.h * k); return c;
}
function renderFurnShop(body) {
  const room = houseLevel() >= 2;
  if (!room) body.append(el('p', 'note', T('furn.noHouse')));
  const row = (ico, name, desc, right, soft) => { const r = el('div', 'item' + (soft ? ' soft' : '')), txt = el('div', 'item-text'); txt.append(el('div', 'item-name', name)); if (desc) txt.append(el('div', 'item-desc', desc)); r.append(ico, txt, right); return r; };
  const priceBtn = (price, label, onBuy, disabled) => {
    const right = el('div', 'item-buy'), pr = el('span', 'price'); pr.append(coinMini(), document.createTextNode(price));
    if (!room) { right.append(pr); return right; }                     // no room yet: just the price
    const b = el('button', 'pill btn buy', label); b.disabled = !!disabled; if (!disabled && S.dandelions < price) b.classList.add('poor');
    b.onclick = () => { if (S.dandelions < price) { showToast('ui.notEnough', 2000); return; } onBuy(); };
    right.append(pr, b); return right;
  };
  const sec = (key, ids) => {
    body.append(el('h3', 'shop-sec', T(key))); const list = el('div', 'items');
    for (const it of FURN_SHOP.filter(f => ids.includes(f.id))) {
      const have = S.furn[it.id] || 0, full = have >= it.max, txt = T('decor.' + it.id + '.d') + (have ? '　' + T('ui.have', LANG, { n: have }) : '');
      list.append(row(furnIcon(it.id), T('decor.' + it.id), txt, priceBtn(it.price, full ? T('furn.full') : T('ui.buy'), () => {
        S.dandelions -= it.price; S.furn[it.id] = have + 1; refreshCoins(); SFX.paper(2);
        const where = furnBought(it.id), nm = T('decor.' + it.id);
        toastText(it.id === 'frame' && where === 'placed' ? T('furn.frameHint') : T('furn.' + where, LANG, { name: nm }), 3200); writeSave(S); renderPanel();
      }, !room || full)));
    }
    body.append(list);
  };
  sec('furn.sec.floor', ['rug', 'cushion', 'plant', 'floorlamp', 'lowtable', 'bookcase']);
  sec('furn.sec.wall', ['clock', 'tapestry', 'shelfS', 'frame']);
  for (const kind of ['wall', 'floor']) {
    body.append(el('h3', 'shop-sec', T('furn.sec.' + kind + 'look'))); const list = el('div', 'items');
    for (const st of LOOKS[kind]) {
      const own = lookOwned(kind, st), on = room && lookOn(kind) === st, ico = lookSwatch(kind, st, 52); ico.className = 'furn-ico';
      let right;
      if (own && !room) right = el('div', 'item-buy');
      else if (own) { right = el('div', 'item-buy'); const b = el('button', 'pill btn buy', on ? T('look.on') : T('look.use')); b.disabled = on || !room; b.onclick = () => { setLook(kind, st); toastText(T('look.changed'), 2600); renderPanel(); }; right.append(b); }
      else right = priceBtn(LOOKS.price, T('ui.buy'), () => { S.dandelions -= LOOKS.price; S.furn[kind + ':' + st] = 1; refreshCoins(); setLook(kind, st); toastText(T('look.changed'), 2600); renderPanel(); }, !room);
      list.append(row(ico, T('look.' + kind + '.' + st), st === 'base' ? T('look.base.d') : '', right));
    }
    body.append(list);
  }
}
// which postcard goes in a frame: every card you have, the one in it now marked; or take it out
function renderFramePick(body) {
  const r = decorByUid(UI.frameUid); if (!r) { closePanel(); return; }
  const cards = frameCards();
  if (!cards.length) { body.append(el('p', 'note', T('frame.none'))); return; }
  body.append(el('p', 'note', T('frame.note')));
  const grid = el('div', 'frame-grid'), jobs = [];
  for (const pc of cards) {
    const b = el('button', 'frame-cell' + (r.pc === pc ? ' on' : '')), c = document.createElement('canvas'); c.width = 180; c.height = 120;
    const [id, y, fr] = pc.split('~'); jobs.push(() => c.getContext('2d').drawImage(ART.card(id, 'front', 0.4, y ? +y : undefined, fr || undefined), 0, 0, 180, 120));
    b.append(c, el('span', '', frameCardName(pc) + (fr ? ' ♥' : ''))); b.onclick = () => { frameSet(r.uid, pc); closePanel(); };
    grid.append(b);
  }
  body.append(grid);
  if (r.pc) { const out = el('button', 'pill btn wide', T('frame.empty')); out.onclick = () => { frameSet(r.uid, ''); closePanel(); }; body.append(out); }
  const next = () => { const j = jobs.shift(); if (j) { j(); setTimeout(next, 16); } }; setTimeout(next, 30);
}
function renderPack(body) {
  packTabs(body);
  if (S.trip) { body.append(el('p', 'note', T('ui.pack.away'))); renderSnacks(body); return; }
  const slots = el('div', 'slots');
  for (const slot of ['food', 'charm']) {
    const id = S.pack[slot], b = el('button', 'slot' + (id ? ' full' : ''));
    b.append(el('div', 'slot-label', T('ui.slot.' + slot)));
    if (id) { b.append(itemIcon(id, 60), el('div', 'slot-name', T('item.' + id)), el('div', 'slot-hint', T('ui.tapToRemove'))); b.onclick = () => { unpack(slot); renderPanel(); }; }
    else b.append(el('div', 'slot-empty', T('ui.slot.empty')));
    slots.append(b);
  }
  body.append(slots, el('p', 'note', T(S.pack.food ? 'ui.pack.ready' : 'ui.pack.note')));
  renderToyList(body);
  renderSnacks(body);
  body.append(el('h3', 'sub', T('ui.inv')));
  const inv = ITEMS.filter(i => i.cat !== 'toy' && i.cat !== 'snack' && S.inv[i.id] > 0);
  if (!inv.length) { body.append(el('p', 'note', T('ui.inv.none'))); return; }
  const grid = el('div', 'inv');
  for (const it of inv) { const b = el('button', 'inv-item'); b.append(itemIcon(it.id, 46), el('div', 'inv-name', T('item.' + it.id)), el('div', 'inv-count', '×' + S.inv[it.id])); b.onclick = () => { packItem(it.id); renderPanel(); }; grid.append(b); }
  body.append(grid);
}
// ---- dress-up: his clothes in the shop, his wardrobe ----
// the clothes in the shop: locked ones are grey paper with how to get them; bought ones say they're in his wardrobe
function renderOutfitShop(body) {
  body.append(el('p', 'note', T('fit.shop.note')));
  const list = el('div', 'items');
  for (const o of OUTFIT_SHOP) {
    const own = outfitOwned(o.id), open = outfitOpen(o.id), row = el('div', 'item' + (open ? '' : ' soft')), txt = el('div', 'item-text');
    txt.append(el('div', 'item-name', open || own ? T('fit.' + o.id) + (o.rare ? ' ★' : '') : '？？？'), el('div', 'item-desc', open || own ? T('fit.' + o.id + '.d') : outfitLockText(o.id)));
    const ico = outfitIcon(o.id, 56, !open && !own); ico.className = 'furn-ico';
    const right = el('div', 'item-buy');
    if (own) right.append(el('div', 'item-note', T('fit.inWardrobe')));
    else if (open) {
      const pr = el('span', 'price'); pr.append(coinMini(), document.createTextNode(o.price));
      const b = el('button', 'pill btn buy', T('ui.buy')); if (S.dandelions < o.price) b.classList.add('poor');
      b.onclick = () => { if (S.dandelions < o.price) { showToast('ui.notEnough', 2000); return; } const msg = buyOutfit(o.id); if (!msg) return; refreshCoins(); SFX.paper(2); toastText(msg, 4200); renderPanel(); };
      right.append(pr, b);
    } else { const pr = el('span', 'price'); pr.append(coinMini(), document.createTextNode(o.price)); right.append(pr); }
    row.append(ico, txt, right); list.append(row);
  }
  body.append(list);
}
// the backpack and the wardrobe share the same panel: two tabs at the top (once he has a wardrobe)
function packTabs(body) {
  if (!S.furn || !S.furn.wardrobe) return;
  const tabs = el('div', 'tabs');
  for (const [k, panel] of [['ui.pack', 'pack'], ['ui.wardrobe', 'wardrobe']]) { const b = el('button', 'tab' + (UI.panel === panel ? ' on' : ''), T(k)); b.onclick = () => { if (UI.panel !== panel) { UI.panel = panel; SFX.paper(1); renderPanel(); } }; tabs.append(b); }
  body.append(tabs);
}
// his wardrobe: him in what he has on, then everything he owns (and "nothing") — tap one to put it on
function renderWardrobe(body) {
  packTabs(body);
  const on = S.wardrobe.on || null, prev = el('div', 'fit-preview');
  prev.append(outfitIcon(on, 150), el('div', 'fit-now', on ? T('wardrobe.wearing', LANG, { name: T('fit.' + on) }) : T('wardrobe.plain')));
  body.append(prev);
  if (S.trip) { body.append(el('p', 'note center', T('wardrobe.away'))); return; }
  if (!S.wardrobe.owned.length) { body.append(el('p', 'note center', T('wardrobe.empty'))); return; }
  body.append(el('p', 'note center', T('wardrobe.note')));
  const grid = el('div', 'fit-grid');
  for (const id of [null, ...OUTFIT_SHOP.map(o => o.id).filter(outfitOwned)]) {
    const b = el('button', 'fit-cell' + (on === id ? ' on' : '')); b.append(outfitIcon(id, 64), el('span', '', id ? T('fit.' + id) : T('wardrobe.none')));
    b.onclick = () => { if (setOutfit(id)) renderPanel(); };
    grid.append(b);
  }
  body.append(grid);
}
// snacks for the little visitors: tap one to put it out in the yard (one dish each at a time)
function renderSnacks(body) {
  const have = ITEMS.filter(i => i.cat === 'snack' && (S.inv[i.id] > 0 || S.dishes[i.pal]));
  if (!have.length) return;
  body.append(el('h3', 'sub', T('ui.snacks')), el('p', 'note', T('ui.snacks.note')));
  const grid = el('div', 'inv');
  for (const it of have) {
    const out = !!S.dishes[it.pal], b = el('button', 'inv-item' + (out ? ' waiting' : ''));
    b.append(itemIcon(it.id, 46), el('div', 'inv-name', T('item.' + it.id)), el('div', 'inv-count', (S.inv[it.id] ? '×' + S.inv[it.id] : '') + (out ? (S.inv[it.id] ? ' · ' : '') + T('ui.snack.out') : '')));
    b.onclick = () => { if (putDish(it.id)) closePanel(); };
    grid.append(b);
  }
  body.append(grid);
}
// his toys: tap one and he goes to play with it. Toys from friends wear a little "friend" tag; some wait for the weather.
function toyStatus(id) { const w = ITEM[id] && ITEM[id].weather; return w && !toyWeatherOk(id) ? T('ui.toy.wait.' + w) : null; }
function renderToyList(body) {
  if (!S.toys.length) return;
  body.append(el('h3', 'sub', T('ui.toys')));
  const grid = el('div', 'inv');
  for (const id of S.toys) {
    const it = ITEM[id] || {}, wait = toyStatus(id), b = el('button', 'inv-item' + (wait ? ' waiting' : ''));
    b.append(itemIcon(id, 46), el('div', 'inv-name', T('item.' + id)));
    if (it.friend) b.append(el('div', 'toy-friend', '♥ ' + T('ui.toy.friend')));
    b.append(el('div', 'inv-count', wait || T('ui.toy.play')));
    b.onclick = () => { if (wait) { showToast('ui.toy.wait.' + it.weather, 2000); return; } closePanel(); playToy(id); };
    grid.append(b);
  }
  body.append(grid);
}
function renderMail(body) {
  if (!S.mail.length) { body.append(el('p', 'note', T('ui.mail.empty'))); return; }
  const m = S.mail[0], wrap = flipCard(m.dest, renderPanel, m.year, m.friend);
  body.append(wrap, el('p', 'note center', T('ui.mail.flip') + (S.mail.length > 1 ? `  ·  1 / ${S.mail.length}` : '')));
  const keep = el('button', 'pill btn wide', T('ui.mail.keep')); keep.onclick = () => { const was = OUTFIT_SHOP.filter(o => outfitOpen(o.id)).map(o => o.id); keepCard(); outfitUnlockToast(was); UI.side = 'front'; S.mail.length ? renderPanel() : closePanel(); };
  body.append(keep);
}
function renderShelf(body) {
  body.append(houseCard());
  if (S.furn && S.furn.book) { const b = el('button', 'pill btn wide book-btn'); b.append(iconCanvas(c => { c.translate(0, 16); c.scale(0.8, 0.8); ART.paint('furn.book', c, []); }, 34), document.createTextNode(T('book.title'))); b.onclick = () => openBook(); body.append(b); }
  body.append(el('p', 'note', T('ui.shelf.note')));
  const rows = Math.ceil(DESTS.length / 4), dpr = Math.min(2, window.devicePixelRatio || 1), W = 340, H = 26 + rows * 108, c = document.createElement('canvas');
  c.width = W * dpr; c.height = H * dpr; c.className = 'shelf'; const x = c.getContext('2d'); x.scale(dpr, dpr);
  ART.paint('ui.shelf.back', x, W, H);
  const have = Object.fromEntries(S.shelf.map(s => [s.id, s]));
  for (let r = 0; r < rows; r++) {
    const by = 92 + r * 108;
    ART.paint('ui.shelf.board', x, W, by);
    for (let k = 0; k < 4; k++) {
      const d = DESTS[r * 4 + k]; if (!d) continue; const cx = 48 + k * 81, s = have[d.id];
      if (s) { if (s.isNew) ART.draw('fx.glow', x, cx, by - 26, 44, '255,236,170', 0.7); x.save(); x.translate(cx, by); ART.paint('souvenir.' + d.id, x, 1); x.restore(); }
      else ART.paint('ui.shelf.empty', x, cx, by);
      x.fillStyle = s ? '#6b4a3f' : 'rgba(107,74,63,0.4)'; x.font = `600 11px ${FONT}`; x.textAlign = 'center';
      x.fillText(s ? T('sv.' + d.id) : (d.rare ? '★' : '?'), cx, by + 26);
    }
  }
  body.append(c);
}

// the gift box: what the visitors left (counts), and who has come by (stage 4)
function paperIcon(size, draw, box, k) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = c.height = size * dpr; c.style.width = c.style.height = size + 'px';
  const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(size / 2 - (box.w / 2 - box.ox) * k, size / 2 + (box.oy - box.h / 2) * k); x.scale(k, k); draw(x); return c;
}
function renderGifts(body) {
  body.append(el('p', 'note', T('ui.gifts.note')));
  const grid = el('div', 'gifts');
  for (const g of GIFTS) {
    const n = S.giftBox[g] || 0, cell = el('div', 'gift-cell' + (n ? '' : ' none'));
    const ic = paperIcon(64, x => { if (!n) { x.globalAlpha = 0.18; x.filter = 'grayscale(1)'; } ART.paint('gift.' + g, x); }, ART.get('gift.' + g).box, 1.7);
    cell.append(ic, el('div', 'gift-name', n ? T('gift.' + g) : (g === 'clover' || GIFT_RARE[g] ? '★ ?' : '?')), el('div', 'gift-count', n ? '× ' + n : ''));
    grid.append(cell);
  }
  body.append(grid);
  body.append(el('h3', 'sub', T('ui.gifts.who')));
  const who = el('div', 'gifts visitors');
  for (const [v, id, pose, k] of [['sparrow', 'visitor.sparrow', 0, 1.5], ['cat', 'visitor.cat', 'sit', 0.5], ['squirrel', 'visitor.squirrel', 'nibble', 0.8]]) {
    const draw = x => ART.paint(id, x, pose), box = ART.get(id).box;
    const n = S.visits[v] || 0, cell = el('div', 'gift-cell' + (n ? '' : ' none'));
    cell.append(paperIcon(72, x => { if (!n) x.globalAlpha = 0.25; draw(x); }, box, k), el('div', 'gift-name', T('vis.' + v)), el('div', 'gift-count', n ? T('ui.gifts.times').replace('{n}', n) : T('ui.gifts.notYet')));
    who.append(cell);
  }
  body.append(who);
}
// a postcard that turns over when tapped (mailbox + album)
function flipCard(id, onFlip, year, friend) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), wrap = el('button', 'card'), cvs = document.createElement('canvas');
  const src = ART.card(id, UI.side, dpr, year, friend); cvs.width = src.width; cvs.height = src.height; cvs.getContext('2d').drawImage(src, 0, 0);
  wrap.append(cvs); wrap.onclick = () => { UI.side = UI.side === 'front' ? 'back' : 'front'; wrap.classList.add('flip'); setTimeout(onFlip, 160); };
  return wrap;
}
function renderAlbum(body) {
  if (UI.view) return renderAlbumView(body);
  const tabs = el('div', 'tabs');
  for (const t of ['places', 'fests', 'friends', 'pals']) { const b = el('button', 'tab' + ((UI.tab || 'places') === t ? ' on' : ''), T('ui.album.' + t)); b.onclick = () => { UI.tab = t; renderPanel(); }; tabs.append(b); }
  body.append(tabs);
  const grid = el('div', 'album'), jobs = [];
  const thumb = (cell, id, year, friend) => { const c = document.createElement('canvas'); c.width = 180; c.height = 120; cell.prepend(c); jobs.push(() => c.getContext('2d').drawImage(ART.card(id, 'front', 0.4, year, friend), 0, 0, 180, 120)); };
  if (UI.tab === 'friends') return renderFriends(body);
  if (UI.tab === 'pals') return renderPals(body);
  if (UI.tab === 'fests') {
    body.append(el('p', 'note', T('ui.album.festNote')));
    for (const f of FESTIVALS) {
      const years = (S.festAlbum[f.id] || []).slice().sort(), got = years.length > 0, cell = el('button', 'album-cell' + (got ? '' : ' empty'));
      if (got) { thumb(cell, festCard(f.id), years[years.length - 1]); cell.onclick = () => { UI.view = festCard(f.id); UI.viewYear = years[years.length - 1]; UI.side = 'front'; renderPanel(); }; }
      if (!got) cell.append(el('span', 'album-q', '?'));                          // a surprise: no name until its first card has come
      else cell.append(el('span', 'album-name', T('fest.' + f.id) + ' · ' + years.join(' ')));
      grid.append(cell);
    }
  } else {
    body.append(el('p', 'note', T('ui.album.note', LANG, { n: DESTS.filter(d => S.album[d.id]).length, t: DESTS.length })));
    for (const d of DESTS) {
      const cell = el('button', 'album-cell' + (S.album[d.id] ? '' : ' empty'));
      if (S.album[d.id]) { thumb(cell, d.id, undefined, S.albumFriend[d.id]); if (S.albumFriend[d.id]) cell.append(el('span', 'album-heart', '♥')); cell.onclick = () => { UI.view = d.id; UI.side = 'front'; UI.solo = false; renderPanel(); }; cell.append(el('span', 'album-name', T('pc.' + d.id + '.name'))); }
      else { cell.append(el('span', 'album-q', d.rare ? '★' : '?')); cell.title = T('ui.album.locked'); }
      grid.append(cell);
    }
  }
  body.append(grid);
  const next = () => { const j = jobs.shift(); if (j) { j(); setTimeout(next, 16); } }; setTimeout(next, 30);   // draw thumbnails one by one
}
// the friends page: a card for each friend; the ones not met yet are blank paper silhouettes
function friendPortrait(id, met) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), k = id === 'peafowl' ? 0.5 : 0.7;
  const { cv: src, box: bx } = ART.puppet('friend.' + id, dpr, k, id === 'peafowl' ? 'stand' : 'sit');
  const cv = mk(150 * dpr, 120 * dpr), x = cv.getContext('2d'); x.scale(dpr, dpr);
  if (met) sticker(x, src, 75 - bx.ox, 112 - bx.oy, { res: dpr });
  else { const sil = mk(src.width, src.height), sc = sil.getContext('2d'); sc.drawImage(src, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#e6d8c2'; sc.fillRect(0, 0, sil.width, sil.height); x.globalAlpha = 0.9; x.drawImage(sil, 75 - bx.ox, 112 - bx.oy, bx.w, bx.h); }
  cv.style.width = '150px'; cv.style.height = '120px'; return cv;
}
function renderFriends(body) {
  body.append(el('p', 'note', T('ui.fr.note')));
  const grid = el('div', 'friends');
  for (const f of FRIENDS) {
    const m = S.friends[f.id], card = el('button', 'friend' + (m ? '' : ' unknown'));
    card.append(friendPortrait(f.id, !!m));
    if (m) {
      card.append(el('div', 'friend-name', `${T('fr.' + f.id, 'zh')} · ${T('fr.' + f.id, 'en')}`), el('div', 'friend-line', T('fr.' + f.id + '.kind') + ' · ' + T('ui.fr.where', LANG, { place: T('pc.' + f.place + '.name') })), el('div', 'friend-line', T('ui.fr.times', LANG, { n: Math.max(1, m.count) })));
      if (m.card) { card.append(el('div', 'friend-hint', T('ui.fr.card'))); card.onclick = () => { UI.view = 'meet-' + f.id; UI.side = 'front'; renderPanel(); }; }
    } else card.append(el('div', 'friend-name', '？'), el('div', 'friend-line', T('ui.fr.unknown')));
    grid.append(card);
  }
  body.append(grid);
}
// the little visitors page: a card each — its name (once you have given it one), a line about how close you are
// (never a number), the gifts it has left you. From "familiar" on you can name it.
function renderPals(body) {
  body.append(el('p', 'note', T('ui.pals.note')));
  const list = el('div', 'pals');
  for (const k of PALS.order) {
    const p = S.pals[k], lv = palLv(k), seen = (S.visits[k] || 0) > 0, card = el('div', 'pal' + (seen ? '' : ' unknown'));
    const id = 'visitor.' + k, pose = { sparrow: 0, cat: 'sit', squirrel: 'nibble' }[k], kk = { sparrow: 1.25, cat: 0.42, squirrel: 0.7 }[k];
    card.append(paperIcon(84, x => { if (!seen) { x.globalAlpha = 0.22; x.filter = 'grayscale(1)'; } ART.paint(id, x, pose); }, ART.get(id).box, kk));
    const txt = el('div', 'pal-text');
    txt.append(el('div', 'pal-name', seen ? (p.name ? `${p.name} · ${T('vis.' + k)}` : T('vis.' + k)) : '？'));
    txt.append(el('div', 'pal-line', seen ? T(`pal.${k}.${lv}`) : T('ui.gifts.notYet')));
    if (palLives(k)) txt.append(el('div', 'pal-line home', '⌂ ' + T('pal.home.' + k)));
    if (seen) {
      const gs = GIFTS.filter(g => p.gifts[g]);
      if (gs.length) { const row = el('div', 'pal-gifts'); for (const g of gs) { const chip = el('span', 'pal-gift'); chip.append(paperIcon(26, x => ART.paint('gift.' + g, x), ART.get('gift.' + g).box, 0.7), document.createTextNode('× ' + p.gifts[g])); chip.title = T('gift.' + g); row.append(chip); } txt.append(row); }
      else txt.append(el('div', 'pal-line dim', T('ui.pals.noGifts')));
    }
    if (lv >= 2) {
      const row = el('div', 'pal-nameRow'), inp = document.createElement('input');
      inp.className = 'pal-input'; inp.maxLength = PALS.nameMax; inp.value = p.name || ''; inp.placeholder = T('ui.pals.namePh'); inp.setAttribute('aria-label', T('ui.pals.namePh'));
      const ok = el('button', 'pill btn', T(p.name ? 'ui.pals.rename' : 'ui.pals.name'));
      const save = () => { const v = inp.value.replace(/\s+/g, ' ').trim().slice(0, PALS.nameMax); if (v === (p.name || '')) return; p.name = v; writeSave(S); SFX.pop(); if (v) toastText(T('ui.pals.named').replace('{name}', v), 2600); renderPanel(); };
      ok.onclick = save; inp.onkeydown = e => { if (e.key === 'Enter') save(); };
      row.append(inp, ok); txt.append(row);
    }
    card.append(txt); list.append(card);
  }
  body.append(list);
}
function renderAlbumView(body) {
  const id = UI.view, fest = id.startsWith('fest-'), fid = fest ? id.slice(5) : null, year = fest ? UI.viewYear : undefined, meet = id.startsWith('meet-');
  // a place he sent both ways (on his own, and with a friend in it): you can switch between the two
  const fr = !fest && !meet ? S.albumFriend[id] : undefined, both = !!(fr && S.albumSolo[id]), friend = fr && !(both && UI.solo) ? fr : undefined;
  body.append(flipCard(id, renderPanel, year, friend));
  if (both) { const vr = el('div', 'tabs center'); for (const solo of [true, false]) { const b = el('button', 'tab' + (!!UI.solo === solo ? ' on' : ''), solo ? T('ui.ver.solo') : T('ui.ver.friend', LANG, { name: T('fr.' + fr) })); b.onclick = () => { UI.solo = solo; UI.side = 'front'; renderPanel(); }; vr.append(b); } body.append(vr); }
  if (fest) {
    const years = (S.festAlbum[fid] || []).slice().sort();
    body.append(el('p', 'note center', `${T('fest.' + fid)} ${year} · ${T('pc.' + id + '.country')}`));
    if (years.length > 1) { const row = el('div', 'tabs center'); for (const y of years) { const b = el('button', 'tab' + (y === year ? ' on' : ''), String(y)); b.onclick = () => { UI.viewYear = y; renderPanel(); }; row.append(b); } body.append(row); }
  } else if (meet) body.append(el('p', 'note center', `${T('pc.' + id + '.name')} · ${T('pc.' + id + '.country')}`));
  else body.append(el('p', 'note center', `${T('pc.' + id + '.name')} · ${T('pc.' + id + '.country')}  ·  ${T('ui.album.got', LANG, { n: S.album[id] })}`));
  body.append(el('p', 'note center', T('ui.mail.flip')));
  // save / share: a 1800×1200 PNG of the front, or front and back side by side
  const opt = el('div', 'tabs center');
  for (const both of [false, true]) { const b = el('button', 'tab' + (!!UI.shareBoth === both ? ' on' : ''), T(both ? 'ui.both' : 'ui.frontOnly')); b.onclick = () => { UI.shareBoth = both; renderPanel(); }; opt.append(b); }
  const row = el('div', 'share-row'), save = el('button', 'pill btn', T('ui.save.img')), share = el('button', 'pill btn', T('ui.share'));
  const name = `parker-${id}${year ? '-' + year : ''}${friend ? '-' + friend : ''}${UI.shareBoth ? '-both' : ''}.png`;
  const prep = { file: null }; setTimeout(() => cardBlob(id, year, !!UI.shareBoth, friend).then(b => prep.file = new File([b], name, { type: 'image/png' })), 60);   // ready before the tap, so sharing stays inside the tap
  save.onclick = async () => saveImage(prep.file || new File([await cardBlob(id, year, !!UI.shareBoth, friend)], name, { type: 'image/png' }));
  share.onclick = async () => shareImage(prep.file || new File([await cardBlob(id, year, !!UI.shareBoth, friend)], name, { type: 'image/png' }));
  row.append(save, share); body.append(opt, row);
  const back = el('button', 'pill btn wide', T('ui.album.back')); back.onclick = () => { UI.view = null; UI.side = 'front'; renderPanel(); }; body.append(back);
}
function cardBlob(id, year, both, friend) {
  const f = ART.card(id, 'front', 2, year, friend); let cv = f;
  if (both) {
    const b = ART.card(id, 'back', 2, year, friend), m = 60; cv = mk(f.width * 2 + m * 3, f.height + m * 2); const x = cv.getContext('2d');
    ART.paint('ui.shareSheet', x, cv.width, cv.height, [[f, m], [b, m * 2 + f.width]], m);
  }
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// iPhone (and the home-screen app) can't download into Photos: show the picture full screen to press-and-hold
function showImage(file) {
  const url = URL.createObjectURL(file), o = el('div', 'img-overlay'), img = document.createElement('img'), close = el('button', 'pill btn', T('ui.close'));
  img.src = url; img.alt = T('title'); o.append(img, el('p', 'img-hint', T('ui.longPress')), close);
  close.onclick = () => { o.remove(); URL.revokeObjectURL(url); }; $('game').append(o);
}
function saveImage(file) {
  if (isIOS()) return showImage(file);
  try { const a = document.createElement('a'), url = URL.createObjectURL(file); a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
  catch (e) { showImage(file); }
}
async function shareImage(file) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: T('title') }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  showToast('ui.shareFail', 3000); saveImage(file);
}

// ---------- settings: language, sound, export / import the save ----------
function saveCode() { const json = JSON.stringify({ app: 'parker-trip', exportedAt: new Date().toISOString(), save: S }); return 'PT1:' + btoa(unescape(encodeURIComponent(json))); }
function readSaveText(text) {
  text = (text || '').trim(); let obj;
  if (text.startsWith('PT1:')) obj = JSON.parse(decodeURIComponent(escape(atob(text.slice(4)))));
  else obj = JSON.parse(text);
  const s = migrateSave(obj && obj.app === 'parker-trip' ? obj.save : obj);
  if (!s || typeof s.dandelions !== 'number' || !Array.isArray(s.field)) throw new Error('bad');
  return s;
}
function renderSettings(body) {
  const row = (label, ...ctrls) => { const r = el('div', 'set-row'); r.append(el('span', 'set-label', label), ...ctrls); body.append(r); };
  const lang = el('button', 'pill btn', LANG === 'zh' ? 'English' : '中文'); lang.onclick = () => $('langBtn').click();
  const snd = el('button', 'pill btn', T(SFX.muted ? 'ui.soundOff' : 'ui.soundOn')); snd.onclick = () => $('muteBtn').click();
  row(T('ui.language'), lang); row(T('ui.sound'), snd);
  body.append(el('h3', 'sub', T('ui.save')), el('p', 'note', T('ui.save.note')));
  const exp = el('button', 'pill btn wide', T('ui.export.file'));
  exp.onclick = () => {
    try {
      const blob = new Blob([JSON.stringify({ app: 'parker-trip', exportedAt: new Date().toISOString(), save: S }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(blob); a.download = `parker-trip-save-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      status.textContent = T('ui.export.fileDone');
    } catch (e) { status.textContent = T('ui.export.fileFail'); }
  };
  const code = el('textarea', 'code'); code.id = 'saveCode'; code.readOnly = true; code.value = saveCode(); code.rows = 3;
  const copy = el('button', 'pill btn wide', T('ui.export.copy'));
  copy.onclick = () => {
    const done = () => status.textContent = T('ui.export.copied');
    const fallback = () => { code.focus(); code.select(); status.textContent = T('ui.export.selectAll'); };
    try { navigator.clipboard.writeText(code.value).then(done, fallback); } catch (e) { fallback(); }
  };
  body.append(exp, copy, code);
  body.append(el('h3', 'sub', T('ui.import')), el('p', 'note', T('ui.import.note')));
  const file = document.createElement('input'); file.type = 'file'; file.accept = '.json,.txt,application/json,text/plain'; file.id = 'saveFile'; file.className = 'file';
  const paste = el('textarea', 'code'); paste.id = 'savePaste'; paste.rows = 3; paste.placeholder = T('ui.import.paste');
  file.onchange = () => { const f = file.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { paste.value = r.result; status.textContent = T('ui.import.loaded'); }; r.readAsText(f); };
  let sure = false; const imp = el('button', 'pill btn wide', T('ui.import.go'));
  imp.onclick = () => {
    let s; try { s = readSaveText(paste.value); } catch (e) { status.textContent = T('ui.import.bad'); return; }
    if (!sure) { sure = true; imp.textContent = T('ui.import.sure'); status.textContent = T('ui.import.warn'); return; }
    S = s; writeSave(S); location.reload();
  };
  const status = el('p', 'note center'); status.setAttribute('role', 'status');
  body.append(file, paste, imp, status);
}

// ---------- debug panel (?debug=1) ----------
// opens with ?debug=1, #debug (works in the preview link), or 5 quick taps on the dandelion counter
const DBG_KEY = 'parker-trip-debug';
function debugOn() { try { return DEV.get('debug') === '1' || location.hash === '#debug' || localStorage.getItem(DBG_KEY) === '1'; } catch (e) { return false; } }
function wireDebugTaps() {
  let n = 0, t = 0;
  $('coins').addEventListener('click', () => {
    const now = performance.now(); n = now - t < 600 ? n + 1 : 1; t = now;
    if (n < 5) return; n = 0;
    const on = $('dbg').hidden; try { localStorage.setItem(DBG_KEY, on ? '1' : '0'); } catch (e) { }
    if (on) buildDebug(true); else { $('dbg').hidden = true; Clock.speed = 1; }
  });
}
function buildDebug(force) {
  if (!force && !debugOn()) return;
  const d = $('dbg'); d.hidden = false;
  if (d.dataset.built) return; d.dataset.built = '1';
  const row = el('div', 'dbg-row'); row.append(el('b', '', T('dbg.speed')));
  for (const sp of [1, 60, 600]) { const b = el('button', 'dbg-b', '×' + sp); b.dataset.sp = sp; b.onclick = () => { Clock.speed = sp; debugRefresh(); }; row.append(b); }
  const acts = el('div', 'dbg-row');
  const act = (k, f) => { const b = el('button', 'dbg-b', T(k)); b.onclick = f; acts.append(b); return b; };
  act('dbg.add', () => { S.dandelions += 50; writeSave(S); refreshCoins(); if (UI.panel) renderPanel(); });
  act('dbg.leave', () => { if (S.trip) return; if (!S.pack.food) S.pack.food = 'onigiri'; S.leaveAt = Clock.now(); worldTick(); });
  act('dbg.home', () => { if (!S.trip) return; S.trip.cards = S.trip.cards.filter(t => t <= Clock.now()); S.trip.returnAt = Clock.now(); worldTick(); });
  act('dbg.card', () => { const dest = S.trip ? S.trip.dest : DESTS[Math.floor(Math.random() * DESTS.length)].id; S.mail.push({ dest, at: Clock.now() }); writeSave(S); showToast('toast.mail', 3000); });
  let sure = false; const rb = act('dbg.reset', () => {
    if (!sure) { sure = true; rb.textContent = T('dbg.resetSure'); setTimeout(() => { sure = false; rb.textContent = T('dbg.reset'); }, 3000); return; }
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(CLOCK_KEY); } catch (e) { } window.onpagehide = null; S = null; location.reload();
  });
  const dates = el('div', 'dbg-row'); dates.append(el('b', '', T('dbg.date')));
  const di = document.createElement('input'); di.type = 'date'; di.id = 'dbgDate'; di.className = 'dbg-b';
  const jumpTo = t => { Clock.offset = t - Date.now(); worldTick(); };
  const go = el('button', 'dbg-b', T('dbg.jump')); go.onclick = () => { if (di.value) { const [y, m, dd] = di.value.split('-').map(Number); jumpTo(new Date(y, m - 1, dd, 20, 0).getTime()); } };
  const today = el('button', 'dbg-b', T('dbg.today')); today.onclick = () => { Clock.offset = 0; worldTick(); };
  dates.append(di, go, today);
  const fests = el('div', 'dbg-row');
  for (const f of FESTIVALS) { const b = el('button', 'dbg-b', T('fest.' + f.id)); b.onclick = () => { const y = new Date(Clock.now()).getFullYear(); let t = null; for (const yr of [y, y + 1, y + 2]) { t = festFirstDay(f.id, yr); if (t && t + 7 * 864e5 > Clock.now() - 864e5) break; } if (t) jumpTo(t + 18 * 3600000); }; fests.append(b); }
  const mt = el('button', 'dbg-b', T('dbg.meet')); mt.onclick = () => { const f = (S.trip && friendAt(S.trip.dest)) || (FRIENDS.find(f => !(S.friends[f.id] && S.friends[f.id].card)) || FRIENDS[Math.floor(Math.random() * FRIENDS.length)]).id; metFriend(f, Clock.now()).count++; S.mail.push({ dest: 'meet-' + f, meet: f, at: Clock.now() }); writeSave(S); showToast('toast.mail', 3000); }; fests.append(mt);
  const at = el('button', 'dbg-b', T('dbg.allToys')); at.onclick = () => { for (const it of ITEMS) if (it.cat === 'toy' && !S.toys.includes(it.id)) { S.toys.push(it.id); S.toyPos[it.id] = { ...TOY_SPOTS[it.id] }; } writeSave(S); if (UI.panel) renderPanel(); }; acts.append(at);
  const ft = el('button', 'dbg-b', T('dbg.friendToy')); ft.onclick = () => { const f = Object.keys(FRIEND_TOY).find(f => !S.toys.includes(FRIEND_TOY[f])) || 'cat', toy = FRIEND_TOY[f]; if (!S.toys.includes(toy)) { S.toys.push(toy); S.toyPos[toy] = { ...TOY_SPOTS[toy] }; } S.toyNote = { friend: f, toy }; writeSave(S); }; acts.append(ft);
  const ih = el('button', 'dbg-b', T('dbg.inhouse')); ih.onclick = () => { if (P.present) goInHouse(60); }; acts.append(ih);
  const hr = el('div', 'dbg-row'); hr.append(el('b', '', T('dbg.house')));
  for (const lv of [1, 2, 3]) { const b = el('button', 'dbg-b', String(lv)); b.onclick = () => { finishHouseBuild(); S.house = lv; S.houseSeen = lv; applyHouse(lv); writeSave(S); LAY = null; buildStatic(TOD); if (UI.panel) renderPanel(); }; hr.append(b); }
  const hb = el('button', 'dbg-b', T('dbg.houseFx')); hb.onclick = () => { if (HOUSEFX.on) return; const lv = houseLevel(), from = lv < HOUSE_MAX ? lv : lv - 1; S.house = from + 1; writeSave(S); startHouseBuild(from, from + 1); }; hr.append(hb);
  const fa = el('button', 'dbg-b', T('dbg.allFurn')); fa.onclick = () => { for (const f of FURN_SHOP) if (!S.furn[f.id] || f.id === 'frame') { S.furn[f.id] = (S.furn[f.id] || 0) + 1; furnBought(f.id); } for (const k of ['wall', 'floor']) for (const st of LOOKS[k]) if (st !== 'base') S.furn[k + ':' + st] = 1; writeSave(S); if (UI.panel) renderPanel(); }; hr.append(fa);
  const dr = el('button', 'dbg-b', T('dbg.decorReset')); dr.onclick = () => { if (DECO.on) endDecor(); S.decor = null; if (ROOMV.on) decorEnsure(); writeSave(S); }; hr.append(dr);
  const nr = el('div', 'dbg-row'); nr.append(el('b', '', T('book.title')));
  const nn = el('button', 'dbg-b', T('dbg.noteNow')); nn.onclick = () => { if (S.notes.waiting) { showToast('dbg.noteWaiting', 2000); return; } S.notes.nextAt = 0; if (!notesTick(Clock.now())) showToast('dbg.noteNone', 2500); else noteHint(); }; nr.append(nn);
  const na = el('button', 'dbg-b', T('dbg.notesOpen')); na.onclick = () => { S.notes.allOpen = true; writeSave(S); showToast('dbg.notesOpenDone', 2000); }; nr.append(na);
  const nb = el('button', 'dbg-b', T('dbg.notesReset')); nb.onclick = () => { S.notes.got = []; S.notes.waiting = null; S.notes.nextAt = Clock.now() + 864e5; writeSave(S); }; nr.append(nb);
  const hs = el('button', 'dbg-b', T('dbg.houseSniff')); hs.onclick = () => { if (houseLevel() > 1) { S.houseSeen = houseLevel() - 1; writeSave(S); if (P.present) pickNext(); } }; hr.append(hs);
  const rr = el('div', 'dbg-row'); rr.append(el('b', '', T('dbg.room')));     // Parker in his room (stage 6)
  const inRoom = fn => () => { if (!ROOMV.on || !P.inRoom || !P.present) return toastText(T('dbg.roomNeed'), 2200); P.onBed = false; if (fn() === false) toastText(T('dbg.roomNone'), 2200); };
  for (const [k, fn] of [['dbg.sill', () => lookOut()], ['dbg.roll', () => rugRoll()], ['dbg.cushion', () => { const c = decorItems().find(r => r.id === 'cushion'); if (!c) return false; roomBed('nap', c); }], ['dbg.fresh', () => { const it = decorItems().filter(r => SHOP_FURN.includes(r.id) || isSmall(r.id)).pop(); if (!it) return false; markFresh(it); pickNext(); }]]) { const b = el('button', 'dbg-b', T(k)); b.onclick = inRoom(fn); rr.append(b); }
  for (const [k, m, t] of [['dbg.yawn', 'yawn', 'yawnTime'], ['dbg.stretch', 'stretch', 'stretchTime'], ['dbg.spin', 'strut', null]]) { const b = el('button', 'dbg-b', T(k)); b.onclick = () => { if (!P.present) return; if (m === 'strut') { if (S.wardrobe.on) strut(); } else setMode(m, HABITS[t]); }; rr.append(b); }   // dress-up step 2: try the new moves
  const fa2 = el('button', 'dbg-b', T('dbg.allFits')); fa2.onclick = () => { for (const o of OUTFIT_SHOP) { if (o.been) S.been[o.been] = S.been[o.been] || Clock.now(); if (!outfitOwned(o.id)) S.wardrobe.owned.push(o.id); } if (!S.furn.wardrobe) { S.furn.wardrobe = 1; furnBought('wardrobe'); } writeSave(S); if (UI.panel) renderPanel(); }; rr.append(fa2);   // dress-up: every outfit, and the wardrobe
  const ml = el('button', 'dbg-b', T('dbg.melt')); ml.onclick = () => { const m = S.snowman; if (m && !m.twig) { m.meltFrom = Clock.now() - MELT_MS * 0.6; m.melt = 0.6; } }; acts.append(ml);
  const vr = el('div', 'dbg-row'); vr.append(el('b', '', T('dbg.visit')));
  for (const v of ['sparrow', 'cat', 'squirrel']) { const b = el('button', 'dbg-b', T('vis.' + v)); b.onclick = () => { VIS.on = false; startVisit(v, true); }; vr.append(b); }
  const off = el('button', 'dbg-b', T('dbg.away8')); off.onclick = () => { S.lastGiftAt = 0; const n = offlineVisits(Clock.now() - 8 * 3600000, Clock.now()); showToast(n ? 'toast.giftsWaiting' : 'dbg.noneLeft', 3000); }; vr.append(off);
  const fr = el('button', 'dbg-b', T('dbg.festReset')); fr.onclick = () => { S.festGot = {}; S.festPending = null; P.carrying = false; writeSave(S); worldTick(); }; fests.append(fr);
  // season / weather override (stage 3)
  const wxr = el('div', 'dbg-row');
  const pick = (label, key, opts) => {
    const sel = document.createElement('select'); sel.className = 'dbg-b';
    for (const [v, t] of [['', T('dbg.auto')], ...opts]) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
    sel.value = WX_FORCE[key] || ''; sel.onchange = () => { WX_FORCE[key] = sel.value; saveWxForce(); wxCheck(); debugRefresh(); };
    wxr.append(el('b', '', T(label)), sel);
  };
  pick('dbg.season', 'season', SEASONS.map(k => [k, T('season.' + k)]));
  pick('dbg.weather', 'kind', [...WEATHER_KINDS.map(k => [k, T('wx.' + k)]), ['heavy', T('wx.heavy')]]);
  { const sel = document.createElement('select'); sel.className = 'dbg-b';      // music: audition a time of day (music only)
    for (const [v, t] of [['', T('dbg.auto')], ['morning', T('dbg.tod.morning')], ['day', T('dbg.tod.day')], ['dusk', T('dbg.tod.dusk')], ['night', T('dbg.tod.night')]]) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
    sel.value = SFX.todForce || ''; sel.onchange = () => { SFX.unlock(); SFX.todForce = sel.value; debugRefresh(); }; wxr.append(el('b', '', T('dbg.music')), sel); }
  const pr = el('div', 'dbg-row'); pr.append(el('b', '', T('dbg.pals')));
  for (const k of PALS.order) {
    const sel = document.createElement('select'); sel.className = 'dbg-b'; sel.setAttribute('aria-label', T('vis.' + k));
    for (let lv = 0; lv <= 3; lv++) { const o = document.createElement('option'); o.value = lv; o.textContent = `${T('vis.' + k)} ${T('dbg.pal.' + lv)}`; sel.append(o); }
    sel.value = palLv(k); sel.onchange = () => { palSetLevel(k, +sel.value); if (UI.panel) renderPanel(); }; pr.append(sel);
  }
  const dsh = el('button', 'dbg-b', T('dbg.dishes')); dsh.onclick = () => { for (const k of PALS.order) { if (S.dishes[k]) continue; const id = PALS.snack[k]; S.inv[id] = (S.inv[id] || 0) + 1; putDish(id); } }; pr.append(dsh);
  const hun = el('button', 'dbg-b', T('dbg.hungry')); hun.onclick = () => { for (const k of PALS.order) { S.pals[k].today = 0; } writeSave(S); }; pr.append(hun);
  const hm = el('div', 'dbg-row'); hm.append(el('b', '', T('dbg.homes')));
  for (const k of PALS.order) { const b = el('button', 'dbg-b', T('vis.' + k) + ' ' + T('dbg.moveIn')); b.onclick = () => { if (houseLevel() < 3) { finishHouseBuild(); S.house = 3; S.houseSeen = 3; applyHouse(3); LAY = null; buildStatic(TOD); } palSetLevel(k, 3); delete S.homes[k]; VIS.on = false; MOVEIN.on = false; if (moveInCan()) startMoveIn(k); else { Object.assign(MOVEIN, { on: true, k, x: moveInSpot()[0], d: moveInSpot()[1], phase: 'wait', done: false }); moveInDone(); } }; hm.append(b); }
  const hr0 = el('button', 'dbg-b', T('dbg.homesReset')); hr0.onclick = () => { S.homes = {}; for (const id of ['sqnest', 'catbed']) { S.furn[id] = 0; if (S.decor) { S.decor.items = S.decor.items.filter(r => r.id !== id); delete S.decor.seen[id]; } } writeSave(S); if (UI.panel) renderPanel(); }; hm.append(hr0);
  d.append(el('div', 'dbg-title', T('dbg.title')), row, acts, dates, fests, wxr, vr, pr, hm, hr, rr, el('div', 'dbg-status'));
  d.insertBefore(nr, d.querySelector('.dbg-status'));
  window.debugRefresh = () => {
    d.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', +b.dataset.sp === Clock.speed));
    try { localStorage.setItem(CLOCK_KEY, String(Clock.offset)); } catch (e) { }
    const now = Clock.now(), m = t => Math.max(0, Math.round((t - now) / 60000)) + ' min';
    const st = S.trip ? `${S.trip.dest} · home in ${m(S.trip.returnAt)} · cards ${S.trip.cards.length}` : S.leaveAt ? `leaves in ${m(S.leaveAt)}` : 'home';
    const fe = activeFestivals(now).map(f => f.id).join('+');
    const w = WX ? ` · ${T('season.' + WX.season)} ${T(WX.heavy ? 'wx.heavy' : 'wx.' + WX.kind)}${WX.hot ? ' 🔥' : ''}` : '';
    const mu = SFX.amb && SFX.amb.m ? ` · ♪ ${T('season.' + SFX.amb.season)}${SFX.amb.m.night ? ' 🌙' : ''} ×${SFX.amb.m.tempo.toFixed(2)}` : '';
    d.querySelector('.dbg-status').textContent = `${new Date(now).toLocaleString()} · ${st} · mail ${S.mail.length}${fe ? ' · 🎉 ' + fe : ''}${S.festPending ? ' (pending)' : ''}${w}${mu}`;
  };
  debugRefresh();
}

// the house card at the top of his house panel: the house he lives in, and the next one, built with dandelions.
// Never a timer, never a nag: if there aren't enough dandelions yet, it just says how many more.
function houseCard() {
  const lv = houseLevel(), next = lv < HOUSE_MAX ? lv + 1 : 0, card = el('div', 'house-card');
  const pic = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 104, H = 76;
  pic.width = W * dpr; pic.height = H * dpr; pic.style.width = W + 'px'; pic.style.height = H + 'px';
  const x = pic.getContext('2d'); x.scale(dpr, dpr); ART.paint('ui.houseThumb', x, next || lv, W, H);
  const txt = el('div', 'house-text');
  txt.append(el('div', 'house-now', T('ui.house.now', LANG, { name: T('house.' + lv) })));
  if (!next) { txt.append(el('div', 'item-desc', T('ui.house.max'))); card.append(pic, txt); return card; }
  const price = HOUSES[next].price, short = price - S.dandelions;
  txt.append(el('div', 'item-name', T('ui.house.next', LANG, { name: T('house.' + next) })), el('div', 'item-desc', T('house.' + next + '.desc')));
  const btn = el('button', 'pill btn buy house-buy' + (short > 0 ? ' poor' : '')), cost = el('span', 'price');
  cost.append(coinMini(), document.createTextNode(price)); btn.append(cost, document.createTextNode(' ' + T('ui.house.build')));
  let sure = false;
  btn.onclick = () => {
    if (short > 0) { toastText(T('ui.house.short', LANG, { n: short }), 2600); return; }
    if (!sure) { sure = true; btn.textContent = T('ui.house.sure'); btn.classList.add('sure'); setTimeout(() => { if (btn.isConnected && UI.panel === 'shelf') renderPanel(); }, 3500); return; }
    closePanel(); upgradeHouse();
  };
  txt.append(btn);
  if (short > 0) txt.append(el('div', 'house-short', T('ui.house.short', LANG, { n: short })));
  card.append(pic, txt); return card;
}
