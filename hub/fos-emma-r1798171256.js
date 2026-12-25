/* EMMA'S WORLD: what is on her screen. The screen itself is fos-world.js. */
// Shared by surface.js and every destination module: is something other than Home open?
var _inDestination = false;
(function (g) {
'use strict';
var F = g.FOSWorld, M = F.make;
var FILM = { id: 'film', title: 'Five Today', src: 'https://olatoyefamily.com/emma5/assets/emma-five-today.mp4', poster: '/emma5/assets/poster.jpg', seconds: 210 };
var SAVED = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return 'https://olatoyefamily.com/hub/assets/emma/emma-0' + n + '.png'; });
F.define('emma', {
  name: 'Emma\u2019s World', viewId: 'view-emma', scene: '/hub/worlds/emma/scene.jpg', film: FILM, musicOnArrival: true,
  load: function (get, reels) {
    return Promise.all([
      get('emma_photos?select=url&order=sort_order'),
      get('emma_music?select=url,title&order=sort_order'),
      get('emma_itinerary?select=time_label,activity&order=sort_order'),
      reels('emma')
    ]).then(function (r) { return { photos: r[0] && r[0].length ? r[0].map(function (p) { return p.url; }) : SAVED, music: r[1], plan: r[2], reels: r[3] }; });
  },
  rows: function (d) {
    var top = [{ id: 'film', title: FILM.title, meta: 'My birthday film  \u00b7  ' + F.length(FILM.seconds), img: FILM.poster, verb: 'Play', run: function () { F.playFilm(FILM); } }];
    if (g.FOSCubiverse) top.push({ id: 'cubiverse', title: 'Cubiverse', meta: 'The game made by Emma and Elsie', img: '/hub/cubiverse/card.jpg', verb: 'Play', run: F.cubiverse });
    if (d.music.length) top.push({ id: 'music', title: 'My Music', meta: d.music.length + ' songs', img: d.photos[1] || d.photos[0], verb: 'Listen', run: F.nowPlaying });
    if (d.photos.length) top.push({ id: 'slideshow', title: 'My Photos', meta: d.photos.length + ' photos', img: d.photos[2] || d.photos[0], verb: 'Start the slideshow', run: function () { F.photos(d.photos, 0); } });
    if (d.plan.length) top.push({ id: 'plan', title: 'My 5th Birthday', meta: 'The plan for the day', img: d.photos[3] || d.photos[0], verb: 'Open', run: function () { F.plan('My 5th Birthday', 'The plan for the day', d.plan); } });
    return [{ id: 'top', title: 'Start here', shape: 'wide', scene: true, named: true, items: top },
      M.reels(d.reels, 'My Reels'), M.photos(d.photos, 'My Photos'), M.songs(d.music, 'My Songs')];
  },
  cubiverse: function (host, exit) { g.FOSCubiverse.open(host, 'emma', exit); },
  exit: function () { if (typeof onEmmaExit === 'function') onEmmaExit(); }
});
g.openEmmaWorld = function (opts) { return F.open('emma', opts); };
g.emmaHandleKey = function (key, code) { return F.keys('emma', key, code); };
g.emmaCleanup = function () { F.close('emma'); };
})(window);
