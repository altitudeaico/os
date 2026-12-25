/* ELSIE'S WORLD: what is on her screen. The screen itself is fos-world.js. */
(function (g) {
'use strict';
var F = g.FOSWorld, M = F.make;
/* Her paintings: her own gallery first, or the pieces saved with Butterflii Art Studio. */
function paintings(own) {
  if (own && own.length) return own;
  return fetch('/hub/butterflii/works.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (l) {
    return Array.isArray(l) ? l.filter(function (w) { return w && w.title && w.local; }).map(function (w) { return { url: w.local, thumb: w.localCard || w.local, title: w.title, caption: w.description || '' }; }) : null;
  }).catch(function () { return null; });
}
F.define('elsie', {
  name: 'Elsie\u2019s World', viewId: 'view-elsie', scene: '/hub/worlds/elsie/scene.jpg',
  load: function (get, reels) {
    return Promise.all([
      get('elsie_photos?select=url&order=sort_order&hidden=eq.false'),
      get('elsie_artwork?select=url,title,caption&order=sort_order').then(paintings),
      get('elsie_cheer?select=url,caption&order=sort_order'),
      get('elsie_music?select=url,title&order=sort_order'),
      get('elsie_highlights?select=time_label,activity&order=sort_order'),
      reels('elsie')
    ]).then(function (r) { return { photos: r[0] && r[0].map(function (p) { return p.url; }), art: r[1], cheer: r[2], music: r[3], news: r[4], reels: r[5] }; });
  },
  rows: function (d) {
    var top = [], cheer = d.cheer.map(function (c) { return { url: c.url, title: c.caption || 'Cheer', caption: '' }; });
    if (d.reels.length) top.push({ id: 'all-reels', title: 'My Reels', meta: d.news.length ? d.news[0].activity : d.reels.length + ' to watch, one after another', img: d.reels[0].poster_url, verb: 'Play all', run: function () { F.playReels(d.reels, 0); } });
    if (g.FOSCubiverse) top.push({ id: 'cubiverse', title: 'Cubiverse', meta: 'The game made by Elsie and Emma', img: '/hub/cubiverse/card.jpg', verb: 'Play', run: F.cubiverse });
    if (typeof g.fosButterfliiOpen === 'function') top.push({ id: 'butterflii', title: 'Butterflii Art Studio', meta: 'Walk around my gallery', img: '/hub/butterflii/card.jpg', verb: 'Go in', run: function () { openDestination('butterflii', 'Butterflii Art Studio', { from: 'elsie' }); } });
    if (d.photos.length) top.push({ id: 'slideshow', title: 'My Photos', meta: d.photos.length + ' photos', img: d.photos[0], verb: 'Start the slideshow', run: function () { F.photos(d.photos, 0); } });
    if (d.music.length) top.push({ id: 'music', title: 'My Music', meta: d.music.length + ' songs', img: d.photos[1] || d.photos[0], verb: 'Listen', run: function () { F.playSong(0); F.nowPlaying(); } });
    var cheerRow = M.art(cheer, 'Cheer'); cheerRow.id = 'cheer';
    return [{ id: 'top', title: 'Start here', shape: 'wide', scene: true, named: true, items: top },
      M.reels(d.reels, 'My Reels'), M.art(d.art, 'My Paintings'), cheerRow, M.photos(d.photos, 'My Photos'), M.songs(d.music, 'My Songs')];
  },
  cubiverse: function (host, exit) { g.FOSCubiverse.open(host, 'elsie', exit); },
  exit: function () { if (typeof onElsieExit === 'function') onElsieExit(); }
});
g.openElsieWorld = function (opts) { return F.open('elsie', opts); };
g.elsieHandleKey = function (key, code) { return F.keys('elsie', key, code); };
g.elsieCleanup = function () { F.close('elsie'); };
})(window);
