/* ══════════════════════════════════════════════════════════════
   EMMA'S WORLD — widget/expand grammar on FOSFocus + FOSNav
   Views: emma-main -> emma-today | emma-playlist | emma-photo
   Grammar: FOCUS -> OK opens -> interact -> BACK collapses.
   ══════════════════════════════════════════════════════════════ */

// Shared destination flag (read by surface.js keydown handler)
var _inDestination = false;

const EMMA_API = 'https://fypwabbhxnnwcpfjwrda.supabase.co/rest/v1';
const EMMA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5cHdhYmJoeG5ud2NwZmp3cmRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1NDg3ODUsImV4cCI6MjEwNDEyNDc4NX0.BwzgTd8_-lxENXnTu9ukxnHsgh3diguZbJPnzzC7XD4';

const EMMA_FALLBACK_PHOTOS = [
  'https://olatoyefamily.com/hub/assets/emma/emma-01.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-02.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-03.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-04.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-05.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-06.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-07.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-08.png',
  'https://olatoyefamily.com/hub/assets/emma/emma-09.png',
];

var emmaState = {
  photos: [], music: [], itinerary: [],
  slideIdx: 0, slideTimer: null,
  musicIdx: 0, audio: null, playing: false,
  clockTimer: null, pollTimer: null,
  focus: null, nav: null,
  todaySel: 0, playlistSel: 0,
  film: null, filmWasPlaying: false, filmPoke: null,
  reels: [], reelIdx: -1, reelVideo: null, reelWasPlaying: false,
};

const EMMA_FILM_URL = 'https://olatoyefamily.com/emma5/assets/emma-five-today.mp4';
const EMMA_FILM_POSTER = 'https://olatoyefamily.com/emma5/assets/poster.jpg';

async function emmaLoadContent() {
  var hdr = { 'apikey': EMMA_KEY, 'Authorization': 'Bearer ' + EMMA_KEY };
  try {
    var res = await Promise.all([
      fetch(EMMA_API + '/emma_photos?select=url&order=sort_order', { headers: hdr }).then(function (r) { return r.json(); }),
      fetch(EMMA_API + '/emma_music?select=url,title&order=sort_order', { headers: hdr }).then(function (r) { return r.json(); }),
      fetch(EMMA_API + '/emma_itinerary?select=time_label,activity&order=sort_order', { headers: hdr }).then(function (r) { return r.json(); }),
      // Reels pushed to Emma's World from master control (worlds contains 'emma').
      fetch(EMMA_API + '/watch_catalog?select=id,title,video_url,poster_url,duration_seconds&kind=eq.edit&worlds=cs.%7Bemma%7D&order=dated_at.desc,title.asc', { headers: hdr }).then(function (r) { return r.json(); }).catch(function () { return []; }),
    ]);
    return {
      photos: (res[0] && res[0].length) ? res[0].map(function (p) { return p.url; }) : EMMA_FALLBACK_PHOTOS,
      music: (res[1] && res[1].length) ? res[1] : [],
      itinerary: (res[2] && res[2].length) ? res[2] : [],
      reels: Array.isArray(res[3]) ? res[3] : [],
    };
  } catch (e) {
    return { photos: EMMA_FALLBACK_PHOTOS, music: [], itinerary: [], reels: [] };
  }
}

async function openEmmaWorld(opts) {
  var el = document.getElementById('view-emma');
  if (!el) { el = document.createElement('div'); el.id = 'view-emma'; document.body.appendChild(el); }
  el.style.cssText = 'position:fixed;inset:0;z-index:500;background:#1a0011;overflow:hidden;';
  el.style.display = 'block';
  _inDestination = true;

  var content = await emmaLoadContent();
  emmaState.photos = content.photos;
  emmaState.music = content.music;
  emmaState.itinerary = content.itinerary;
  emmaState.reels = content.reels || [];

  el.innerHTML = emmaBuildHTML();
  emmaInjectStyles();
  emmaStartSparkles();
  emmaStartSlideshow(el);
  emmaStartClock();
  emmaInitAudio();

  // Set up focus + nav primitives
  emmaState.focus = new FOSFocus();
  emmaState.nav = new FOSNav();
  emmaState.nav.onEmpty = function () { emmaExitToHome(); };
  // Root view = emma-main
  emmaState.nav.push('emma-main', null, null, null);
  emmaFocusMain('ctrl-play');

  emmaStartPoll();

  // Deep link from Home spotlight: jump straight to the film.
  // BACK from the film pops to emma-main (Emma's World), not Home.
  if (opts && opts.action === 'film') {
    emmaState.focus.focus('emma-film');
    emmaState.nav.markFocus('emma-film');
    emmaOpenFilm();
  }
}

function emmaExitToHome() {
  emmaCleanup();
  var el = document.getElementById('view-emma');
  if (el) el.style.display = 'none';
  _inDestination = false;
  if (typeof onEmmaExit === 'function') onEmmaExit(); // surface.js restores Home + Emma card focus
}

/* ══ MAIN SCREEN HTML ══ */
function emmaBuildHTML() {
  var slides = emmaState.photos.map(function (src, i) {
    return '<div class="emma-slide" style="background-image:url(' + src + ');opacity:' + (i === 0 ? '1' : '0') + ';"></div>';
  }).join('');

  return '' +
    '<div class="emma-slides">' + slides + '</div>' +
    '<div class="emma-sparkles" id="emma-sparkles"></div>' +
    '<div class="emma-vignette"></div>' +
    // photo skip affordances (fade in only when photo focused)
    '<div class="emma-photo-aff emma-photo-left" id="emma-photo-left">\u2039</div>' +
    '<div class="emma-photo-aff emma-photo-right" id="emma-photo-right">\u203a</div>' +
    // invisible focus target for the photo canvas
    '<div class="emma-photo-focus" id="emma-photo-focus"></div>' +

    '<div class="emma-stack">' +
      '<div class="emma-card emma-itin-card" id="emma-itin-card">' +
        '<div class="emma-card-head">Today <span class="emma-card-open">OK</span></div>' +
        '<div class="emma-itin-rows" id="emma-itin-rows"></div>' +
      '</div>' +
      '<div class="emma-card emma-film-card" id="emma-film-card">' +
        '<div class="emma-card-head">Highlights <span class="emma-card-open">OK</span></div>' +
        '<div class="emma-film-row">' +
          '<div class="emma-film-thumb" style="background-image:url(' + EMMA_FILM_POSTER + ');"><span>\u25b6</span></div>' +
          '<div class="emma-film-meta">' +
            '<div class="emma-film-title">Five Today</div>' +
            '<div class="emma-film-sub">The Film \u00b7 3:30</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (emmaState.reels.length
        ? '<div class="emma-card emma-film-card" id="emma-reels-card">' +
            '<div class="emma-card-head">Reels <span class="emma-card-open">OK</span></div>' +
            '<div class="emma-film-row">' +
              '<div class="emma-film-thumb" style="background-image:url(' + (emmaState.reels[0].poster_url || '') + ');"><span>\u25b6</span></div>' +
              '<div class="emma-film-meta">' +
                '<div class="emma-film-title">' + emmaState.reels.length + ' reel' + (emmaState.reels.length === 1 ? '' : 's') + '</div>' +
                '<div class="emma-film-sub">Plays them all</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '') +
      '<div class="emma-card emma-player-card">' +
        '<div class="emma-np">' +
          '<div class="emma-np-art">\u266a</div>' +
          '<div class="emma-np-meta">' +
            '<div class="emma-np-title" id="emma-np-title">Music</div>' +
            '<div class="emma-np-sub" id="emma-np-sub">Now Playing</div>' +
            '<div class="emma-np-bar"><div class="emma-np-prog" id="emma-np-prog"></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="emma-controls">' +
          '<div class="emma-ctrl" id="ctrl-prev">\u23ee</div>' +
          '<div class="emma-ctrl emma-ctrl-play" id="ctrl-play">\u25b6</div>' +
          '<div class="emma-ctrl" id="ctrl-next">\u23ed</div>' +
          '<div class="emma-ctrl" id="ctrl-list">\u2261</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    // Expanded overlay host (Today / Playlist render into here)
    // Cubiverse sits on the right so the left-hand stack keeps its height
    '<div class="emma-card emma-film-card emma-cubiverse-tile" id="emma-cubiverse-card">' +
      '<div class="emma-card-head">Cubiverse <span class="emma-card-open">OK</span></div>' +
      '<div class="emma-film-row">' +
        '<div class="emma-film-thumb" style="background-image:url(/hub/cubiverse/tile.jpg);"></div>' +
        '<div class="emma-film-meta">' +
          '<div class="emma-film-title">Play Cubiverse</div>' +
          '<div class="emma-film-sub">Made by Emma and Elsie</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="emma-overlay" id="emma-overlay" style="display:none;"></div>' +

    '<div class="emma-clock" id="emma-clock"><span id="emma-clock-time"></span></div>' +
    '<div class="emma-hint" id="emma-hint"></div>';
}

function emmaInjectStyles() {
  if (document.getElementById('emma-styles')) return;
  var s = document.createElement('style');
  s.id = 'emma-styles';
  s.textContent =
    '.emma-slides{position:absolute;inset:0;}' +
    '.emma-slide{position:absolute;inset:0;background-size:cover;background-position:center;transition:opacity 1.6s ease-in-out;}' +
    '.emma-vignette{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,rgba(20,0,13,0.75) 0%,rgba(20,0,13,0.2) 30%,transparent 55%),linear-gradient(to top,rgba(20,0,13,0.6) 0%,transparent 40%);}' +

    '.emma-cubiverse-tile{position:absolute;right:clamp(20px,3.5vw,50px);bottom:19vh;width:clamp(210px,22vw,360px);z-index:4;}' +
    '.emma-stack{position:absolute;left:clamp(20px,3.5vw,60px);bottom:clamp(20px,5vh,70px);display:flex;flex-direction:column;gap:clamp(10px,1.6vh,20px);width:clamp(300px,30vw,460px);z-index:4;}' +
    '.emma-card{background:rgba(20,0,13,0.62);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,110,199,0.28);border-radius:18px;padding:clamp(12px,1.3vw,20px);transition:all 0.18s;}' +
    '.emma-card-head{color:#ff6ec7;font-size:clamp(11px,0.85vw,15px);font-weight:800;letter-spacing:0.16em;text-transform:uppercase;margin-bottom:0.7em;display:flex;justify-content:space-between;align-items:center;}' +
    '.emma-card-open{font-size:0.7em;opacity:0;border:1px solid rgba(255,110,199,0.5);border-radius:6px;padding:0.15em 0.5em;letter-spacing:0.1em;transition:opacity 0.2s;}' +

    '.emma-itin-card{max-height:34vh;overflow:hidden;display:flex;flex-direction:column;}' +
    '.emma-itin-rows{display:flex;flex-direction:column;gap:0.45em;overflow:hidden;}' +
    '.emma-itin-row{display:flex;gap:0.8em;align-items:baseline;transition:opacity 0.3s;}' +
    '.emma-itin-row .t{color:#ff9ed8;font-size:clamp(10px,0.72vw,13px);font-weight:700;flex:0 0 auto;min-width:3.6em;}' +
    '.emma-itin-row .a{color:#fff;font-size:clamp(10px,0.72vw,13px);opacity:0.92;}' +
    '.emma-itin-row.past{opacity:0.38;}' +
    '.emma-itin-row.now{background:rgba(255,110,199,0.22);border-radius:8px;padding:0.3em 0.5em;margin:0 -0.5em;}' +
    '.emma-itin-row.now .t{color:#ffd6ee;}' +
    '.emma-itin-more{color:rgba(255,255,255,0.4);font-size:clamp(9px,0.6vw,11px);margin-top:0.4em;}' +

    '.emma-film-row{display:flex;gap:0.8em;align-items:center;}' +
    '.emma-reel-bg{position:absolute;inset:-4vw;background:center/cover no-repeat;filter:blur(40px) brightness(0.35);}' +
    '.emma-reel-video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}' +
    '.emma-reel-title{position:absolute;left:4vw;bottom:3vw;color:#fff;font-size:1.3vw;font-weight:700;text-shadow:0 0.2vw 1vw rgba(0,0,0,0.8);transition:opacity 0.4s;}' +
    '.emma-reel-title span{margin-left:0.8vw;font-size:0.85vw;font-weight:600;opacity:0.6;}' +
    '.emma-film-thumb{width:clamp(64px,5.2vw,92px);height:clamp(36px,2.95vw,52px);border-radius:10px;flex:0 0 auto;background-size:cover;background-position:center;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;}' +
    '.emma-film-thumb:after{content:"";position:absolute;inset:0;background:rgba(20,0,13,0.28);}' +
    '.emma-film-thumb span{position:relative;z-index:1;color:#fff;font-size:clamp(13px,1vw,18px);text-shadow:0 2px 8px rgba(0,0,0,0.6);}' +
    '.emma-film-meta{flex:1;min-width:0;}' +
    '.emma-film-title{color:#fff;font-size:clamp(12px,0.9vw,16px);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '.emma-film-sub{color:#ff9ed8;font-size:clamp(9px,0.6vw,11px);letter-spacing:0.1em;text-transform:uppercase;margin-top:0.2em;}' +
    '.emma-film-card.fos-focused{border-color:#ff6ec7;box-shadow:0 0 30px rgba(255,110,199,0.4);}' +
    '.emma-film-card.fos-focused .emma-card-open{opacity:1;}' +
    '.emma-film-card.fos-focused .emma-film-thumb{transform:scale(1.04);}' +
    '.emma-filmview{position:absolute;inset:0;z-index:40;background:#000;display:flex;align-items:center;justify-content:center;}' +
    '.emma-filmview video{width:100%;height:100%;object-fit:contain;background:#000;}' +
    '.emma-film-osd{position:absolute;left:0;right:0;bottom:0;padding:clamp(18px,3vh,40px) clamp(24px,3vw,56px);z-index:2;background:linear-gradient(to top,rgba(0,0,0,0.78),transparent);transition:opacity 0.3s;}' +
    '.emma-film-osd.hide{opacity:0;}' +
    '.emma-film-bar{height:4px;background:rgba(255,255,255,0.22);border-radius:3px;overflow:hidden;}' +
    '.emma-film-fill{height:100%;width:0%;background:#ff6ec7;}' +
    '.emma-film-time{display:flex;justify-content:space-between;color:rgba(255,255,255,0.8);font-size:clamp(11px,0.8vw,15px);margin-top:0.6em;font-variant-numeric:tabular-nums;}' +
    '.emma-np{display:flex;gap:0.8em;align-items:center;margin-bottom:0.8em;}' +
    '.emma-np-art{width:clamp(38px,3vw,54px);height:clamp(38px,3vw,54px);border-radius:12px;flex:0 0 auto;background:linear-gradient(135deg,#ff6ec7,#c9457f);display:flex;align-items:center;justify-content:center;font-size:clamp(18px,1.4vw,26px);color:#fff;}' +
    '.emma-np-meta{flex:1;min-width:0;}' +
    '.emma-np-title{color:#fff;font-size:clamp(12px,0.9vw,16px);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '.emma-np-sub{color:#ff9ed8;font-size:clamp(9px,0.6vw,11px);letter-spacing:0.1em;text-transform:uppercase;margin-top:0.2em;}' +
    '.emma-np-bar{height:3px;background:rgba(255,255,255,0.16);border-radius:2px;margin-top:0.6em;overflow:hidden;}' +
    '.emma-np-prog{height:100%;width:0%;background:#ff6ec7;}' +
    '.emma-controls{display:flex;justify-content:space-around;align-items:center;gap:0.5em;}' +
    '.emma-ctrl{width:clamp(38px,3vw,52px);height:clamp(38px,3vw,52px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:clamp(15px,1.15vw,22px);color:rgba(255,255,255,0.75);background:rgba(255,255,255,0.06);transition:all 0.18s;}' +
    '.emma-ctrl-play{background:rgba(255,110,199,0.9);color:#fff;}' +

    /* Focus treatment */
    '.fos-focused{outline:none;}' +
    '.emma-ctrl.fos-focused{transform:scale(1.18);color:#fff;background:#ff6ec7;box-shadow:0 0 0 3px rgba(255,214,238,0.7),0 0 24px rgba(255,110,199,0.7);}' +
    '.emma-itin-card.fos-focused{border-color:#ff6ec7;box-shadow:0 0 30px rgba(255,110,199,0.4);}' +
    '.emma-itin-card.fos-focused .emma-card-open{opacity:1;}' +
    '.emma-photo-focus.fos-focused ~ .emma-photo-aff{opacity:0.9;}' +

    /* Photo affordances */
    '.emma-photo-focus{position:absolute;inset:0;z-index:2;}' +
    '.emma-photo-aff{position:absolute;top:50%;transform:translateY(-50%);z-index:5;font-size:clamp(30px,3.5vw,60px);color:#fff;opacity:0;transition:opacity 0.25s;text-shadow:0 2px 16px rgba(0,0,0,0.8);pointer-events:none;}' +
    '.emma-photo-left{left:clamp(16px,2vw,40px);}' +
    '.emma-photo-right{right:clamp(16px,2vw,40px);}' +

    /* Overlay (expanded views) */
    '.emma-overlay{position:absolute;inset:0;z-index:20;background:rgba(14,0,9,0.82);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);}' +
    '.emma-ov-inner{position:absolute;inset:clamp(30px,5vh,70px) clamp(40px,6vw,110px);display:flex;flex-direction:column;}' +
    '.emma-ov-head{color:#ff6ec7;font-size:clamp(16px,1.5vw,26px);font-weight:800;letter-spacing:0.14em;text-transform:uppercase;margin-bottom:0.15em;}' +
    '.emma-ov-sub{color:rgba(255,255,255,0.6);font-size:clamp(11px,0.9vw,16px);margin-bottom:clamp(14px,2vh,28px);}' +
    '.emma-ov-list{flex:1;overflow:hidden;display:flex;flex-direction:column;gap:0.3em;}' +
    '.emma-ov-row{display:flex;gap:1.2em;align-items:baseline;padding:clamp(8px,1vh,14px) clamp(10px,1vw,18px);border-radius:12px;transition:all 0.15s;}' +
    '.emma-ov-row .t{color:#ff9ed8;font-size:clamp(13px,1vw,18px);font-weight:700;min-width:5em;flex:0 0 auto;}' +
    '.emma-ov-row .a{color:#fff;font-size:clamp(13px,1vw,18px);}' +
    '.emma-ov-row.past{opacity:0.4;}' +
    '.emma-ov-row.now .t{color:#ffd6ee;}' +
    '.emma-ov-row.now{background:rgba(255,110,199,0.18);}' +
    '.emma-ov-row.fos-focused{background:rgba(255,110,199,0.32);outline:2px solid #ff6ec7;}' +
    '.emma-ov-row.playing .t{color:#ff6ec7;}' +
    '.emma-ov-foot{color:rgba(255,255,255,0.45);font-size:clamp(10px,0.75vw,13px);text-align:right;margin-top:clamp(10px,1.5vh,20px);letter-spacing:0.08em;}' +

    '.emma-clock{position:absolute;right:clamp(24px,3vw,56px);bottom:clamp(20px,4.5vh,64px);z-index:6;color:#fff;font-size:clamp(38px,4vw,72px);font-weight:200;letter-spacing:0.02em;font-variant-numeric:tabular-nums;text-shadow:0 0 30px rgba(255,110,199,0.55),0 2px 16px rgba(0,0,0,0.7);}' +
    '.emma-hint{position:absolute;bottom:clamp(8px,1.6vh,18px);left:50%;transform:translateX(-50%);z-index:6;color:rgba(255,255,255,0.5);font-size:clamp(9px,0.62vw,12px);letter-spacing:0.08em;text-align:center;text-shadow:0 1px 6px rgba(0,0,0,0.9);}' +

    '.emma-sparkles{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden;}' +
    '.emma-spark{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0.95) 0%,rgba(255,214,238,0.6) 40%,transparent 70%);animation:emmaTwinkle var(--dur,3s) ease-in-out infinite;opacity:0;}' +
    '.emma-spark.star{background:none;}' +
    '.emma-spark.star::before,.emma-spark.star::after{content:"";position:absolute;left:50%;top:50%;background:linear-gradient(to bottom,transparent,rgba(255,240,250,0.95),transparent);transform:translate(-50%,-50%);}' +
    '.emma-spark.star::before{width:1.5px;height:100%;}' +
    '.emma-spark.star::after{width:100%;height:1.5px;}' +
    '@keyframes emmaTwinkle{0%,100%{opacity:0;transform:scale(0.5);}50%{opacity:var(--peak,0.9);transform:scale(1);}}' +
    '@media(prefers-reduced-motion:reduce){.emma-spark{animation:none;opacity:0.4;}}';
  document.head.appendChild(s);
}

function emmaStartSparkles() {
  var host = document.getElementById('emma-sparkles');
  if (!host) return;
  host.innerHTML = '';
  for (var i = 0; i < 26; i++) {
    var sp = document.createElement('div');
    var isStar = Math.random() < 0.35;
    sp.className = 'emma-spark' + (isStar ? ' star' : '');
    var size = isStar ? (6 + Math.random() * 10) : (2 + Math.random() * 4);
    var edge = Math.random(), x, y;
    if (edge < 0.5) { x = Math.random() * 100; y = (Math.random() < 0.5) ? Math.random() * 28 : 72 + Math.random() * 28; }
    else { x = (Math.random() < 0.5) ? Math.random() * 30 : 70 + Math.random() * 30; y = Math.random() * 100; }
    sp.style.left = x + '%'; sp.style.top = y + '%';
    sp.style.width = size + 'px'; sp.style.height = size + 'px';
    sp.style.setProperty('--dur', (2.4 + Math.random() * 3.5) + 's');
    sp.style.setProperty('--peak', (0.5 + Math.random() * 0.5).toFixed(2));
    sp.style.animationDelay = (Math.random() * 4) + 's';
    if (Math.random() < 0.3 && !isStar) sp.style.background = 'radial-gradient(circle,rgba(255,232,180,0.95) 0%,rgba(255,200,120,0.5) 40%,transparent 70%)';
    host.appendChild(sp);
  }
}

function emmaStartSlideshow(el) {
  if (typeof fosFitScan === 'function') fosFitScan(el.querySelectorAll('.emma-slide'));
  emmaState.slideIdx = 0;
  function show(i) {
    var slides = el.querySelectorAll('.emma-slide');
    if (!slides.length) return;
    slides[emmaState.slideIdx].style.opacity = '0';
    emmaState.slideIdx = ((i % slides.length) + slides.length) % slides.length;
    slides[emmaState.slideIdx].style.opacity = '1';
  }
  emmaState._showSlide = show;
  if (emmaState.slideTimer) clearInterval(emmaState.slideTimer);
  emmaState.slideTimer = setInterval(function () { show(emmaState.slideIdx + 1); }, 6000);
  emmaRenderItinerary();
}
function emmaNextPhoto() { emmaState._showSlide(emmaState.slideIdx + 1); emmaRestartSlideTimer(); }
function emmaPrevPhoto() { emmaState._showSlide(emmaState.slideIdx - 1); emmaRestartSlideTimer(); }
function emmaRestartSlideTimer() {
  if (emmaState.slideTimer) clearInterval(emmaState.slideTimer);
  emmaState.slideTimer = setInterval(function () { emmaState._showSlide(emmaState.slideIdx + 1); }, 6000);
}

function emmaParseTime(label) {
  var m = String(label).match(/(\d{1,2}):(\d{2})/);
  if (!m) return null;
  var h = parseInt(m[1], 10), min = parseInt(m[2], 10);
  if (h >= 1 && h <= 7) h += 12;
  var d = new Date(); d.setHours(h, min, 0, 0); return d;
}
function emmaNowIndex() {
  var items = emmaState.itinerary, now = new Date();
  for (var i = 0; i < items.length; i++) {
    var t = emmaParseTime(items[i].time_label);
    if (t && t > now) return i;
  }
  return items.length;
}
function emmaRenderItinerary() {
  var rows = document.getElementById('emma-itin-rows');
  var card = document.getElementById('emma-itin-card');
  if (!rows) return;
  var items = emmaState.itinerary;
  if (!items.length) { if (card) card.style.display = 'none'; return; }
  if (card) card.style.display = '';
  var nowIdx = emmaNowIndex();
  var start = Math.max(0, nowIdx - 1);
  var end = Math.min(items.length, start + 4);
  if (end - start < 4) start = Math.max(0, end - 4);
  var html = '';
  for (var j = start; j < end; j++) {
    var cls = j < nowIdx ? 'past' : (j === nowIdx ? 'now' : '');
    html += '<div class="emma-itin-row ' + cls + '"><span class="t">' + items[j].time_label + '</span><span class="a">' + items[j].activity + '</span></div>';
  }
  if (end < items.length) html += '<div class="emma-itin-more">+' + (items.length - end) + ' more today</div>';
  rows.innerHTML = html;
}

function emmaStartClock() {
  function tick() {
    var t = document.getElementById('emma-clock-time');
    if (!t) return;
    var now = new Date(), h = now.getHours(), m = now.getMinutes();
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    t.textContent = h12 + ':' + (m < 10 ? '0' : '') + m;
  }
  tick();
  if (emmaState.clockTimer) clearInterval(emmaState.clockTimer);
  emmaState.clockTimer = setInterval(tick, 10000);
}

function emmaInitAudio() {
  if (!emmaState.music.length) return;
  if (!emmaState.audio) { emmaState.audio = new Audio(); emmaState.audio.volume = 0.6; }
  var audio = emmaState.audio;
  emmaState.musicIdx = emmaState.musicIdx || 0;
  audio.onended = function () { emmaPlayIdx(emmaState.musicIdx + 1); };
  audio.ontimeupdate = function () {
    var bar = document.getElementById('emma-np-prog');
    if (bar && audio.duration) bar.style.width = (100 * audio.currentTime / audio.duration) + '%';
  };
  emmaPlayIdx(emmaState.musicIdx);
}
function emmaPlayIdx(i) {
  var music = emmaState.music; if (!music.length) return;
  emmaState.musicIdx = ((i % music.length) + music.length) % music.length;
  var audio = emmaState.audio;
  audio.src = music[emmaState.musicIdx].url;
  audio.play().then(function () { emmaState.playing = true; emmaRenderPlayer(); }).catch(function () { emmaState.playing = false; emmaRenderPlayer(); });
  emmaRenderPlayer();
}
function emmaTogglePlay() {
  var audio = emmaState.audio; if (!audio) return;
  if (audio.paused) { audio.play().then(function () { emmaState.playing = true; emmaRenderPlayer(); }).catch(function () {}); }
  else { audio.pause(); emmaState.playing = false; emmaRenderPlayer(); }
}
function emmaRenderPlayer() {
  var music = emmaState.music, t = music[emmaState.musicIdx] || {};
  var title = document.getElementById('emma-np-title');
  var sub = document.getElementById('emma-np-sub');
  var play = document.getElementById('ctrl-play');
  if (title) title.textContent = t.title || 'Music';
  if (sub) sub.textContent = (emmaState.playing ? 'Now Playing' : 'Paused') + (music.length ? ' \u00b7 ' + (emmaState.musicIdx + 1) + '/' + music.length : '');
  if (play) play.textContent = emmaState.playing ? '\u23f8' : '\u25b6';
}

/* ══ FOCUS: MAIN VIEW ══ */
function emmaFocusMain(focusId) {
  var fm = emmaState.focus;
  fm.reset();
  var prev = document.getElementById('ctrl-prev');
  var play = document.getElementById('ctrl-play');
  var next = document.getElementById('ctrl-next');
  var list = document.getElementById('ctrl-list');
  var itin = document.getElementById('emma-itin-card');
  var photo = document.getElementById('emma-photo-focus');

  if (photo) fm.register('photo', photo, null);
  if (itin && emmaState.itinerary.length) fm.register('emma-itin', itin, function () { emmaOpenToday(); });
  var film = document.getElementById('emma-film-card');
  if (film) fm.register('emma-film', film, function () { emmaOpenFilm(); });
  var reelsCard = document.getElementById('emma-reels-card');
  // play() must start inside the OK key press (TV autoplay rule)
  if (reelsCard && emmaState.reels.length) fm.register('emma-reels', reelsCard, function () { emmaOpenReels(0); });
  var cubi = document.getElementById('emma-cubiverse-card');
  if (cubi && window.FOSCubiverse) fm.register('emma-cubiverse', cubi, function () { emmaOpenCubiverse(); });
  if (prev) fm.register('ctrl-prev', prev, function () { emmaPlayIdx(emmaState.musicIdx - 1); });
  if (play) fm.register('ctrl-play', play, function () { emmaTogglePlay(); });
  if (next) fm.register('ctrl-next', next, function () { emmaPlayIdx(emmaState.musicIdx + 1); });
  if (list) fm.register('ctrl-list', list, function () { emmaOpenPlaylist(); });

  fm.focus(focusId || 'ctrl-play');
  emmaState.nav.markFocus(fm.currentId);
  emmaUpdateHint();
}

/* ══ EXPANDED: TODAY ══ */
function emmaOpenToday() {
  var ov = document.getElementById('emma-overlay');
  var items = emmaState.itinerary;
  var nowIdx = emmaNowIndex();
  var rowsHtml = items.map(function (it, i) {
    var cls = i < nowIdx ? 'past' : (i === nowIdx ? 'now' : '');
    return '<div class="emma-ov-row ' + cls + '" data-idx="' + i + '"><span class="t">' + it.time_label + '</span><span class="a">' + it.activity + '</span></div>';
  }).join('');
  ov.innerHTML =
    '<div class="emma-ov-inner">' +
      '<div class="emma-ov-head">Today</div>' +
      '<div class="emma-ov-sub">Emma\'s 5th Birthday</div>' +
      '<div class="emma-ov-list" id="emma-ov-list">' + rowsHtml + '</div>' +
      '<div class="emma-ov-foot">Back  Return</div>' +
    '</div>';
  ov.style.display = 'block';

  emmaState.nav.push('emma-today', 'emma-itin',
    null,
    function () { ov.style.display = 'none'; }  // onLeave
  );

  // Focus the current/next item
  var fm = emmaState.focus;
  fm.reset();
  var rows = ov.querySelectorAll('.emma-ov-row');
  rows.forEach(function (row) {
    var idx = parseInt(row.getAttribute('data-idx'), 10);
    fm.register('today-' + idx, row, null);
  });
  var startIdx = Math.min(nowIdx, items.length - 1);
  if (startIdx < 0) startIdx = 0;
  fm.focus('today-' + startIdx);
  emmaSetHint('\u25b2\u25bc  Move    Back  Return');
}

/* ══ EXPANDED: HIGHLIGHTS FILM ══ */
function emmaFmt(t) {
  if (!isFinite(t) || t < 0) t = 0;
  var m = Math.floor(t / 60), sec = Math.floor(t % 60);
  return m + ':' + (sec < 10 ? '0' : '') + sec;
}

function emmaFilmExit() {
  var restored = emmaState.nav.back();
  if (restored && restored.view === 'emma-main') {
    emmaFocusMain(restored.focusId || 'emma-film');
  }
}

function emmaOpenFilm() {
  // pause the music so the film has the room
  emmaState.filmWasPlaying = !!emmaState.playing;
  if (emmaState.playing) emmaTogglePlay();

  var host = document.getElementById('view-emma');
  var fv = document.createElement('div');
  fv.className = 'emma-filmview';
  fv.id = 'emma-filmview';
  fv.innerHTML =
    '<video id="emma-film-video" playsinline preload="auto" poster="' + EMMA_FILM_POSTER + '">' +
      '<source src="' + EMMA_FILM_URL + '" type="video/mp4">' +
    '</video>' +
    '<div class="emma-film-osd" id="emma-film-osd">' +
      '<div class="emma-film-bar"><div class="emma-film-fill" id="emma-film-fill"></div></div>' +
      '<div class="emma-film-time">' +
        '<span id="emma-film-cur">0:00</span>' +
        '<span>OK  Play / Pause     \u25c0 \u25b6  Skip 10s     Back  Return</span>' +
        '<span id="emma-film-dur">3:30</span>' +
      '</div>' +
    '</div>';
  host.appendChild(fv);

  var v = document.getElementById('emma-film-video');
  emmaState.film = v;
  var osd = document.getElementById('emma-film-osd');
  var hideT = null;
  function poke() {
    if (!osd) return;
    osd.classList.remove('hide');
    if (hideT) clearTimeout(hideT);
    hideT = setTimeout(function () { if (!v.paused) osd.classList.add('hide'); }, 3000);
  }
  v.addEventListener('timeupdate', function () {
    var f = document.getElementById('emma-film-fill');
    var c = document.getElementById('emma-film-cur');
    if (f && v.duration) f.style.width = ((v.currentTime / v.duration) * 100) + '%';
    if (c) c.textContent = emmaFmt(v.currentTime);
  });
  v.addEventListener('loadedmetadata', function () {
    var d = document.getElementById('emma-film-dur');
    if (d) d.textContent = emmaFmt(v.duration);
  });
  v.addEventListener('ended', function () { emmaFilmExit(); });
  v.play().then(poke).catch(function () { poke(); });

  emmaState.nav.push('emma-film', 'emma-film',
    null,                     // onEnter (view already built above)
    function () {             // onLeave
      try { v.pause(); } catch (e) {}
      if (hideT) clearTimeout(hideT);
      var el = document.getElementById('emma-filmview');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      emmaState.film = null;
      emmaState.filmPoke = null;
      if (emmaState.filmWasPlaying && !emmaState.playing) emmaTogglePlay();
      emmaState.filmWasPlaying = false;
    }
  );
  emmaState.filmPoke = poke;
  emmaSetHint('OK  Play / Pause    \u25c0 \u25b6  Skip    Back  Return');
}

/* ══ REELS: rolling playlist of everything pushed to Emma's World ══ */
function emmaOpenReels(start) {
  emmaState.reelWasPlaying = !!emmaState.playing;
  if (emmaState.playing) emmaTogglePlay();
  var host = document.getElementById('view-emma');
  var fv = document.createElement('div');
  fv.className = 'emma-filmview';
  fv.id = 'emma-reelview';
  fv.innerHTML = '<div class="emma-reel-bg" id="emma-reel-bg"></div><div class="emma-reel-title" id="emma-reel-title"></div>';
  host.appendChild(fv);
  emmaState.nav.push('emma-reels', 'emma-reels', null, function () {
    if (emmaState.reelVideo) { try { emmaState.reelVideo.pause(); emmaState.reelVideo.removeAttribute('src'); emmaState.reelVideo.load(); } catch (e) {} }
    emmaState.reelVideo = null; emmaState.reelIdx = -1;
    var el = document.getElementById('emma-reelview');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (emmaState.reelWasPlaying && !emmaState.playing) emmaTogglePlay();
    emmaState.reelWasPlaying = false;
  });
  emmaPlayReel(start || 0);
}
/* ══ CUBIVERSE: the girls' own game, full screen ══ */
function emmaOpenCubiverse() {
  var resume = !!emmaState.playing;
  if (resume) emmaTogglePlay();
  emmaState.nav.push('emma-cubiverse', 'emma-cubiverse', null, function () {
    window.FOSCubiverse.close();
    if (resume && !emmaState.playing) emmaTogglePlay();
  });
  window.FOSCubiverse.open(document.getElementById('view-emma'), 'emma', function () {
    var restored = emmaState.nav.back();
    if (restored) emmaFocusMain(restored.focusId || 'emma-cubiverse');
  });
  emmaSetHint('');
}
function emmaPlayReel(i) {
  var n = emmaState.reels.length; if (!n) return;
  i = ((i % n) + n) % n;
  var r = emmaState.reels[i], fv = document.getElementById('emma-reelview');
  if (!r || !fv) return;
  if (emmaState.reelVideo) { try { emmaState.reelVideo.pause(); } catch (e) {} if (emmaState.reelVideo.parentNode) emmaState.reelVideo.parentNode.removeChild(emmaState.reelVideo); }
  var bg = document.getElementById('emma-reel-bg'); if (bg) bg.style.backgroundImage = r.poster_url ? 'url(' + r.poster_url + ')' : 'none';
  var t = document.getElementById('emma-reel-title');
  if (t) { t.innerHTML = (r.title || '') + '<span>' + (i + 1) + ' of ' + n + '</span>'; t.style.opacity = '1'; setTimeout(function () { if (t) t.style.opacity = '0'; }, 3500); }
  var v = document.createElement('video');
  v.setAttribute('playsinline', ''); v.preload = 'auto';
  if (r.poster_url) v.poster = r.poster_url;
  v.src = r.video_url;
  v.className = 'emma-reel-video';
  v.onended = function () { emmaPlayReel(i + 1); }; // rolls on and loops
  fv.insertBefore(v, t);
  emmaState.reelVideo = v; emmaState.reelIdx = i;
  var p = v.play(); if (p && p.catch) p.catch(function () {});
  emmaSetHint('OK  Pause    \u25c0 \u25b6  Previous / next    Back  Return');
}

/* ══ EXPANDED: PLAYLIST ══ */
function emmaOpenPlaylist() {
  var ov = document.getElementById('emma-overlay');
  var music = emmaState.music;
  var rowsHtml = music.map(function (m, i) {
    var playing = (i === emmaState.musicIdx) ? ' playing' : '';
    return '<div class="emma-ov-row' + playing + '" data-idx="' + i + '"><span class="t">' + (i === emmaState.musicIdx ? '\u25b6' : (i + 1)) + '</span><span class="a">' + (m.title || 'Track') + '</span></div>';
  }).join('');
  ov.innerHTML =
    '<div class="emma-ov-inner">' +
      '<div class="emma-ov-head">Playlist</div>' +
      '<div class="emma-ov-sub">' + music.length + ' songs</div>' +
      '<div class="emma-ov-list" id="emma-ov-list">' + rowsHtml + '</div>' +
      '<div class="emma-ov-foot">OK  Play     Back  Return</div>' +
    '</div>';
  ov.style.display = 'block';

  emmaState.nav.push('emma-playlist', 'ctrl-list',
    null,
    function () { ov.style.display = 'none'; }
  );

  var fm = emmaState.focus;
  fm.reset();
  var rows = ov.querySelectorAll('.emma-ov-row');
  rows.forEach(function (row) {
    var idx = parseInt(row.getAttribute('data-idx'), 10);
    fm.register('pl-' + idx, row, function () { emmaPlayIdx(idx); refreshPlaylistMarks(); });
  });
  fm.focus('pl-' + emmaState.musicIdx);
  emmaSetHint('\u25b2\u25bc  Choose    OK  Play    Back  Return');
}
function refreshPlaylistMarks() {
  var ov = document.getElementById('emma-overlay');
  if (!ov) return;
  ov.querySelectorAll('.emma-ov-row').forEach(function (row) {
    var idx = parseInt(row.getAttribute('data-idx'), 10);
    row.classList.toggle('playing', idx === emmaState.musicIdx);
    var t = row.querySelector('.t');
    if (t) t.textContent = (idx === emmaState.musicIdx) ? '\u25b6' : (idx + 1);
  });
}

/* ══ HINTS ══ */
function emmaUpdateHint() {
  var id = emmaState.focus.currentId;
  if (id === 'emma-itin') emmaSetHint('OK  Open today');
  else if (id === 'emma-cubiverse') emmaSetHint('OK  Play Cubiverse');
  else if (id === 'ctrl-list') emmaSetHint('OK  Open playlist');
  else if (id === 'photo') emmaSetHint('\u25c0\u25b6  Change photo');
  else if (id && id.indexOf('ctrl-') === 0) emmaSetHint('OK  Play / pause    \u25c0\u25b6  Move');
  else emmaSetHint('');
}
function emmaSetHint(txt) {
  var h = document.getElementById('emma-hint');
  if (h) h.textContent = txt || '';
}

/* ══ POLL ══ */
function emmaStartPoll() {
  if (emmaState.pollTimer) clearInterval(emmaState.pollTimer);
  emmaState.pollTimer = setInterval(async function () {
    var open = document.getElementById('view-emma') && document.getElementById('view-emma').style.display !== 'none';
    if (!open) { clearInterval(emmaState.pollTimer); return; }
    // Only refresh itinerary emphasis if on main view (don't disrupt an open overlay)
    if (emmaState.nav.currentView() === 'emma-main') emmaRenderItinerary();
  }, 25000);
}

function emmaCleanup() {
  if (window.FOSCubiverse) window.FOSCubiverse.close();
  if (emmaState.slideTimer) { clearInterval(emmaState.slideTimer); emmaState.slideTimer = null; }
  if (emmaState.clockTimer) { clearInterval(emmaState.clockTimer); emmaState.clockTimer = null; }
  if (emmaState.pollTimer) { clearInterval(emmaState.pollTimer); emmaState.pollTimer = null; }
  if (emmaState.audio) { try { emmaState.audio.pause(); } catch (e) {} emmaState.audio = null; }
}

/* ══ KEY ENTRY POINT (from surface.js) ══ */
function emmaHandleKey(key, code) {
  if (!emmaState.focus || !emmaState.nav) return false;
  var isBack = code === 4 || code === 27 || key === 'Escape' || key === 'GoBack';
  var view = emmaState.nav.currentView();
  if (view === 'emma-cubiverse' && window.FOSCubiverse.isOpen()) return window.FOSCubiverse.keys(key, code);

  if (isBack) {
    if (view === 'emma-main') {
      // Root of Emma — exit to Home
      emmaState.nav.back(); // triggers onEmpty -> emmaExitToHome
      return true;
    }
    // In an expanded view — pop back to main, restore focus
    var restored = emmaState.nav.back();
    if (restored && restored.view === 'emma-main') {
      emmaFocusMain(restored.focusId || 'ctrl-play');
      refreshPlaylistMarks();
    }
    return true;
  }

  // Reels view owns the remote while it is open
  if (view === 'emma-reels' && emmaState.reelVideo) {
    var rv = emmaState.reelVideo;
    if (key === 'Enter' || key === 'OK' || code === 13 || code === 23 || code === 66) { if (rv.paused) { var pp = rv.play(); if (pp && pp.catch) pp.catch(function () {}); } else { rv.pause(); } return true; }
    if (key === 'ArrowRight' || code === 39) { emmaPlayReel(emmaState.reelIdx + 1); return true; }
    if (key === 'ArrowLeft'  || code === 37) { emmaPlayReel(emmaState.reelIdx - 1); return true; }
    return true;
  }

  // Film view owns the remote while it is open
  if (view === 'emma-film' && emmaState.film) {
    var v = emmaState.film;
    if (key === 'Enter' || key === 'OK' || code === 13 || code === 23 || code === 66) {
      if (v.paused) { v.play(); } else { v.pause(); }
      if (emmaState.filmPoke) emmaState.filmPoke();
      return true;
    }
    if (key === 'ArrowRight' || code === 39) { v.currentTime = Math.min(v.duration || 0, v.currentTime + 10); if (emmaState.filmPoke) emmaState.filmPoke(); return true; }
    if (key === 'ArrowLeft'  || code === 37) { v.currentTime = Math.max(0, v.currentTime - 10); if (emmaState.filmPoke) emmaState.filmPoke(); return true; }
    return true; // swallow everything else so focus nav can't wander
  }

  // Photo canvas: LEFT/RIGHT changes photo directly
  // Cubiverse tile: Right from the last music button, Down from the photo, Left to go back
  if (view === 'emma-main' && window.FOSCubiverse) {
    var at = emmaState.focus.currentId, to = '';
    if (at === 'ctrl-list' && (key === 'ArrowRight' || code === 39)) to = 'emma-cubiverse';
    else if (at === 'photo' && (key === 'ArrowDown' || code === 40)) to = 'emma-cubiverse';
    else if (at === 'emma-cubiverse' && (key === 'ArrowLeft' || code === 37)) to = 'ctrl-list';
    if (to) { emmaState.focus.focus(to); emmaState.nav.markFocus(to); emmaUpdateHint(); return true; }
  }
  if (view === 'emma-main' && emmaState.focus.currentId === 'photo') {
    if (key === 'ArrowLeft' || code === 37) { emmaPrevPhoto(); return true; }
    if (key === 'ArrowRight' || code === 39) { emmaNextPhoto(); return true; }
  }

  var handled = emmaState.focus.handleKey(key, code);
  if (handled && view === 'emma-main') {
    emmaState.nav.markFocus(emmaState.focus.currentId);
    emmaUpdateHint();
  }
  return handled;
}
