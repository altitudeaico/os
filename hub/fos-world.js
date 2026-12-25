/* ══════════════════════════════════════════════════════════════
   WORLDS: the TV screen shared by Elsie's World and Emma's World.

   One stage, rows underneath. The stage follows whatever is highlighted.
   Up/Down change row, Left/Right move along it, OK opens, Back steps out.
   Everything opened from a row is full screen (a "panel"); Back returns to
   the same card. What each girl has is in fos-elsie.js and fos-emma.js.
   Pictures and styles: hub/worlds. Notes: docs/worlds-tv.md.
   ══════════════════════════════════════════════════════════════ */
(function (g) {
'use strict';
var API = 'https://fypwabbhxnnwcpfjwrda.supabase.co/rest/v1/';
var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5cHdhYmJoeG5ud2NwZmp3cmRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1NDg3ODUsImV4cCI6MjEwNDEyNDc4NX0.BwzgTd8_-lxENXnTu9ukxnHsgh3diguZbJPnzzC7XD4';
var POLL_MS = 25000, IDLE_MS = 120000, PHOTO_MS = 8000, SETTLE_MS = 300;
var defs = {}, W = null;

/* ── small helpers ── */
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function wrap(i, n) { return ((i % n) + n) % n; }
function time(t) { if (!isFinite(t) || t < 0) t = 0; var s = Math.floor(t % 60); return Math.floor(t / 60) + ':' + (s < 10 ? '0' : '') + s; }
function length(s) { s = Math.round(s || 0); return !s ? '' : s < 60 ? s + ' seconds' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' sec' : ''); }
function play(m) { var p = m.play(); if (p && p.catch) p.catch(function () {}); }
/* Smaller copies where we have them. The original is the fallback if one is missing. */
function light(u, small) {
  u = String(u || '');
  var m = /\/hub\/assets\/emma\/emma-(\d\d)\.png$/.exec(u);
  if (m) return '/hub/worlds/emma/photo-' + m[1] + (small ? '-s' : '') + '.jpg';
  if (small && /\/hub\/assets\/elsie\/events\/.+-full\.jpg$/.test(u)) return u.replace(/-full\.jpg$/, '.jpg');
  return u;
}
function setImg(img, u, small) {
  var first = light(u, small);
  img.onerror = first !== u ? function () { img.onerror = null; img.src = u; } : null;
  img.src = first;
}
/* null = could not be read, so whatever is on screen stays. */
function get(path) {
  return fetch(API + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { return Array.isArray(j) ? j : null; })
    .catch(function () { return null; });
}
function reels(world) {
  return get('watch_catalog?select=id,title,video_url,poster_url,duration_seconds&kind=eq.edit&worlds=cs.%7B' + world + '%7D&order=dated_at.desc,title.asc');
}
/* The remote, the phone simulator and a keyboard all end up as these words. */
function word(key, code) {
  if (code === 4 || code === 27 || code === 461 || key === 'Escape' || key === 'GoBack' || key === 'BrowserBack') return 'back';
  if (key === 'ArrowLeft' || code === 37) return 'left';
  if (key === 'ArrowRight' || code === 39) return 'right';
  if (key === 'ArrowUp' || code === 38) return 'up';
  if (key === 'ArrowDown' || code === 40) return 'down';
  if (key === 'Enter' || key === 'OK' || code === 13 || code === 23 || code === 66) return 'ok';
  if (key === 'MediaPlayPause' || key === 'MediaPlay' || key === 'MediaPause' || code === 179 || code === 85) return 'playpause';
  if (key === 'MediaTrackNext' || code === 176) return 'next';
  if (key === 'MediaTrackPrevious' || code === 177) return 'prev';
  return '';
}

/* ══ OPEN / CLOSE ══ */
function open(id, opts) {
  opts = opts || {};
  if (W && W.id === id && W.root.style.display !== 'none') { refresh(); return Promise.resolve(); }
  if (W) close(W.id);
  var def = defs[id], root = document.getElementById(def.viewId);
  if (!root) { root = document.createElement('div'); root.id = def.viewId; document.body.appendChild(root); }
  root.className = 'fw fw-' + id + ' fw-enter';
  root.style.cssText = 'position:fixed;inset:0;z-index:500;overflow:hidden;display:block;';
  root.innerHTML = '';
  var w = W = { id: id, def: def, root: root, opened: Date.now(), touched: Date.now(), data: null, rows: [], r: 0, cols: {}, top: false,
    panel: null, timers: [], stageTimer: null, layer: 0, stageKey: '',
    music: { list: [], i: 0, audio: null, playing: false, chosen: false } };
  _inDestination = true;
  build(w);
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('fw-enter'); }); });
  w.timers.push(setInterval(function () { tick(w); }, 5000), setInterval(refresh, POLL_MS));
  tick(w);
  if (opts.action === 'film' && def.film) playFilm(def.film);
  return load(w).then(function () { if (W === w && opts.focus) focusId(opts.focus); });
}
function close(id) {
  if (!W || (id && W.id !== id)) return;
  var w = W;
  endPanel(w);
  W = null;
  w.timers.forEach(clearInterval); clearTimeout(w.stageTimer);
  if (w.music.audio) { w.music.audio.pause(); w.music.audio.removeAttribute('src'); w.music.audio = null; }
  w.root.innerHTML = '';
}
function leave() {
  var w = W; if (!w) return;
  close(w.id); w.root.style.display = 'none'; _inDestination = false; w.def.exit();
}
function load(w) {
  return w.def.load(get, reels).then(function (fresh) {
    if (W !== w) return;
    var next = Object.assign({}, w.data || {});
    Object.keys(fresh).forEach(function (k) { if (fresh[k] || !next[k]) next[k] = fresh[k] || []; });
    var same = w.data && JSON.stringify(w.data) === JSON.stringify(next);
    w.data = next;
    if (same) return;
    songs(w, next.music || []);
    if (w.panel) w.stale = true; else rows(w);
  });
}
function refresh() { if (W) load(W); }
function busy() { return !!W && !!((W.panel && W.panel.busy) || (W.music.playing && W.music.chosen)); }

/* ══ THE SCREEN ══ */
function build(w) {
  var root = w.root, stage = el('div', 'fw-stage');
  w.scene = el('div', 'fw-scene'); var si = el('img'); si.src = w.def.scene; si.alt = ''; w.scene.appendChild(si);
  w.layers = [el('div', 'fw-layer'), el('div', 'fw-layer')];
  stage.append(w.scene, w.layers[0], w.layers[1], el('div', 'fw-shade'));
  var motes = el('div', 'fw-motes');
  for (var i = 0; i < 14; i++) { var m = el('i'); m.style.cssText = 'left:' + (38 + (i * 37) % 60) + '%;top:' + (8 + (i * 53) % 62) + '%;animation-delay:-' + (i * 1.3).toFixed(1) + 's;animation-duration:' + (7 + i % 5 * 1.6).toFixed(1) + 's;'; motes.appendChild(m); }
  stage.appendChild(motes);

  var ui = w.ui = el('div', 'fw-ui'), bar = el('div', 'fw-bar');
  w.pill = el('div', 'fw-pill'); w.pill.hidden = true;
  var eq = el('span', 'fw-eq'); eq.append(el('b'), el('b'), el('b'));
  w.pillText = el('span', 'fw-pill-text'); w.pill.append(eq, w.pillText);
  w.pill.addEventListener('click', function () { w.top = true; paint(w); nowPlaying(); });
  w.clock = el('div', 'fw-clock');
  bar.append(el('div', 'fw-name', w.def.name), w.pill, w.clock);
  w.hero = el('div', 'fw-hero'); w.title = el('div', 'fw-title'); w.meta = el('div', 'fw-meta');
  w.cue = el('div', 'fw-cue'); w.cueText = el('span'); w.cue.append(el('b', '', 'OK'), w.cueText);
  w.hero.append(w.title, w.meta, w.cue);
  w.rail = el('div', 'fw-rows');
  ui.append(w.rail, w.hero, bar);
  root.append(stage, ui);
}
function tick(w) {
  var d = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes();
  var t = h + ':' + (m < 10 ? '0' : '') + m;
  if (w.clock.textContent !== t) w.clock.textContent = t;
  if (w.panel && w.panel.clock) w.panel.clock.textContent = t;
  if (!w.panel && w.data && (w.data.photos || []).length && Date.now() - w.touched > IDLE_MS) photos(w.data.photos, 0, true);
}
function current(w) { var row = w.rows[w.r]; return row ? row.items[w.cols[row.id] || 0] : null; }

function rows(w) {
  var keepRow = w.rows[w.r] && w.rows[w.r].id, keep = current(w), old = w.rows;
  w.rows = w.def.rows(w.data).filter(function (r) { return r.items.length; });
  w.rail.innerHTML = '';
  w.rows.forEach(function (row, r) {
    var box = el('div', 'fw-row fw-' + row.shape), track = el('div', 'fw-track');
    box.append(el('div', 'fw-label', row.title), track);
    row.items.forEach(function (it, c) {
      var card = el('div', 'fw-card'), pic = el('div', 'fw-pic'), img = el('img'); img.alt = '';
      pic.appendChild(img);
      if (row.named) pic.appendChild(el('div', 'fw-card-name', it.title));
      card.appendChild(pic); track.appendChild(card);
      card.addEventListener('click', function () { w.touched = Date.now(); w.top = false; w.r = r; w.cols[row.id] = c; paint(w); it.run(); });
      it.card = card; it.imgEl = img;
    });
    w.rail.appendChild(box); row.box = box; row.track = track;
  });
  if (old.length) {
    var at = w.rows.findIndex(function (r) { return r.id === keepRow; }); w.r = at < 0 ? 0 : at;
    var row = w.rows[w.r], c = row && keep ? row.items.findIndex(function (i) { return i.id === keep.id; }) : 0;
    if (row) w.cols[row.id] = Math.max(0, c);
  }
  w.stageKey = '';
  paint(w);
}
function focusId(id) {
  var w = W; if (!w) return;
  w.rows.some(function (row, r) { var c = row.items.findIndex(function (i) { return i.id === id; }); if (c < 0) return false; w.r = r; w.cols[row.id] = c; w.top = false; paint(w); return true; });
}

/* Moves the highlight, the rows and the stage to match w.r / w.cols / w.top. */
function paint(w) {
  w.pill.classList.toggle('on', w.top);
  w.rows.forEach(function (row, r) {
    var c = clamp(w.cols[row.id] || 0, 0, row.items.length - 1), here = r === w.r;
    w.cols[row.id] = c;
    row.box.classList.toggle('now', here);
    row.box.classList.toggle('gone', r < w.r);
    row.items.forEach(function (it, i) {
      it.card.classList.toggle('on', here && !w.top && i === c);
      if (!it.imgEl.src && it.img && Math.abs(r - w.r) <= 1 && Math.abs(i - c) <= 9) setImg(it.imgEl, it.img, true);
    });
    if (!here) return;
    var card = row.items[c].card, prev = c ? row.items[c - 1].card : null;
    var last = row.items[row.items.length - 1].card, space = row.track.clientWidth - 2 * row.items[0].card.offsetLeft;
    var max = Math.max(0, last.offsetLeft + last.offsetWidth - row.items[0].card.offsetLeft - space);
    var x = clamp((prev || card).offsetLeft - row.items[0].card.offsetLeft, 0, max);
    if (row.items.length * card.offsetWidth <= space) x = 0;
    row.track.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
    w.rail.style.transform = 'translate3d(0,' + (-(row.box.offsetTop + row.box.offsetHeight)) + 'px,0)';
  });
  var it = current(w);
  if (!it) { w.hero.classList.add('empty'); return; }
  w.hero.classList.remove('empty');
  var row = w.rows[w.r], key = row.id + '/' + it.id;
  w.root.classList.toggle('fw-low', row.shape !== 'wide');
  if (key === w.stageKey) return;
  w.stageKey = key;
  w.title.textContent = it.title;
  w.meta.textContent = [it.meta, row.items.length > 1 && row.count ? (w.cols[row.id] + 1) + ' of ' + row.items.length : ''].filter(Boolean).join('  \u00b7  ');
  w.cueText.textContent = it.verb;
  w.hero.classList.remove('in'); void w.hero.offsetWidth; w.hero.classList.add('in');
  // The big picture waits until the highlight settles, so holding an arrow stays quick.
  clearTimeout(w.stageTimer);
  w.stageTimer = setTimeout(function () { stage(w, row.scene ? null : it); }, row.scene ? 0 : 220);
}
function stage(w, it) {
  if (W !== w) return;
  w.root.classList.toggle('fw-scene-off', !!it);
  if (!it || !(it.art || it.img)) { w.layers.forEach(function (l) { l.classList.remove('on'); }); return; }
  var url = it.art || it.img, key = w.stageKey, img = new Image();
  img.onload = function () {
    if (W !== w || w.stageKey !== key) return;
    var next = w.layers[w.layer = 1 - w.layer], prev = w.layers[1 - w.layer];
    next.className = 'fw-layer ' + (it.hang ? 'hang' : img.naturalWidth > img.naturalHeight * 1.25 ? 'full' : 'tall');
    next.innerHTML = ''; img.className = ''; next.appendChild(img);
    void next.offsetWidth; next.classList.add('on'); prev.classList.remove('on');
  };
  var first = light(url), tried = first === url;
  img.onerror = function () { if (!tried) { tried = true; img.src = url; } };
  img.src = first;
}

/* ══ REMOTE ══ */
function keys(id, key, code) {
  var w = W; if (!w || w.id !== id) return false;
  var k = word(key, code), wasIdle = w.panel && w.panel.idle;
  w.touched = Date.now();
  // The press that skipped the intro must not also open the first card.
  if (w.touched - w.opened < SETTLE_MS) return true;
  if (w.panel && w.panel.raw) return w.panel.raw(key, code);
  if (!k && !wasIdle) return false;
  if (wasIdle) { endPanel(w); return true; }
  if (w.panel) { if (k === 'back') endPanel(w); else w.panel.keys(k); return true; }
  if (k === 'back') { leave(); return true; }
  if (k === 'playpause') { toggleMusic(); return true; }
  if (k === 'next' || k === 'prev') { playSong(w.music.i + (k === 'next' ? 1 : -1)); return true; }
  if (!w.rows.length) return true;
  if (w.top) {
    if (k === 'ok') { nowPlaying(); return true; }
    if (k === 'down') { w.top = false; paint(w); }
    return true;
  }
  var row = w.rows[w.r], c = w.cols[row.id] || 0;
  if (k === 'ok') { current(w).run(); return true; }
  if (k === 'left' || k === 'right') {
    var n = c + (k === 'left' ? -1 : 1);
    if (n < 0 || n >= row.items.length) { nudge(row.items[c].card, k); return true; }
    w.cols[row.id] = n;
  } else if (k === 'down') {
    if (w.r === w.rows.length - 1) { nudge(row.items[c].card, k); return true; }
    w.r++;
  } else if (k === 'up') {
    if (w.r > 0) w.r--; else if (!w.pill.hidden) w.top = true;
  }
  paint(w);
  return true;
}
/* A small push back at the end of a row, so a press never seems to be ignored. */
function nudge(card, dir) { var c = 'nudge-' + dir; card.classList.remove(c); void card.offsetWidth; card.classList.add(c); setTimeout(function () { card.classList.remove(c); }, 260); }

/* ══ FULL-SCREEN PANELS ══ */
function panel(cls, opts) {
  var w = W; if (w.panel) endPanel(w, true);
  var p = Object.assign({ el: el('div', 'fw-panel ' + cls), keys: function () {}, end: null, busy: false }, opts || {});
  w.root.appendChild(p.el); w.root.classList.add('fw-open'); w.panel = p;
  return p;
}
function endPanel(w, swap) {
  var p = w.panel; if (!p) return;
  w.panel = null; w.touched = Date.now();
  if (p.end) p.end();
  if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
  if (swap || W !== w) return;
  w.root.classList.remove('fw-open');
  if (w.stale) { w.stale = false; rows(w); }
}
/* Shows the words over a film or photo, then lets them go again. */
function fader(node, ms, hold) {
  var t = null;
  function show() { node.classList.remove('off'); clearTimeout(t); t = setTimeout(function () { if (!hold || !hold()) node.classList.add('off'); }, ms); }
  show.stop = function () { clearTimeout(t); };
  return show;
}
/* A film or a run of reels. Reels roll on to the next one and round again. */
function video(list, start, film) {
  var w = W, resume = hush(w), v = null, i = 0, stateT = null;
  var p = panel('fw-video' + (film ? ' film' : ''), { busy: true });
  var glow = el('img', 'fw-glow'), hold = el('div', 'fw-screen'), info = el('div', 'fw-info'), t = el('div', 'fw-title'), m = el('div', 'fw-meta');
  var line = el('div', 'fw-line'), fill = el('i'), times = el('div', 'fw-times'), now = el('span', '', '0:00'), end = el('span'), state = el('div', 'fw-state');
  line.appendChild(fill); times.append(now, end); info.append(t, m, line, times);
  var next = el('div', 'fw-next'), nextPic = el('img'), nextName = el('div', 'fw-next-name');
  next.append(el('div', 'fw-label', 'Up next'), nextPic, nextName);
  p.el.append(glow, hold, info, state); if (!film && list.length > 1) p.el.appendChild(next);
  var show = fader(p.el, film ? 3500 : 5000, function () { return !v || v.paused; });
  function start_(n) {
    i = wrap(n, list.length); var r = list[i], nx = list[wrap(i + 1, list.length)];
    if (v) { v.onended = v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); }
    hold.innerHTML = ''; v = document.createElement('video');
    v.setAttribute('playsinline', ''); v.preload = 'auto'; if (r.poster) v.poster = r.poster; v.src = r.src;
    glow.style.display = r.poster ? '' : 'none'; if (r.poster) glow.src = r.poster;
    t.textContent = r.title; m.textContent = film ? '' : (i + 1) + ' of ' + list.length;
    end.textContent = r.seconds ? time(r.seconds) : ''; fill.style.transform = 'scaleX(0)';
    if (nx && nx.poster) nextPic.src = nx.poster; nextName.textContent = nx ? nx.title : '';
    v.ontimeupdate = function () { if (!v || !v.duration) return; fill.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'; now.textContent = time(v.currentTime); end.textContent = time(v.duration); };
    v.onended = function () { if (film) { if (w.panel === p) endPanel(w); } else start_(i + 1); };
    v.onerror = function () { m.textContent = 'This one won\u2019t play just now. Press Back.'; p.el.classList.remove('off'); };
    hold.appendChild(v); play(v); show();
  }
  function flash(sym) { state.className = 'fw-state ' + sym; void state.offsetWidth; state.classList.add('go'); clearTimeout(stateT); stateT = setTimeout(function () { state.classList.remove('go'); }, 700); }
  p.keys = function (k) {
    if (k === 'ok' || k === 'playpause') { if (v.paused) { play(v); flash('play'); } else { v.pause(); flash('pause'); } show(); }
    else if (k === 'left' || k === 'right' || k === 'prev' || k === 'next') {
      var d = k === 'left' || k === 'prev' ? -1 : 1;
      if (film) { if (v.duration) v.currentTime = clamp(v.currentTime + d * 10, 0, v.duration - 0.2); show(); } else start_(i + d);
    } else show();
  };
  p.end = function () { show.stop(); clearTimeout(stateT); if (v) { v.onended = v.onerror = v.ontimeupdate = null; v.pause(); v.removeAttribute('src'); v.load(); } resume(); if (!film && list[i]) land(w, list[i].id); };
  start_(start || 0);
}
/* After reels, the highlight rests on the last one watched (if it is on this row). */
function land(w, id) { var row = w.rows[w.r]; if (!row || row.scene) return; var c = row.items.findIndex(function (x) { return x.id === id; }); if (c >= 0) { w.cols[row.id] = c; if (W === w) paint(w); } }
function playFilm(f) { video([f], 0, true); }
function playReels(list, i) { video(list.map(function (r) { return { id: 'reel-' + r.id, title: r.title || 'Reel', src: r.video_url, poster: r.poster_url, seconds: r.duration_seconds }; }), i, false); }

function photos(list, start, idle) {
  if (!list.length) return;
  var w = W, i = 0, paused = false, timer = null, side = 0;
  var p = panel('fw-photos' + (idle ? ' idle' : ''), { idle: !!idle });
  var layers = [el('div', 'fw-shot'), el('div', 'fw-shot')], count = el('div', 'fw-count');
  p.el.append(layers[0], layers[1]);
  if (idle) { p.clock = el('div', 'fw-bigclock', w.clock.textContent); p.el.append(p.clock); } else p.el.appendChild(count);
  var show = fader(p.el, 3000, function () { return paused; });
  function go(n, manual) {
    i = wrap(n, list.length); var want = i, img = new Image(), u = list[i], tried = light(u) === u;
    img.onload = function () {
      if (w.panel !== p || want !== i) return;
      side = 1 - side; var on = layers[side];
      on.className = 'fw-shot ' + (img.naturalWidth > img.naturalHeight * 1.25 ? 'full' : 'tall');
      on.innerHTML = ''; on.appendChild(img); void on.offsetWidth; on.classList.add('on'); layers[1 - side].classList.remove('on');
    };
    img.onerror = function () { if (!tried) { tried = true; img.src = u; } };
    img.src = light(u);
    count.textContent = (i + 1) + ' of ' + list.length + (paused ? '  \u00b7  Paused' : '');
    if (manual) show();
    clearInterval(timer); if (!paused && list.length > 1) timer = setInterval(function () { go(i + 1); }, PHOTO_MS);
  }
  p.keys = function (k) {
    if (k === 'left' || k === 'prev') go(i - 1, true);
    else if (k === 'right' || k === 'next') go(i + 1, true);
    else if (k === 'ok' || k === 'playpause') { paused = !paused; go(i, true); }
  };
  p.end = function () { clearInterval(timer); show.stop(); if (!idle) land(w, 'photo-' + i); };
  go(start || 0, true);
}
/* One painting at a time on a plain wall, with its name. */
function gallery(list, start) {
  var w = W, i = 0, p = panel('fw-gallery'), frame = el('div', 'fw-frame'), words = el('div', 'fw-words');
  p.el.append(frame, words);
  function go(n) {
    i = wrap(n, list.length); var a = list[i], img = el('img'); img.alt = a.title || 'Painting'; setImg(img, a.url);
    frame.innerHTML = ''; frame.appendChild(img);
    words.innerHTML = ''; words.append(el('div', 'fw-title', a.title || 'Painting'));
    if (a.caption) words.append(el('div', 'fw-story', a.caption));
    words.append(el('div', 'fw-meta', (i + 1) + ' of ' + list.length));
    p.el.classList.remove('in'); void p.el.offsetWidth; p.el.classList.add('in');
  }
  p.keys = function (k) { if (k === 'left') go(i - 1); else if (k === 'right' || k === 'ok') go(i + 1); };
  p.end = function () { land(w, 'art-' + i); };
  go(start || 0);
}
/* A plan for the day: big rows, one highlighted. */
function plan(title, sub, list) {
  var i = 0, p = panel('fw-plan'), head = el('div', 'fw-words'), box = el('div', 'fw-lines'), inner = el('div');
  head.append(el('div', 'fw-title', title), el('div', 'fw-meta', sub)); box.appendChild(inner); p.el.append(head, box);
  var lines = list.map(function (x) { var r = el('div', 'fw-lineitem'); r.append(el('b', '', x.time_label), el('span', '', x.activity)); inner.appendChild(r); return r; });
  function go(n) { i = clamp(n, 0, lines.length - 1); lines.forEach(function (l, x) { l.classList.toggle('on', x === i); });
    var y = clamp(lines[i].offsetTop - box.clientHeight / 2, 0, Math.max(0, inner.offsetHeight - box.clientHeight)); inner.style.transform = 'translate3d(0,' + (-y) + 'px,0)'; }
  p.keys = function (k) { if (k === 'up') go(i - 1); else if (k === 'down') go(i + 1); };
  if (lines.length) go(0);
}
function cubiverse() {
  var w = W; if (!g.FOSCubiverse) return;
  var resume = hush(w), p = panel('fw-game', { busy: true });
  p.raw = function (key, code) { return g.FOSCubiverse.keys(key, code); };
  p.end = function () { g.FOSCubiverse.close(); resume(); };
  w.def.cubiverse(p.el, function () { if (w.panel === p) endPanel(w); });
}

/* ══ MUSIC ══ one player for the whole World; it carries on between rows and photos. */
function songs(w, list) {
  var m = w.music, was = m.list[m.i], first = !m.audio;
  m.list = list; w.pill.hidden = !list.length;
  if (!list.length) return;
  var at = was ? list.findIndex(function (s) { return s.url === was.url; }) : 0; m.i = at < 0 ? 0 : at;
  if (first) {
    var a = m.audio = new Audio(); a.volume = 0.6;
    a.onplay = a.onpause = function () { m.playing = !a.paused; musicPaint(w); };
    a.onended = function () { playSong(m.i + 1, true); };
    a.onerror = function () { m.playing = false; musicPaint(w); };
    a.ontimeupdate = function () { if (w.panel && w.panel.time) w.panel.time(a); };
    a.src = list[m.i].url;
    if (w.def.musicOnArrival) { if (w.panel && w.panel.busy) w.musicAfter = true; else play(a); }
  }
  musicPaint(w);
}
function musicPaint(w) {
  var m = w.music, s = m.list[m.i]; if (!s) return;
  w.pill.classList.toggle('playing', m.playing);
  w.pillText.textContent = m.playing ? s.title || 'Music' : 'Music';
  if (w.panel && w.panel.song) w.panel.song();
}
function playSong(i, rolled) { var w = W, m = w && w.music; if (!m || !m.audio) return; m.i = wrap(i, m.list.length); if (!rolled) m.chosen = true; m.audio.src = m.list[m.i].url; play(m.audio); musicPaint(w); }
function toggleMusic() { var m = W && W.music; if (!m || !m.audio) return; if (m.audio.paused) { m.chosen = true; play(m.audio); } else m.audio.pause(); }
/* Quiet while something with its own sound is on. Returns the "carry on" step. */
function hush(w) { var a = w.music.audio, was = !!a && !a.paused; if (was) a.pause(); return function () { var b = w.music.audio, go = was || w.musicAfter; w.musicAfter = false; if (go && b && W === w) play(b); }; }
function cover(i) { var p = W.data.photos || []; return p.length ? p[i % p.length] : W.def.scene; }
function song(i) { playSong(i); nowPlaying(); }
function nowPlaying() {
  var w = W, m = w.music, at = 1; if (!m.list.length) return;
  var p = panel('fw-music'), pic = el('div', 'fw-cover'), img = el('img'), body = el('div', 'fw-words'), t = el('div', 'fw-title'), sub = el('div', 'fw-meta');
  var line = el('div', 'fw-line'), fill = el('i'), times = el('div', 'fw-times'), now = el('span', '', '0:00'), end = el('span', '', '');
  var ctl = el('div', 'fw-controls'), btn = [el('div', 'fw-btn prev'), el('div', 'fw-btn play'), el('div', 'fw-btn next')];
  var after = el('div', 'fw-story'), shown = -1;
  pic.appendChild(img); line.appendChild(fill); times.append(now, end); btn.forEach(function (b, i) { b.appendChild(el('i')); ctl.appendChild(b); b.addEventListener('click', function () { at = i; act(); mark(); }); });
  body.append(t, sub, line, times, ctl, after); p.el.append(pic, body);
  function mark() { btn.forEach(function (b, i) { b.classList.toggle('on', i === at); }); }
  function act() { if (at === 1) toggleMusic(); else playSong(m.i + (at ? 1 : -1)); }
  p.time = function (a) { if (a.duration) { fill.style.transform = 'scaleX(' + a.currentTime / a.duration + ')'; now.textContent = time(a.currentTime); end.textContent = time(a.duration); } };
  p.song = function () {
    p.el.classList.toggle('playing', m.playing);
    btn[1].className = 'fw-btn ' + (m.playing ? 'pause' : 'play') + (at === 1 ? ' on' : '');
    if (shown === m.i) return; shown = m.i;
    t.textContent = m.list[m.i].title || 'Song'; sub.textContent = (m.i + 1) + ' of ' + m.list.length; setImg(img, cover(m.i));
    after.textContent = m.list.length > 1 ? 'Next: ' + (m.list[wrap(m.i + 1, m.list.length)].title || 'Song') : '';
    fill.style.transform = 'scaleX(0)'; now.textContent = '0:00';
  };
  p.keys = function (k) {
    if (k === 'left' || k === 'right') { at = clamp(at + (k === 'left' ? -1 : 1), 0, 2); mark(); }
    else if (k === 'ok') act(); else if (k === 'playpause') toggleMusic(); else if (k === 'next' || k === 'prev') playSong(m.i + (k === 'next' ? 1 : -1));
  };
  p.end = function () { var row = w.rows[w.r]; if (row && row.id === 'songs') land(w, 'song-' + m.i); };
  p.song(); p.time(m.audio); mark();
}

/* ══ ROWS BOTH GIRLS HAVE ══ */
var make = {
  reels: function (list, title) { return { id: 'reels', title: title, shape: 'poster', count: true, items: list.map(function (r, i) { return { id: 'reel-' + r.id, title: r.title || 'Reel', meta: length(r.duration_seconds), img: r.poster_url, verb: 'Play', run: function () { playReels(list, i); } }; }) }; },
  photos: function (list, title) { return { id: 'photos', title: title, shape: 'photo', count: true, items: list.map(function (u, i) { return { id: 'photo-' + i, title: title, meta: '', img: u, verb: 'See it big', run: function () { photos(list, i); } }; }) }; },
  art: function (list, title) { return { id: 'art', title: title, shape: 'photo', count: true, items: list.map(function (a, i) { return { id: 'art-' + i, title: a.title || 'Painting', meta: '', img: a.thumb || a.url, art: a.url, hang: true, verb: 'Look closer', run: function () { gallery(list, i); } }; }) }; },
  songs: function (list, title) { return { id: 'songs', title: title, shape: 'song', named: true, count: true, items: list.map(function (s, i) { return { id: 'song-' + i, title: s.title || 'Song', meta: '', img: cover(i), verb: 'Play', run: function () { song(i); } }; }) }; }
};
g.FOSWorld = { define: function (id, def) { defs[id] = def; }, open: open, close: close, keys: keys, busy: busy, make: make, length: length,
  playFilm: playFilm, playReels: playReels, photos: photos, gallery: gallery, plan: plan, cubiverse: cubiverse, nowPlaying: nowPlaying, playSong: playSong,
  test: { light: light, word: word, state: function () { return W; } } };
})(window);
